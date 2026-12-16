"""領域資料夾的格式：讀取、校驗、發布門檻與寫入（M11）。"""

import shutil
from collections.abc import Iterator
from pathlib import Path
from typing import cast

import pytest

from rpa_core.dsl import validate_file
from rpa_core.dsl.sources import scenario_digest
from rpa_core.dsl.yaml_loader import load_yaml
from rpa_core.i18n import use_locale
from rpa_core.pack import (
    FOLDERS_FILE,
    PACK_FILE,
    PROJECTS_FILE,
    CompositeManifest,
    CompositeRevisionInfo,
    CompositeVerification,
    FolderDefinition,
    FoldersManifest,
    PackManifest,
    ProjectDefinition,
    ProjectsManifest,
    PublishedRef,
    RevisionInfo,
    RoleDefinition,
    RunRef,
    SceneManifest,
    SceneRequirement,
    ServerRef,
    Verification,
    WorkerRef,
    check_requirements,
    composite_digest,
    dump_model,
    is_sensitive,
    read_folders,
    read_pack,
    read_projects,
    requirement_problems,
    resolve_folders,
    resolve_projects,
    workflow_text,
    write_folders,
    write_model,
    write_projects,
)
from rpa_core.workflow import Workflow

ROOT = Path(__file__).resolve().parents[3]
DEMO = ROOT / "scenarios" / "demo"
SERVER = ServerRef(id="3a9d0c1e", name="jia-mac")
AT = "2026-10-19T05:10:00-07:00"


@pytest.fixture(autouse=True)
def _zh_hant() -> Iterator[None]:
    with use_locale("zh-Hant"):
        yield


def add_revision(folder: Path, scene: str, number: int, source: Path) -> str:
    """把範例場景放成第 number 版，寫版本說明檔，回傳雜湊。"""
    target = folder / "scenes" / scene / "revisions" / str(number)
    if source.is_dir():
        shutil.copytree(source, target)
        scenario_file = target / "scenario.yaml"
    else:
        target.mkdir(parents=True)
        scenario_file = target / "scenario.yaml"
        shutil.copyfile(source, scenario_file)
    scenario = validate_file(scenario_file).scenario
    assert scenario is not None
    digest = scenario_digest(scenario_file, scenario)
    info = RevisionInfo(number=number, hash=digest, created_at=AT, by="甲", server=SERVER)
    write_model(target.with_name(f"{number}.yaml"), info)
    return digest


def verify(
    folder: Path, scene: str, number: int, digest: str | None, *, status: str = "passed", at: str
) -> str:
    run_id = f"{scene}-{at[:10].replace('-', '')}-{at[11:19].replace(':', '')}-a1b2c3"
    record = Verification.model_validate(
        {
            "revision": number,
            "hash": digest,
            "status": status,
            "startedAt": at,
            "finishedAt": at,
            "by": "乙",
            "server": {"id": "5f3a", "name": "yi-mac"},
            "worker": {"id": "local"},
            "engine": "firefox",
            "headless": True,
            "run": {"server": "5f3a", "id": run_id},
            "summary": {"steps": 3, "durationSeconds": 4.2},
        }
    )
    write_model(
        folder / "scenes" / scene / "verifications" / str(number) / f"{run_id}.yaml", record
    )
    return run_id


def make_pack(tmp_path: Path) -> Path:
    folder = tmp_path / "testsite"
    write_model(
        folder / PACK_FILE,
        PackManifest(spec_version=1, id="testsite", name="測試網站自動化"),
    )
    write_model(folder / "scenes" / "ba-001" / "scene.yaml", SceneManifest(id="ba-001"))
    add_revision(folder, "ba-001", 1, DEMO / "ba-001.yaml")
    return folder


def publish(folder: Path, scene: str, number: int, verification: str | None) -> None:
    published = PublishedRef(
        revision=number, verification=verification, at=AT, by="丙", server=SERVER
    )
    write_model(
        folder / "scenes" / scene / "scene.yaml", SceneManifest(id=scene, published=published)
    )


def codes(folder: Path) -> list[str]:
    return [issue.code for issue in read_pack(folder).issues]


def test_valid_pack_with_published_revision(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    digest = add_revision(folder, "ba-001", 2, DEMO / "ba-001.yaml")
    proof = verify(folder, "ba-001", 2, digest, at="2026-10-19T06:15:00-07:00")
    publish(folder, "ba-001", 2, proof)

    pack = read_pack(folder, expected_id="testsite")

    assert pack.ok, pack.issues
    assert pack.manifest is not None
    assert pack.manifest.name == "測試網站自動化"
    scene = pack.scenes["ba-001"]
    assert scene.latest == 2
    assert scene.published == 2
    assert scene.revisions[1].status == "draft"
    assert scene.revisions[2].status == "passed"
    assert [entry.id for entry in scene.revisions[2].proofs()] == [proof]
    assert scene.revisions[2].digest == digest


def test_script_scenario_revision(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    write_model(
        folder / "scenes" / "ba-001-script" / "scene.yaml", SceneManifest(id="ba-001-script")
    )
    add_revision(folder, "ba-001-script", 1, DEMO / "ba-001-script")

    pack = read_pack(folder)

    assert pack.ok, pack.issues
    revision = pack.scenes["ba-001-script"].revisions[1]
    assert revision.kind == "script"
    assert revision.usable


def test_changed_revision_cannot_be_published(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    proof = verify(folder, "ba-001", 1, read_hash(folder), at="2026-10-19T06:15:00-07:00")
    publish(folder, "ba-001", 1, proof)
    scenario = folder / "scenes" / "ba-001" / "revisions" / "1" / "scenario.yaml"
    scenario.write_text(scenario.read_text(encoding="utf-8") + "# 改過\n", encoding="utf-8")

    pack = read_pack(folder)

    revision = pack.scenes["ba-001"].revisions[1]
    assert revision.problem == "pack.revision_hash_mismatch"
    assert not revision.usable
    assert pack.scenes["ba-001"].published is None
    assert "pack.published_changed" in [issue.code for issue in pack.issues]
    assert not pack.ok


def read_hash(folder: Path) -> str:
    pack = read_pack(folder)
    info = pack.scenes["ba-001"].revisions[1].info
    assert info is not None
    return info.hash


def test_published_without_matching_proof_is_not_published(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    failed = verify(
        folder, "ba-001", 1, read_hash(folder), status="failed", at="2026-10-19T06:15:00-07:00"
    )
    verify(folder, "ba-001", 1, "0" * 64, at="2026-10-19T06:20:00-07:00")
    publish(folder, "ba-001", 1, failed)

    pack = read_pack(folder)

    scene = pack.scenes["ba-001"]
    assert scene.published is None
    # 最近一次是通過，但雜湊和版本不符：算失敗
    assert scene.revisions[1].status == "failed"
    issue = next(issue for issue in pack.issues if issue.code == "pack.published_unverified")
    assert issue.path == "scenes/ba-001/scene.yaml"
    assert issue.message == (
        "發布的第 1 版沒有雜湊相符的通過驗證紀錄；不當成已發布，請驗證後再發布"
    )


def test_any_passed_record_is_enough_and_latest_decides_status(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    digest = read_hash(folder)
    proof = verify(folder, "ba-001", 1, digest, at="2026-10-19T06:15:00-07:00")
    # 另一台後來驗證失敗：狀態是失敗，但仍然可以依前一份通過的紀錄發布（第 8 節）
    verify(folder, "ba-001", 1, digest, status="failed", at="2026-10-19T15:16:00+01:00")
    publish(folder, "ba-001", 1, proof)

    scene = read_pack(folder).scenes["ba-001"]

    assert scene.revisions[1].status == "failed"
    assert scene.published == 1


def test_missing_manifest_and_wrong_id(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    assert read_pack(folder, expected_id="scm_purchase").manifest is None
    (folder / PACK_FILE).unlink()

    pack = read_pack(folder)

    assert pack.manifest is None
    assert [issue.code for issue in pack.issues] == ["pack.no_manifest"]
    # 場景照樣讀得到，Portal 依 manifest 決定要不要套用
    assert "ba-001" in pack.scenes


def test_unknown_spec_version(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    (folder / PACK_FILE).write_text("specVersion: 2\nid: testsite\nname: x\n", encoding="utf-8")

    pack = read_pack(folder)

    assert pack.manifest is None
    assert pack.issues[0].code == "pack.spec_version"


def test_invalid_files_report_lines_and_skip_items(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    scene = folder / "scenes" / "ba-002"
    scene.mkdir(parents=True)
    (scene / "scene.yaml").write_text("id: ba-002\narchivd: true\n", encoding="utf-8")
    info = folder / "scenes" / "ba-001" / "revisions" / "1.yaml"
    info.write_text(info.read_text(encoding="utf-8") + "extra: 1\n", encoding="utf-8")

    pack = read_pack(folder)

    issues = {issue.path: issue for issue in pack.issues}
    assert issues["scenes/ba-002/scene.yaml"].line == 2
    assert "archived" in issues["scenes/ba-002/scene.yaml"].message
    assert "ba-002" not in pack.scenes
    assert pack.scenes["ba-001"].revisions[1].problem == "pack.revision_info_invalid"


def test_scenario_issues_are_reported_with_the_revision(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    target = folder / "scenes" / "ba-001" / "revisions" / "2"
    target.mkdir()
    text = (
        (DEMO / "ba-001.yaml").read_text(encoding="utf-8").replace("action: click", "action: tap")
    )
    (target / "scenario.yaml").write_text(text, encoding="utf-8")

    pack = read_pack(folder)

    revision = pack.scenes["ba-001"].revisions[2]
    assert revision.problem == "pack.revision_no_info"
    found = [issue for issue in pack.issues if issue.path.endswith("2/scenario.yaml")]
    assert found[0].code == "pack.revision_invalid"
    assert found[1].line is not None
    assert pack.scenes["ba-001"].latest == 2
    assert pack.scenes["ba-001"].latest_usable() is pack.scenes["ba-001"].revisions[1]


def test_roles(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    good = RoleDefinition(
        id="testsite-user",
        name="測試網站：一般使用者",
        login_url="http://127.0.0.1:8765/login",
        check={"testId": "current-user"},
        engine="firefox",
        auto_login=(
            "- id: user\n  action: fill\n  target: { label: 帳號 }\n"
            '  value: "{{ secrets.TS_USER }}"\n'
        ),
    )
    write_model(folder / "roles" / "testsite-user.yaml", good)
    bad = good.model_copy(update={"id": "broken", "check": {"nope": 1}})
    write_model(folder / "roles" / "broken.yaml", bad)

    pack = read_pack(folder)

    assert list(pack.roles) == ["testsite-user"]
    assert pack.roles["testsite-user"].definition == good
    text = (folder / "roles" / "testsite-user.yaml").read_text(encoding="utf-8")
    assert "autoLogin: |\n  - id: user\n    action: fill\n" in text
    assert [issue.code for issue in pack.issues] == ["pack.role_check_invalid"]


def test_sensitive_files_are_errors(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    (folder / "roles").mkdir()
    (folder / "roles" / "state.json").write_text("{}", encoding="utf-8")
    (folder / ".git").mkdir()
    (folder / ".git" / "secrets.json").write_text("{}", encoding="utf-8")

    assert codes(folder) == ["pack.sensitive_file"]
    assert is_sensitive("secrets.local.json")
    assert is_sensitive(".env")
    assert is_sensitive("id_ed25519")
    assert not is_sensitive("id_ed25519.pub")
    assert not is_sensitive("scenario.yaml")


def test_dump_is_stable_and_round_trips(tmp_path: Path) -> None:
    manifest = SceneManifest(id="ba-001")
    assert dump_model(manifest) == "id: ba-001\narchived: false\npublished: null\n"

    record = Verification(
        revision=2,
        hash=None,
        status="failed",
        finished_at="2026-10-19T06:15:42-07:00",
        by="乙",
        server=ServerRef(id="5f3a", name="yi-mac"),
        worker=WorkerRef(id="win-01", os="windows"),
        run=RunRef(server="5f3a", id="ba-001-20261019-131500-a1b2c3"),
    )
    text = dump_model(record)
    assert "hash: null\n" in text
    assert "startedAt" not in text
    path = tmp_path / "record.yaml"
    write_model(path, record)
    assert path.read_text(encoding="utf-8") == text

    manifest_path = tmp_path / PACK_FILE
    pack = PackManifest.model_validate(
        {
            "specVersion": 1,
            "id": "e2e-procure",
            "name": "採購到驗收（跨領域）",
            "requires": [
                {"domain": "testsite", "source": {"repo": "git@example.com:a/b.git"}},
                {"domain": "scm_purchase"},
            ],
        }
    )
    write_model(manifest_path, pack)
    assert manifest_path.read_text(encoding="utf-8").splitlines()[:6] == [
        "specVersion: 1",
        "id: e2e-procure",
        'name: "採購到驗收（跨領域）"',
        "requires:",
        "  - domain: testsite",
        "    source:",
    ]


def test_timestamps_need_an_offset(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    info = folder / "scenes" / "ba-001" / "revisions" / "1.yaml"
    info.write_text(
        info.read_text(encoding="utf-8").replace(AT, "2026-10-19T05:10:00"), encoding="utf-8"
    )

    issue = next(issue for issue in read_pack(folder).issues if issue.path.endswith("1.yaml"))

    assert issue.code == "format.timestamp"
    assert "UTC" in issue.message


# ---------------------------------------------------------------- 組合場景（M11 PR 2）


def make_composite(
    tmp_path: Path, scene_hash: str, *, domain: str = "testsite", code: str = "order-flow"
) -> tuple[Path, str]:
    """只放組合場景的領域 e2e：一個節點用 testsite 的 ba-001 第 1 版。回傳 (資料夾, 雜湊)。"""
    folder = tmp_path / "e2e"
    write_model(
        folder / PACK_FILE,
        PackManifest.model_validate(
            {"specVersion": 1, "id": "e2e", "name": "跨領域", "requires": [{"domain": domain}]}
        ),
    )
    base = folder / "composites" / code
    write_model(base / "composite.yaml", CompositeManifest(id=code, name="下單流程"))
    workflow = Workflow.model_validate(
        {"version": 2, "mode": "dag", "nodes": [{"id": "n1", "sceneId": "ba-001", "revision": 1}]}
    )
    path = base / "revisions" / "1" / "workflow.json"
    path.parent.mkdir(parents=True)
    path.write_text(workflow_text(workflow), encoding="utf-8")
    digest = composite_digest(path)
    info = CompositeRevisionInfo(
        number=1,
        hash=digest,
        created_at=AT,
        by="甲",
        server=SERVER,
        requires=[SceneRequirement(domain=domain, scene="ba-001", revision=1, hash=scene_hash)],
    )
    write_model(base / "revisions" / "1.yaml", info)
    return folder, digest


def verify_composite(
    folder: Path, digest: str, scene_hash: str, *, code: str = "order-flow"
) -> str:
    run_id = f"{code}-20261019-131500-a1b2c3"
    record = CompositeVerification.model_validate(
        {
            "revision": 1,
            "hash": digest,
            "status": "passed",
            "finishedAt": "2026-10-19T06:15:00-07:00",
            "by": "乙",
            "server": {"id": "5f3a", "name": "yi-mac"},
            "worker": {"id": "local"},
            "run": {"server": "5f3a", "id": run_id},
            "nodes": [
                {
                    "node": "n1",
                    "scene": "ba-001",
                    "revision": 1,
                    "hash": scene_hash,
                    "status": "passed",
                    "run": "ba-001-20261019-131501-000001",
                }
            ],
        }
    )
    write_model(folder / "composites" / code / "verifications" / "1" / f"{run_id}.yaml", record)
    return run_id


def test_composite_revisions_verifications_and_publish(tmp_path: Path) -> None:
    scene_hash = read_hash(make_pack(tmp_path))
    folder, digest = make_composite(tmp_path, scene_hash)
    proof = verify_composite(folder, digest, scene_hash)
    published = PublishedRef(revision=1, verification=proof, at=AT, by="丙", server=SERVER)
    write_model(
        folder / "composites" / "order-flow" / "composite.yaml",
        CompositeManifest(id="order-flow", name="下單流程", published=published),
    )

    pack = read_pack(folder, expected_id="e2e")

    assert pack.ok, pack.issues
    composite = pack.composites["order-flow"]
    assert (composite.latest, composite.published) == (1, 1)
    revision = composite.revisions[1]
    assert revision.workflow is not None
    assert revision.status == "passed"
    assert [entry.id for entry in revision.proofs()] == [proof]
    text = (folder / "composites" / "order-flow" / "composite.yaml").read_text("utf-8")
    assert text.startswith("id: order-flow\nname: 下單流程\narchived: false\npublished:\n")


def test_composite_proof_needs_the_pinned_scene_hashes(tmp_path: Path) -> None:
    scene_hash = read_hash(make_pack(tmp_path))
    folder, digest = make_composite(tmp_path, scene_hash)
    verify_composite(folder, digest, "0" * 64)  # 節點跑的場景內容和存檔時不同

    revision = read_pack(folder).composites["order-flow"].revisions[1]

    assert revision.status == "failed"
    assert revision.proofs() == []


def test_changed_composite_and_requires_mismatch(tmp_path: Path) -> None:
    scene_hash = read_hash(make_pack(tmp_path))
    folder, _ = make_composite(tmp_path, scene_hash)
    path = folder / "composites" / "order-flow" / "revisions" / "1" / "workflow.json"
    path.write_text(path.read_text(encoding="utf-8").replace('"n1"', '"n2"'), encoding="utf-8")

    pack = read_pack(folder)

    assert pack.composites["order-flow"].revisions[1].problem == "pack.revision_hash_mismatch"
    info = folder / "composites" / "order-flow" / "revisions" / "1.yaml"
    fixed = CompositeRevisionInfo.model_validate({**_yaml(info), "hash": composite_digest(path)})
    write_model(info, fixed)  # requires 還是 ba-001，但節點改用 n2 → 沒有變；只是雜湊更新
    assert read_pack(folder).composites["order-flow"].revisions[1].usable
    unpinned = CompositeRevisionInfo.model_validate({**_yaml(info), "requires": []})
    write_model(info, unpinned)
    pack = read_pack(folder)
    assert pack.composites["order-flow"].revisions[1].usable
    assert [issue.code for issue in pack.issues] == ["pack.composite_unpinned"]
    extra = SceneRequirement(domain="testsite", scene="ba-009", revision=1, hash="2" * 64)
    write_model(info, fixed.model_copy(update={"requires": [*fixed.requires, extra]}))
    revision = read_pack(folder).composites["order-flow"].revisions[1]
    assert revision.problem == "pack.composite_requires_mismatch"


def _yaml(path: Path) -> dict[str, object]:
    data, _ = load_yaml(path.read_text(encoding="utf-8"))
    assert isinstance(data, dict)
    return cast("dict[str, object]", data)


def test_requirements_across_folders(tmp_path: Path) -> None:
    testsite = make_pack(tmp_path)
    scene_hash = read_hash(testsite)
    folder, _ = make_composite(tmp_path, scene_hash)

    alone = read_pack(folder)
    check_requirements([alone])
    assert [issue.code for issue in alone.issues] == ["pack.requires_not_checked"]
    assert alone.ok  # 只是提醒

    both = [read_pack(folder), read_pack(testsite)]
    check_requirements(both)
    assert both[0].ok, both[0].issues

    changed = testsite / "scenes" / "ba-001" / "revisions" / "1.yaml"
    info = RevisionInfo.model_validate({**_yaml(changed), "hash": "1" * 64})
    write_model(changed, info)
    broken = [read_pack(folder), read_pack(testsite)]
    check_requirements(broken)
    issue = next(item for item in broken[0].issues if item.code.startswith("pack.requires_"))
    assert issue.code == "pack.requires_unusable"
    assert issue.path == "composites/order-flow/revisions/1.yaml"
    assert issue.message.startswith("組合場景 order-flow 第 1 版：")
    problems = requirement_problems(
        [SceneRequirement(domain="testsite", scene="ba-009", revision=1, hash="2" * 64)],
        {"testsite": broken[1]},
    )
    assert [problem.code for problem in problems] == ["pack.requires_scene"]


def test_undeclared_domain_is_a_warning(tmp_path: Path) -> None:
    scene_hash = read_hash(make_pack(tmp_path))
    folder, _ = make_composite(tmp_path, scene_hash, domain="scm_purchase")
    write_model(folder / PACK_FILE, PackManifest(spec_version=1, id="e2e", name="跨領域"))

    pack = read_pack(folder)

    assert [issue.code for issue in pack.issues] == ["pack.requires_not_declared"]
    assert pack.ok


def test_revision_attachments(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """M7c：附件在 files/ 底下、納入雜湊；檔名與大小有限制。"""
    folder = make_pack(tmp_path)
    source = tmp_path / "with-files"
    source.mkdir()
    shutil.copyfile(DEMO / "ba-001.yaml", source / "scenario.yaml")
    (source / "files").mkdir()
    (source / "files" / "orders.xlsx").write_bytes(b"x" * 10)
    digest = add_revision(folder, "ba-001", 2, source)
    pack = read_pack(folder)
    assert pack.ok, pack.issues
    assert pack.scenes["ba-001"].revisions[2].digest == digest

    target = folder / "scenes" / "ba-001" / "revisions" / "2" / "files"
    monkeypatch.setattr("rpa_core.pack.MAX_ATTACHMENT_BYTES", 5)
    assert "pack.attachment_too_large" in codes(folder)
    monkeypatch.setattr("rpa_core.pack.MAX_ATTACHMENT_BYTES", 100)
    monkeypatch.setattr("rpa_core.pack.MAX_ATTACHMENTS_BYTES", 5)
    assert "pack.attachments_too_large" in codes(folder)
    monkeypatch.setattr("rpa_core.pack.MAX_ATTACHMENTS_BYTES", 100)
    (target / "訂單.xlsx").write_bytes(b"y")
    assert "pack.attachment_bad_name" in codes(folder)
    assert read_pack(folder).scenes["ba-001"].revisions[2].problem == "pack.attachment_invalid"


# ---------------------------------------------------------------- 文件夾（2026-11-30）


def test_folders_group_scenes_and_only_warn(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    write_model(folder / "scenes" / "ba-002" / "scene.yaml", SceneManifest(id="ba-002"))
    add_revision(folder, "ba-002", 1, DEMO / "ba-002.yaml")
    (folder / FOLDERS_FILE).write_text(
        """folders:
  - id: f-reports
    name: 月報
    scenes: [ba-001, not-pulled-yet]
  - id: f-login
    name: 登入檢查
    scenes: [ba-001, ba-002]
  - id: f-reports
    name: 重複的代號
    scenes: []
  - id: f-other
    name: 月報
""",
        encoding="utf-8",
    )

    pack = read_pack(folder, expected_id="testsite")

    assert pack.ok, pack.issues  # 文件夾的問題都只是提醒
    layout = pack.folders
    assert [item.id for item in layout.folders] == ["f-reports", "f-login", "f-other"]
    assert layout.folder_of == {"ba-001": "f-reports", "ba-002": "f-login"}
    assert [item.scenes for item in layout.folders] == [["ba-001"], ["ba-002"], []]
    warnings = {issue.code for issue in pack.issues if issue.severity == "warning"}
    assert warnings == {
        "pack.folder_unknown_scene",
        "pack.folder_scene_twice",
        "pack.folder_duplicate_id",
        "pack.folder_duplicate_name",
    }
    assert all(issue.path == FOLDERS_FILE for issue in pack.issues)
    # 寫入時讀原始內容：還沒拉取的場景照樣保留
    manifest, issues = read_folders(folder)
    assert issues == []
    assert manifest is not None
    assert manifest.folders[0].scenes == ["ba-001", "not-pulled-yet"]


def test_broken_folders_file_shows_every_scene_at_the_root(tmp_path: Path) -> None:
    folder = make_pack(tmp_path)
    (folder / FOLDERS_FILE).write_text(
        "folders:\n  - id: Not A Slug\n    name: x\n", encoding="utf-8"
    )

    pack = read_pack(folder)

    assert pack.ok
    assert pack.folders.folders == ()
    assert pack.folders.folder_of == {}
    assert "pack.folders_ignored" in [issue.code for issue in pack.issues]
    assert {issue.severity for issue in pack.issues} == {"warning"}
    manifest, issues = read_folders(folder)
    assert manifest is None
    assert issues
    # 沒有這個檔案＝沒有文件夾
    (folder / FOLDERS_FILE).unlink()
    assert read_folders(folder) == (FoldersManifest(), [])
    assert read_pack(folder).folders.folders == ()


def test_write_folders_is_stable_and_removes_an_empty_file(tmp_path: Path) -> None:
    folder = tmp_path / "pack"
    folder.mkdir()
    manifest = FoldersManifest(
        folders=[
            FolderDefinition(id="f-b", name="beta", scenes=["s-2", "s-1", "s-2"]),
            FolderDefinition(id="f-a", name="Alpha", scenes=[]),
        ]
    )

    write_folders(folder, manifest)

    text = (folder / FOLDERS_FILE).read_text(encoding="utf-8")
    assert text.index("Alpha") < text.index("beta")  # 依名稱排序（不分大小寫）
    saved, _ = read_folders(folder)
    assert saved is not None
    assert [item.scenes for item in saved.folders] == [[], ["s-1", "s-2"]]
    write_folders(folder, FoldersManifest())
    assert not (folder / FOLDERS_FILE).exists()


def test_resolve_folders_hides_unknown_scenes() -> None:
    manifest = FoldersManifest(folders=[FolderDefinition(id="f-a", name="A", scenes=["a", "gone"])])

    layout = resolve_folders(manifest, {"a", "b"})

    assert layout.folder_of == {"a": "f-a"}
    assert layout.problems == (("folder_unknown_scene", {"folder": "A", "scene": "gone"}),)


# ---------------------------------------------------------------- 專案（2026-12-16）


def _second_composite(folder: Path) -> None:
    """在 e2e 再放一個組合場景 refund-flow（第 1 版和 order-flow 相同）。"""
    source = folder / "composites" / "order-flow"
    target = folder / "composites" / "refund-flow"
    shutil.copytree(source, target)
    write_model(target / "composite.yaml", CompositeManifest(id="refund-flow", name="退款流程"))


def test_projects_group_composites_and_only_warn(tmp_path: Path) -> None:
    scene_hash = read_hash(make_pack(tmp_path))
    folder, _ = make_composite(tmp_path, scene_hash)
    _second_composite(folder)
    (folder / PROJECTS_FILE).write_text(
        """projects:
  - id: sales
    name: 銷售報表
    description: 每週彙總
    updatedAt: "2026-12-16T06:30:00-08:00"
    composites: [order-flow, not-pulled-yet]
  - id: refunds
    name: 退款
    updatedAt: "2026-12-16T06:31:00-08:00"
    composites: [order-flow, refund-flow]
  - id: sales
    name: 重複的代號
    updatedAt: "2026-12-16T06:32:00-08:00"
    composites: []
""",
        encoding="utf-8",
    )

    pack = read_pack(folder, expected_id="e2e")

    assert pack.ok, pack.issues  # 專案的問題都只是提醒
    layout = pack.projects
    assert layout.readable
    assert [item.id for item in layout.projects] == ["sales", "refunds"]
    assert layout.project_of == {"order-flow": "sales", "refund-flow": "refunds"}
    assert [item.composites for item in layout.projects] == [["order-flow"], ["refund-flow"]]
    assert layout.projects[0].description == "每週彙總"
    assert layout.projects[0].updated_at == "2026-12-16T06:30:00-08:00"
    warnings = {issue.code: issue.message for issue in pack.issues if issue.path == PROJECTS_FILE}
    assert set(warnings) == {
        "pack.project_unknown_composite",
        "pack.project_composite_twice",
        "pack.project_duplicate_id",
    }
    assert "not-pulled-yet" in warnings["pack.project_unknown_composite"]
    assert {issue.severity for issue in pack.issues if issue.path == PROJECTS_FILE} == {"warning"}
    # 寫入時讀原始內容：這台還沒有的組合場景照樣保留
    manifest, issues = read_projects(folder)
    assert issues == []
    assert manifest is not None
    assert manifest.projects[0].composites == ["order-flow", "not-pulled-yet"]


def test_broken_projects_file_is_not_applied(tmp_path: Path) -> None:
    scene_hash = read_hash(make_pack(tmp_path))
    folder, _ = make_composite(tmp_path, scene_hash)
    (folder / PROJECTS_FILE).write_text(
        "projects:\n  - id: sales\n    name: 銷售\n    composites: [order-flow]\n",
        encoding="utf-8",
    )  # 少了 updatedAt

    pack = read_pack(folder, expected_id="e2e")

    assert pack.ok
    assert not pack.projects.readable
    assert pack.projects.project_of == {}
    assert "pack.projects_ignored" in [issue.code for issue in pack.issues]
    assert {issue.severity for issue in pack.issues} == {"warning"}
    manifest, issues = read_projects(folder)
    assert manifest is None
    assert issues
    # 沒有這個檔案＝都不屬於任何專案（讀得到）
    (folder / PROJECTS_FILE).unlink()
    assert read_projects(folder) == (ProjectsManifest(), [])
    layout = read_pack(folder).projects
    assert layout.readable
    assert layout.project_of == {}


def test_write_projects_is_stable_and_removes_an_empty_file(tmp_path: Path) -> None:
    folder = tmp_path / "pack"
    folder.mkdir()
    manifest = ProjectsManifest(
        projects=[
            ProjectDefinition(
                id="sales", name="銷售", updated_at=AT, composites=["wf-2", "wf-1", "wf-2"]
            ),
            ProjectDefinition(id="empty", name="空的", updated_at=AT, composites=[]),
            ProjectDefinition(id="alpha", name="Alpha", updated_at=AT, composites=["wf-3"]),
        ]
    )

    write_projects(folder, manifest)

    text = (folder / PROJECTS_FILE).read_text(encoding="utf-8")
    assert text.index("alpha") < text.index("sales")  # 依代號排序
    assert "empty" not in text  # 沒有組合場景的專案不寫
    assert text.startswith(
        "projects:\n  - id: alpha\n    name: Alpha\n"
        f'    updatedAt: "{AT}"\n    composites: [wf-3]\n'
    )
    saved, _ = read_projects(folder)
    assert saved is not None
    assert [(item.id, item.composites) for item in saved.projects] == [
        ("alpha", ["wf-3"]),
        ("sales", ["wf-1", "wf-2"]),
    ]
    write_projects(folder, ProjectsManifest())
    assert not (folder / PROJECTS_FILE).exists()


def test_resolve_projects_skips_unknown_composites() -> None:
    manifest = ProjectsManifest(
        projects=[ProjectDefinition(id="p", name="P", updated_at=AT, composites=["a", "gone"])]
    )

    layout = resolve_projects(manifest, {"a", "b"})

    assert layout.project_of == {"a": "p"}
    assert layout.problems == (("project_unknown_composite", {"project": "p", "code": "gone"}),)

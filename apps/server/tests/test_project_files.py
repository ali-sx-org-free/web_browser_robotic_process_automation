"""專案歸屬跟著領域進 git（2026-12-16，handoff/tasks/20261216-projects-in-git.html）。

組合場景屬於哪個專案寫在所在領域資料夾的 projects.yaml：新增、換專案、改代號、搬領域、刪除與專案
改名、刪除時改寫；載入領域時依檔案重建索引、建立缺的專案、採用較新的名稱；升級時把資料庫的歸屬
寫成檔案；git 同步把它算成「專案歸屬」，另一台伺服器拉取後歸屬相同。

遠端是本機的裸倉庫；第二台伺服器是另一個資料目錄的另一個 Portal。不需要真實瀏覽器。
"""

import shutil
import subprocess
from collections.abc import Generator
from contextlib import contextmanager
from pathlib import Path
from typing import cast

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from httpx2 import Client, Response
from sqlalchemy import select

from rpa_core.pack import PROJECTS_FILE, ProjectsManifest, read_projects
from rpa_server.app import create_app
from rpa_server.config import Settings, sqlite_url
from rpa_server.models import Project, Setting
from rpa_server.models import Workflow as WorkflowRow
from rpa_server.services import Services

ROOT = Path(__file__).resolve().parents[3]
DEMO = ROOT / "scenarios" / "demo"

JsonObject = dict[str, object]


def body(response: Response, status: int = 200) -> JsonObject:
    assert response.status_code == status, response.text
    data: object = response.json()
    assert isinstance(data, dict)
    return cast("JsonObject", data)


def error(response: Response, status: int) -> JsonObject:
    data = body(response, status)["error"]
    assert isinstance(data, dict)
    return cast("JsonObject", data)


def services(app: FastAPI) -> Services:
    return cast("Services", app.state.services)


def projects_file(settings: Settings, domain_id: str) -> Path:
    return settings.data_dir / "domains" / domain_id / PROJECTS_FILE


def memberships(settings: Settings, domain_id: str) -> dict[str, list[str]]:
    """領域的 projects.yaml：專案代號 → 組合場景代號；沒有檔案是空的。"""
    manifest, issues = read_projects(settings.data_dir / "domains" / domain_id)
    assert manifest is not None, issues
    return {item.id: item.composites for item in manifest.projects}


def manifest(settings: Settings, domain_id: str) -> ProjectsManifest:
    found, issues = read_projects(settings.data_dir / "domains" / domain_id)
    assert found is not None, issues
    return found


def project_of(client: Client, workflow_id: object) -> object:
    return body(client.get(f"/api/workflows/{workflow_id}"))["projectId"]


def new_composite(client: Client, name: str, **fields: object) -> JsonObject:
    return body(client.post("/api/workflows", json={"name": name, **fields}), 201)


def ids(client: Client) -> list[object]:
    projects = cast("list[JsonObject]", body(client.get("/api/projects"))["projects"])
    return [item["id"] for item in projects]


# ---------------------------------------------------------------- 寫入


def test_memberships_are_written_to_the_domain_folder(client: Client, settings: Settings) -> None:
    """新增、換專案、改代號、搬領域、不指定專案、刪除，都改寫所在領域的 projects.yaml。"""
    body(
        client.post("/api/projects", json={"id": "billing", "name": "帳務", "description": "對帳"}),
        201,
    )
    body(client.post("/api/projects", json={"id": "orders", "name": "訂單"}), 201)
    body(client.post("/api/domains", json={"id": "lab", "name": "實驗"}), 201)

    flow = new_composite(client, "帳務流程", code="bill-flow", projectId="billing")
    loose = new_composite(client, "沒有專案", code="loose")
    assert loose["projectId"] is None
    assert memberships(settings, "composites") == {"billing": ["bill-flow"]}
    saved = manifest(settings, "composites").projects[0]
    assert (saved.name, saved.description) == ("帳務", "對帳")
    composite_yaml = settings.data_dir / "domains/composites/composites/bill-flow/composite.yaml"
    assert "billing" not in composite_yaml.read_text(encoding="utf-8")  # 不寫進說明檔

    body(client.patch(f"/api/workflows/{flow['id']}", json={"projectId": "orders"}))
    assert memberships(settings, "composites") == {"orders": ["bill-flow"]}
    body(client.patch(f"/api/workflows/{loose['id']}", json={"projectId": "orders"}))
    assert memberships(settings, "composites") == {"orders": ["bill-flow", "loose"]}

    body(client.patch(f"/api/workflows/{flow['id']}", json={"code": "bill-flow-2"}))
    assert memberships(settings, "composites") == {"orders": ["bill-flow-2", "loose"]}

    body(client.patch(f"/api/workflows/{flow['id']}", json={"domainId": "lab"}))
    assert memberships(settings, "composites") == {"orders": ["loose"]}
    assert memberships(settings, "lab") == {"orders": ["bill-flow-2"]}

    # 封存不影響歸屬；不指定專案就拿掉，最後一個拿掉時刪檔
    body(client.patch(f"/api/workflows/{loose['id']}", json={"archived": True}))
    assert memberships(settings, "composites") == {"orders": ["loose"]}
    body(client.patch(f"/api/workflows/{loose['id']}", json={"projectId": ""}))
    assert not projects_file(settings, "composites").exists()

    body(client.delete(f"/api/workflows/{flow['id']}"))
    assert not projects_file(settings, "lab").exists()


def test_project_rename_and_delete_rewrite_every_domain(client: Client, settings: Settings) -> None:
    """改名稱或說明：每個列了它的領域都換上新的名稱與修改時間；刪除專案：從每個領域拿掉。"""
    body(client.post("/api/projects", json={"id": "billing", "name": "帳務"}), 201)
    body(client.post("/api/projects", json={"id": "orders", "name": "訂單"}), 201)
    body(client.post("/api/domains", json={"id": "lab", "name": "實驗"}), 201)
    first = new_composite(client, "一", code="one", projectId="billing")
    second = new_composite(client, "二", code="two", domainId="lab", projectId="billing")
    other = new_composite(client, "三", code="three", domainId="lab", projectId="orders")
    before = manifest(settings, "lab").projects[0].updated_at

    body(client.patch("/api/projects/billing", json={"name": "帳務專案", "description": "月結"}))

    for domain_id in ("composites", "lab"):
        item = next(p for p in manifest(settings, domain_id).projects if p.id == "billing")
        assert (item.name, item.description) == ("帳務專案", "月結")
    assert manifest(settings, "lab").projects[0].updated_at >= before
    orders = next(p for p in manifest(settings, "lab").projects if p.id == "orders")
    assert orders.name == "訂單"  # 其他專案不動
    # 沒有改動時不改檔案
    stamp = projects_file(settings, "lab").stat().st_mtime_ns
    body(client.patch("/api/projects/billing", json={"name": "帳務專案"}))
    assert projects_file(settings, "lab").stat().st_mtime_ns == stamp

    # 這台沒有的組合場景（例如還沒拉取）也列在檔案裡：刪除專案時一起拿掉，不然會被建立回來
    text = projects_file(settings, "lab").read_text(encoding="utf-8")
    projects_file(settings, "lab").write_text(
        text.replace("composites: [two]", "composites: [not-pulled-yet, two]"), encoding="utf-8"
    )
    for item in (first, second):
        body(client.patch(f"/api/workflows/{item['id']}", json={"projectId": ""}))
    assert memberships(settings, "lab") == {
        "billing": ["not-pulled-yet"],
        "orders": ["three"],
    }
    assert body(client.delete("/api/projects/billing")) == {"deleted": "billing"}
    assert memberships(settings, "lab") == {"orders": ["three"]}
    body(client.post("/api/domains/lab/reload"))
    assert ids(client) == ["orders"]
    assert project_of(client, other["id"]) == "orders"


# ---------------------------------------------------------------- 載入


def test_loading_rebuilds_memberships_and_creates_projects(
    app: FastAPI, client: Client, settings: Settings
) -> None:
    """重新載入：依檔案重建歸屬；本機沒有的專案建立在最後；updatedAt 較新才換名稱與說明。"""
    body(client.post("/api/projects", json={"id": "billing", "name": "帳務"}), 201)
    flow = new_composite(client, "帳務流程", code="bill-flow", projectId="billing")
    other = new_composite(client, "其他", code="other")
    path = projects_file(settings, "composites")
    path.write_text(
        """projects:
  - id: billing
    name: 舊的名稱
    updatedAt: "2020-01-01T00:00:00+08:00"
    composites: [other]
  - id: imported
    name: 從 git 來的專案
    description: 另一台伺服器建立
    updatedAt: "2026-12-16T06:30:00-08:00"
    composites: [bill-flow]
""",
        encoding="utf-8",
    )

    body(client.post("/api/domains/composites/reload"))

    assert ids(client) == ["billing", "imported"]
    imported = body(client.get("/api/projects/imported"))
    assert (imported["name"], imported["description"]) == ("從 git 來的專案", "另一台伺服器建立")
    assert body(client.get("/api/projects/billing"))["name"] == "帳務"  # 檔案的較舊，不換
    assert (project_of(client, flow["id"]), project_of(client, other["id"])) == (
        "imported",
        "billing",
    )

    # 本機較新而名稱不同：把本機的名稱寫回檔案（推送後其他伺服器也換上）
    billing = next(
        item for item in manifest(settings, "composites").projects if item.id == "billing"
    )
    assert billing.name == "帳務"
    assert billing.composites == ["other"]
    assert billing.updated_at != "2020-01-01T00:00:00+08:00"

    # 檔案較新：換上檔案的名稱與說明
    path.write_text(
        """projects:
  - id: billing
    name: 新的名稱
    description: 從別台來
    updatedAt: "2099-01-01T00:00:00+08:00"
    composites: [other]
  - id: imported
    name: 從 git 來的專案
    updatedAt: "2026-12-16T06:30:00-08:00"
    composites: [bill-flow]
""",
        encoding="utf-8",
    )
    body(client.post("/api/domains/composites/reload"))
    renamed = body(client.get("/api/projects/billing"))
    assert (renamed["name"], renamed["description"]) == ("新的名稱", "從別台來")
    # 名稱與說明相同、只有修改時間較舊時不改寫檔案
    path.write_text(
        path.read_text(encoding="utf-8").replace(
            "2099-01-01T00:00:00+08:00", "2050-01-01T00:00:00+08:00"
        ),
        encoding="utf-8",
    )
    stamp = path.stat().st_mtime_ns
    body(client.post("/api/domains/composites/reload"))
    assert path.stat().st_mtime_ns == stamp
    assert body(client.get("/api/projects/billing"))["name"] == "新的名稱"

    # 檔案格式不對：保留上一次的歸屬（只提醒）；要改歸屬時回 409，檔案不動
    path.write_text("projects: [{id: Not A Slug}]\n", encoding="utf-8")
    report = body(client.post("/api/domains/composites/reload"))
    assert report["applied"] is True
    issues = cast("list[JsonObject]", report["issues"])
    assert "pack.projects_ignored" in [item["code"] for item in issues]
    assert {item["severity"] for item in issues} == {"warning"}
    assert project_of(client, flow["id"]) == "imported"
    response = client.patch(f"/api/workflows/{flow['id']}", json={"projectId": "billing"})
    assert error(response, 409)["code"] == "projects_invalid"
    assert path.read_text(encoding="utf-8") == "projects: [{id: Not A Slug}]\n"
    assert project_of(client, flow["id"]) == "imported"
    created = client.post(
        "/api/workflows", json={"name": "新的", "code": "fresh", "projectId": "billing"}
    )
    assert error(created, 409)["code"] == "projects_invalid"
    assert not (settings.data_dir / "domains/composites/composites/fresh").exists()
    # 刪除組合場景不被擋（檔案照樣不動）
    body(client.delete(f"/api/workflows/{other['id']}"))
    assert path.read_text(encoding="utf-8") == "projects: [{id: Not A Slug}]\n"
    # 不屬於專案的變更（封存）不需要讀檔案
    body(client.patch(f"/api/workflows/{flow['id']}", json={"archived": True}))
    assert services(app).projects.get_project("imported").composite_count == 1


def test_upgrade_writes_existing_memberships(app: FastAPI, settings: Settings) -> None:
    """格式 3 → 4：資料庫裡的歸屬在載入領域之前寫成 projects.yaml，升級後照樣在原本的專案。"""
    with TestClient(app) as client:
        body(client.post("/api/projects", json={"id": "billing", "name": "帳務"}), 201)
        body(client.post("/api/domains", json={"id": "lab", "name": "實驗"}), 201)
        flow = new_composite(client, "帳務流程", code="bill-flow", projectId="billing")
        lab = new_composite(
            client, "實驗流程", code="lab-flow", domainId="lab", projectId="billing"
        )
        new_composite(client, "沒有專案", code="loose")
    # 改回升級前的樣子：沒有 projects.yaml，格式版本 3
    for domain_id in ("composites", "lab"):
        projects_file(settings, domain_id).unlink()
    with services(app).sessions() as session:
        layout = session.get(Setting, "storage_layout")
        assert layout is not None
        layout.value = {**dict(layout.value), "version": 3}
        session.commit()

    with TestClient(create_app(settings)) as client:
        assert memberships(settings, "composites") == {"billing": ["bill-flow"]}
        assert memberships(settings, "lab") == {"billing": ["lab-flow"]}
        assert project_of(client, flow["id"]) == "billing"
        assert project_of(client, lab["id"]) == "billing"

    # 再啟動一次：已經是格式 4，不再匯出（手動拿掉的歸屬不會被寫回來）
    projects_file(settings, "lab").unlink()
    with TestClient(create_app(settings)) as client:
        assert not projects_file(settings, "lab").exists()
        assert project_of(client, lab["id"]) is None
        assert project_of(client, flow["id"]) == "billing"


# ---------------------------------------------------------------- git 同步

needs_git = pytest.mark.skipif(shutil.which("git") is None, reason="需要 git")


def git(*args: str) -> str:
    done = subprocess.run(["git", *args], capture_output=True, text=True, check=False)
    assert done.returncode == 0, done.stderr
    return done.stdout


@contextmanager
def second_server(tmp_path: Path) -> Generator[tuple[FastAPI, Client]]:
    """另一個人的伺服器：全新的資料目錄。"""
    data = tmp_path / "second"
    settings = Settings(
        data_dir=data,
        database_url=sqlite_url(data / "rpa.db"),
        examples_dir=DEMO,
        start_worker=False,
        seed_examples=False,
        skip_login=True,
    )
    app = create_app(settings)
    with TestClient(app) as client:
        yield app, client


@needs_git
def test_memberships_travel_with_the_domain(
    client: Client, settings: Settings, tmp_path: Path
) -> None:
    """推送前算成「專案歸屬」；另一台拉取後組合場景在同一個專案，缺的專案自動建立；改名跟著走。"""
    remote = tmp_path / "remote.git"
    git("init", "-q", "--bare", str(remote))
    body(client.post("/api/domains", json={"id": "lab", "name": "實驗"}), 201)
    body(
        client.post("/api/projects", json={"id": "billing", "name": "帳務", "description": "對帳"}),
        201,
    )
    source = {"url": str(remote), "directory": "team/lab"}
    body(client.put("/api/domains/lab/source", json=source))
    body(client.post("/api/domains/lab/sync/push", json={}))
    flow = new_composite(client, "帳務流程", code="bill-flow", domainId="lab")
    body(client.post("/api/domains/lab/sync/push", json={}))

    body(client.patch(f"/api/workflows/{flow['id']}", json={"projectId": "billing"}))
    status = body(client.get("/api/domains/lab/sync"))
    assert cast("JsonObject", status["counts"])["projects"] == 1
    changes = cast("list[JsonObject]", status["changes"])
    assert [(item["path"], item["kind"]) for item in changes] == [(PROJECTS_FILE, "projects")]
    preview = body(client.get("/api/domains/lab/sync/preview"))
    assert preview["blockers"] == []
    assert "專案歸屬" in str(preview["message"])
    assert body(client.post("/api/domains/lab/sync/push", json={}))["state"] == "synced"
    pushed = git("--git-dir", str(remote), "show", f"main:team/lab/{PROJECTS_FILE}")
    assert "id: billing" in pushed
    assert "bill-flow" in pushed

    with second_server(tmp_path) as (other_app, other):
        body(other.post("/api/projects", json={"id": "mine", "name": "本機的專案"}), 201)
        created = body(other.post("/api/domains/from-git", json=source), 201)
        assert created["id"] == "lab"
        listed = cast("list[JsonObject]", body(other.get("/api/projects"))["projects"])
        assert [(item["id"], item["name"], item["compositeCount"]) for item in listed] == [
            ("mine", "本機的專案", 0),
            ("billing", "帳務", 1),  # 從 git 來的排在最後
        ]
        assert body(other.get("/api/projects/billing"))["description"] == "對帳"
        with services(other_app).sessions() as session:
            assert session.get(Project, "billing") is not None
            rows = session.scalars(select(WorkflowRow).where(WorkflowRow.project_id == "billing"))
            assert [row.code for row in rows] == ["bill-flow"]

        # 第一台改名並推送；第二台拉取後換上新的名稱
        body(client.patch("/api/projects/billing", json={"name": "帳務專案"}))
        body(client.post("/api/domains/lab/sync/push", json={}))
        body(other.post("/api/domains/lab/sync/pull"))
        assert body(other.get("/api/projects/billing"))["name"] == "帳務專案"

        # 兩台都改了名稱、歸屬相同：拉取不算衝突，名稱以較新的為準，較新的一方寫回檔案再推送
        other_file = tmp_path / "second" / "domains" / "lab" / PROJECTS_FILE
        text = other_file.read_text(encoding="utf-8")
        newer = text.replace("帳務專案", "乙的名稱").split("updatedAt: ")
        newer[1] = '"2099-01-01T00:00:00+08:00"\n' + newer[1].split("\n", 1)[1]
        other_file.write_text("updatedAt: ".join(newer), encoding="utf-8")
        body(other.post("/api/domains/lab/reload"))
        assert body(other.get("/api/projects/billing"))["name"] == "乙的名稱"
        body(client.patch("/api/projects/billing", json={"name": "甲的名稱"}))
        body(client.post("/api/domains/lab/sync/push", json={}))
        pulled = body(other.post("/api/domains/lab/sync/pull"))
        assert pulled["conflicts"] == []
        assert body(other.get("/api/projects/billing"))["name"] == "乙的名稱"
        assert "乙的名稱" in other_file.read_text(encoding="utf-8")  # 寫回較新的那份
        assert body(other.get("/api/domains/lab/sync"))["state"] == "ahead"
        body(other.post("/api/domains/lab/sync/push", json={}))
        body(client.post("/api/domains/lab/sync/pull"))
        assert body(client.get("/api/projects/billing"))["name"] == "乙的名稱"

        # 第二台換專案並推送；第一台拉取後歸屬相同
        moved = cast("list[JsonObject]", body(other.get("/api/projects/billing"))["workflows"])
        body(other.patch(f"/api/workflows/{moved[0]['id']}", json={"projectId": "mine"}))
        body(other.post("/api/domains/lab/sync/push", json={}))
    body(client.post("/api/domains/lab/sync/pull"))
    assert project_of(client, flow["id"]) == "mine"
    assert ids(client) == ["billing", "mine"]
    assert body(client.get("/api/projects/mine"))["name"] == "本機的專案"

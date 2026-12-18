"""組合場景引用上游出參（2026-12-17）的 API：存檔往返、執行時取值、失敗即停、樣例與解析預覽、權限。

節點的執行換成假的執行器（不開瀏覽器）：上游 ref-lookup 的出參由測試指定（合成的 DEMO_A／DEMO_B），
下游 ref-search 記下拿到的入參。編輯器的操作在 test_workflow_references_ui.py。
"""

import json
import threading
from collections.abc import Callable, Iterator, Mapping
from dataclasses import replace
from pathlib import Path
from typing import cast

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from httpx2 import Client, Response
from sqlalchemy import select

from rpa_core.dsl import validate_file
from rpa_core.i18n import use_locale
from rpa_runner.contract import check_inputs
from rpa_runner.login import LoginSettings
from rpa_runner.run import RunResult, StageName
from rpa_server.app import create_app
from rpa_server.config import Settings
from rpa_server.domain import now
from rpa_server.models import Revision, Run, Scene
from rpa_server.services import Services
from rpa_worker import Worker

JsonObject = dict[str, object]

LOOKUP = """\
schemaVersion: 1
id: ref-lookup
name: 資料查詢
outputs:
  rows: { type: array }
  items: { type: array }
  rowCount: { type: integer }
script:
  automation: automation.py
  assertion: assertion.py
"""
SEARCH = """\
schemaVersion: 1
id: ref-search
name: 檢索
inputs:
  query: { type: string }
  code: { type: string, pattern: '^TAG_', default: TAG_X }
  count: { type: integer, default: 0 }
outputs:
  hits: { type: integer }
script:
  automation: automation.py
  assertion: assertion.py
"""
SCRIPT = "def main():\n    pass\n"

SAMPLE_A: JsonObject = {"rows": [["DEMO_A"]], "items": [{"code": "TAG_A"}], "rowCount": 1}
SAMPLE_B: JsonObject = {"rows": [["DEMO_B"]], "items": [{"code": "TAG_B"}], "rowCount": 2}
SECRET = "S3CR3T-ROW-VALUE"

BINDINGS: JsonObject = {
    "query": {"template": "完成 AND {{lookup.rows[0][0]}}"},
    "code": {"node": "lookup", "output": "items", "path": [0, "code"]},
    "count": {"template": "{{lookup.rowCount}}"},
}


def definition(inputs: JsonObject | None = None) -> JsonObject:
    return {
        "version": 2,
        "mode": "dag",
        "nodes": [
            {"id": "lookup", "sceneId": "ref-lookup", "revision": 2},
            {
                "id": "search",
                "sceneId": "ref-search",
                "revision": 2,
                "inputs": BINDINGS if inputs is None else inputs,
            },
        ],
    }


class FakeExecutor:
    """假的執行器：ref-lookup 發布 ``outputs`` 指定的出參；記下每次執行的場景與入參。"""

    def __init__(self) -> None:
        self.calls: list[tuple[str, dict[str, object]]] = []
        self.outputs: JsonObject = dict(SAMPLE_A)

    def __call__(
        self,
        path: Path,
        inputs: Mapping[str, object],
        *,
        out_root: Path,
        base_url: str | None = None,
        engine: str | None = None,
        headed: bool = False,
        deadline_ms: int | None = None,
        run_id: str | None = None,
        cancel: threading.Event | None = None,
        on_stage: Callable[[StageName], None] | None = None,
        login: LoginSettings | None = None,
        secrets: Mapping[str, str] | None = None,
        record_video: bool = False,
        **_files: object,
    ) -> RunResult:
        scenario = validate_file(path).scenario
        assert scenario is not None
        assert run_id is not None
        resolved, problems = check_inputs(scenario, inputs)
        assert problems == []
        self.calls.append((scenario.id, resolved))
        output: dict[str, object] = (
            dict(self.outputs) if scenario.id == "ref-lookup" else {"hits": 1}
        )
        directory = out_root / run_id
        directory.mkdir(parents=True, exist_ok=True)
        return RunResult(
            run_id=run_id,
            scenario_id=scenario.id,
            scenario_name=scenario.name,
            scenario_hash="0" * 64,
            kind="script",
            engine=engine or scenario.browser.engine,
            directory=directory,
            started_at=now().isoformat(),
            status="passed",
            input=resolved,
            output=output,
            error=None,
        )


def services(app: FastAPI) -> Services:
    return cast("Services", app.state.services)


def body(response: Response, status: int = 200) -> JsonObject:
    assert response.status_code == status, response.text
    data: object = response.json()
    assert isinstance(data, dict)
    return cast("JsonObject", data)


def error_code(response: Response, status: int) -> str:
    data = body(response, status)["error"]
    assert isinstance(data, dict)
    return str(cast("JsonObject", data)["code"])


def add_scene(app: FastAPI, client: Client, source: str, domain: str | None = None) -> str:
    """建立場景、存第 2 版（場景檔與兩支腳本），直接在資料庫標成已發布。"""
    scene_id = source.split("id: ", 1)[1].split("\n", 1)[0]
    created: JsonObject = {"id": scene_id, "name": scene_id}
    if domain is not None:
        created["domainId"] = domain
    body(client.post("/api/scenes", json=created), 201)
    files = {"scenario.yaml": source, "automation.py": SCRIPT, "assertion.py": SCRIPT}
    body(
        client.post(f"/api/scenes/{scene_id}/revisions", json={"baseRevision": 1, "files": files}),
        201,
    )
    with services(app).sessions() as session:
        scene = session.get(Scene, scene_id)
        revision = session.scalars(
            select(Revision).where(Revision.scene_id == scene_id, Revision.number == 2)
        ).one()
        assert scene is not None
        revision.status = "passed"
        revision.published_at = now()
        scene.published_number = 2
        session.commit()
    return scene_id


def passed_run(app: FastAPI, scene_id: str, output: JsonObject, number: int = 2) -> str:
    """直接寫一筆通過的執行（樣例用）。"""
    run_id = f"sample-{scene_id}-{len(json.dumps(output))}-{now().timestamp()}"
    with services(app).sessions() as session:
        revision = session.scalars(
            select(Revision).where(Revision.scene_id == scene_id, Revision.number == number)
        ).one()
        moment = now()
        session.add(
            Run(
                id=run_id,
                scene_id=scene_id,
                revision_id=revision.id,
                revision_number=number,
                scene_name=scene_id,
                category=None,
                purpose="validation",
                status="passed",
                stage=None,
                engine=None,
                base_url=None,
                input={},
                output=output,
                error=None,
                created_at=moment,
                started_at=moment,
                finished_at=moment,
            )
        )
        session.commit()
    return run_id


@pytest.fixture
def executor() -> FakeExecutor:
    return FakeExecutor()


@pytest.fixture
def worker(app: FastAPI, executor: FakeExecutor) -> Worker:
    return Worker(cast("Worker", app.state.worker).source, executor=executor)


@pytest.fixture
def scenes(app: FastAPI, client: Client) -> None:
    add_scene(app, client, LOOKUP)
    add_scene(app, client, SEARCH)


def create(client: Client, data: JsonObject) -> JsonObject:
    return body(client.post("/api/workflows", json={"name": "查詢後檢索", "definition": data}), 201)


def run_composite(client: Client, worker: Worker, workflow_id: object) -> JsonObject:
    started = body(client.post(f"/api/workflows/{workflow_id}/runs", json={}), 202)
    while worker.run_once():
        pass
    return body(client.get(f"/api/workflow-runs/{started['id']}"))


def search_inputs(executor: FakeExecutor) -> list[dict[str, object]]:
    return [inputs for scene, inputs in executor.calls if scene == "ref-search"]


# ---------------------------------------------------------------- 存檔


@pytest.mark.usefixtures("scenes")
def test_round_trip_keeps_the_meaning_and_no_sample_values(client: Client) -> None:
    created = create(client, definition())
    assert created["problems"] == []
    saved = cast("JsonObject", created["definition"])
    inputs = cast("list[JsonObject]", saved["nodes"])[1]["inputs"]
    assert inputs == {
        "query": {"template": "完成 AND {{lookup.rows[0][0]}}"},
        "code": {"node": "lookup", "output": "items", "path": [0, "code"]},
        "count": {"node": "lookup", "output": "rowCount"},  # 單一引用存成路徑的寫法
    }
    # 讀出來的定義原樣存回去：版本不變（內容與雜湊相同）
    again = body(
        client.put(
            f"/api/workflows/{created['id']}",
            json={"baseVersion": created["version"], "definition": saved},
        )
    )
    assert again["version"] == created["version"]
    assert again["definition"] == saved
    text = json.dumps(again, ensure_ascii=False)
    for value in ("DEMO_A", "DEMO_B", "TAG_A"):
        assert value not in text
    checked = body(client.post("/api/workflows/check", json={"definition": saved}))
    assert checked == {"ok": True, "problems": []}


@pytest.mark.usefixtures("scenes")
def test_static_problems_name_the_node_input_and_reference(client: Client) -> None:
    bad = definition(
        {
            "query": {"template": "完成 {{lookup.rows"},
            "code": {"node": "lookup", "output": "rows", "path": ["first"]},
            "count": {"template": "共 {{lookup.rowCount}} 筆"},
        }
    )
    created = create(client, bad)  # 寫到一半也能存，但不能執行
    problems = cast("list[JsonObject]", created["problems"])
    assert [(p["code"], p["node"], p["input"]) for p in problems] == [
        ("workflow.template_invalid", "search", "query"),
        ("workflow.path_first_index", "search", "code"),
        ("workflow.template_target", "search", "count"),
    ]
    refused = client.post(f"/api/workflows/{created['id']}/runs", json={})
    assert refused.status_code == 422


# ---------------------------------------------------------------- 執行


@pytest.mark.usefixtures("scenes")
def test_same_definition_follows_each_run_outputs(
    client: Client, worker: Worker, executor: FakeExecutor
) -> None:
    workflow_id = create(client, definition())["id"]
    first = run_composite(client, worker, workflow_id)
    assert first["status"] == "passed", first["error"]
    executor.outputs = dict(SAMPLE_B)
    second = run_composite(client, worker, workflow_id)
    assert second["status"] == "passed", second["error"]
    assert search_inputs(executor) == [
        {"query": "完成 AND DEMO_A", "code": "TAG_A", "count": 1},
        {"query": "完成 AND DEMO_B", "code": "TAG_B", "count": 2},
    ]
    # 執行頁的來源顯示引用的寫法，不是值
    nodes = cast("list[JsonObject]", second["nodes"])
    sources = cast("dict[str, JsonObject]", nodes[1]["sources"])
    assert sources["query"]["kind"] == "template"
    assert sources["query"]["reference"] == "完成 AND {{lookup.rows[0][0]}}"
    assert sources["code"]["reference"] == "lookup.items[0].code"
    saved = body(client.get(f"/api/workflows/{workflow_id}"))
    assert "DEMO_B" not in json.dumps(saved["definition"], ensure_ascii=False)


@pytest.mark.usefixtures("scenes")
@pytest.mark.parametrize(
    ("outputs", "reason"),
    [
        ({**SAMPLE_A, "rows": []}, "lookup.rows 是空清單"),
        ({**SAMPLE_A, "items": [{"name": SECRET}]}, "lookup.items[0] 沒有欄位 code"),
        ({**SAMPLE_A, "rows": [[None]]}, "lookup.rows[0][0] 的值是空值（null）"),
        ({**SAMPLE_A, "rows": [[{"v": SECRET}]]}, "lookup.rows[0][0] 是物件"),
        ({**SAMPLE_A, "items": [{"code": SECRET}]}, "入參 code 不符合限制：pattern"),
    ],
)
def test_bad_values_stop_before_the_node_runs_without_leaking(
    client: Client, worker: Worker, executor: FakeExecutor, outputs: JsonObject, reason: str
) -> None:
    executor.outputs = outputs
    workflow_id = create(client, definition())["id"]
    run = run_composite(client, worker, workflow_id)
    assert run["status"] == "failed"
    assert run["failedNode"] == "search"
    assert search_inputs(executor) == []  # 下游沒有執行
    message = str(run["error"])
    assert reason in message
    assert "search" in message
    assert SECRET not in message
    # 上游自己的出參照舊在它的運行裡（看得到上游的人本來就看得到）；下游的狀態與錯誤不帶值
    search = next(node for node in cast("list[JsonObject]", run["nodes"]) if node["id"] == "search")
    assert SECRET not in json.dumps(search, ensure_ascii=False)


# ---------------------------------------------------------------- 樣例與預覽


@pytest.mark.usefixtures("scenes")
def test_samples_and_preview(app: FastAPI, client: Client) -> None:
    assert body(client.get("/api/scenes/ref-lookup/revisions/2/samples")) == {"samples": []}
    sample_a = passed_run(app, "ref-lookup", SAMPLE_A)
    sample_b = passed_run(app, "ref-lookup", SAMPLE_B)
    passed_run(app, "ref-lookup", {"rows": [["OLD"]]}, number=1)  # 別的版本不列
    samples = cast(
        "list[JsonObject]",
        body(client.get("/api/scenes/ref-lookup/revisions/2/samples"))["samples"],
    )
    assert {item["id"] for item in samples} == {sample_a, sample_b}
    assert {json.dumps(item["output"]) for item in samples} == {
        json.dumps(SAMPLE_A),
        json.dumps(SAMPLE_B),
    }

    def preview(sample: str | None, inputs: JsonObject | None = None) -> dict[str, JsonObject]:
        data = {
            "definition": definition(inputs),
            "node": "search",
            "samples": {"lookup": sample} if sample else {},
        }
        result = body(client.post("/api/workflows/preview", json=data))["inputs"]
        return cast("dict[str, JsonObject]", result)

    assert preview(sample_a) == {
        "query": {"status": "ok", "value": "完成 AND DEMO_A"},
        "code": {"status": "ok", "value": "TAG_A"},
        "count": {"status": "ok", "value": 1},
    }
    assert preview(sample_b)["query"] == {"status": "ok", "value": "完成 AND DEMO_B"}
    assert preview(None)["query"] == {"status": "noSample", "nodes": ["lookup"]}
    secret = passed_run(app, "ref-lookup", {**SAMPLE_A, "items": [{"name": SECRET}]})
    problem = preview(secret)["code"]
    assert problem["status"] == "problem"
    assert "lookup.items[0] 沒有欄位 code" in str(problem["message"])
    assert SECRET not in str(problem["message"])
    # 樣例要是節點用的那個場景版本、要通過
    search = passed_run(app, "ref-search", {"hits": 1})
    data = {"definition": definition(), "node": "search", "samples": {"lookup": search}}
    assert error_code(client.post("/api/workflows/preview", json=data), 422) == "sample_mismatch"
    missing = {**data, "samples": {"lookup": "nope"}}
    assert error_code(client.post("/api/workflows/preview", json=missing), 404) == "run_not_found"


# ---------------------------------------------------------------- 權限


@pytest.fixture
def secured(settings: Settings) -> Iterator[tuple[FastAPI, TestClient]]:
    app = create_app(replace(settings, skip_login=False))
    with TestClient(app, client=("127.0.0.1", 50000), follow_redirects=False) as admin:
        body(admin.post("/setup", json={"username": "root", "password": "admin-password"}))
        with use_locale("zh-Hant"):
            services(app).seed_examples_domain()
        body(admin.post("/api/domains", json={"id": "hr", "name": "人資"}), 201)
        yield app, admin


def test_samples_and_preview_follow_domain_access(
    secured: tuple[FastAPI, TestClient],
) -> None:
    app, admin = secured
    add_scene(app, admin, LOOKUP, domain="hr")
    add_scene(app, admin, SEARCH, domain="testsite")
    hidden = passed_run(app, "ref-lookup", {**SAMPLE_A, "rows": [[SECRET]]})
    body(
        admin.post(
            "/api/users",
            json={"username": "editor", "displayName": "Editor", "password": "secret-123"},
        ),
        201,
    )
    body(admin.put("/api/domains/testsite/members/editor", json={"role": "editor"}))
    editor = TestClient(app, client=("10.0.0.9", 50001), follow_redirects=False)
    body(editor.post("/login", json={"username": "editor", "password": "secret-123"}))

    # 看不到 hr：樣例和那次執行都當成不存在，值不會出現在回應裡
    samples = editor.get("/api/scenes/ref-lookup/revisions/2/samples")
    assert samples.status_code == 404
    assert SECRET not in samples.text
    data = {"definition": definition(), "node": "search", "samples": {"lookup": hidden}}
    refused = editor.post("/api/workflows/preview", json=data)
    assert error_code(refused, 404) == "run_not_found"
    assert SECRET not in refused.text
    # 管理員看得到
    shown = body(admin.post("/api/workflows/preview", json=data))
    assert cast("JsonObject", shown["inputs"])["query"] == {
        "status": "ok",
        "value": f"完成 AND {SECRET}",
    }

"""端到端：組合場景編輯器的「引用上游」（2026-12-17）。

點選上游的值插入游標處或取代選取、切換樣例看解析預覽、沒有樣例時的提示、存檔後重新打開。
場景與樣例直接寫進資料庫（合成的 DEMO_A／DEMO_B），不需要真的執行；取值與檢查的規則在
test_workflow_references.py 與 test_workflow_references_api.py。
"""

import os
import socket
import threading
import time
from collections.abc import Iterator
from dataclasses import replace
from pathlib import Path
from typing import cast

import pytest
import uvicorn
from fastapi import FastAPI
from httpx2 import Client
from playwright.sync_api import Page, expect, sync_playwright
from sqlalchemy import select

from rpa_server.app import create_app
from rpa_server.config import Settings
from rpa_server.domain import now
from rpa_server.models import Revision, Run, Scene
from rpa_server.services import Services
from testsite.browsers import require_engine

pytestmark = pytest.mark.browser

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
EMPTY = LOOKUP.replace("ref-lookup", "ref-empty").replace("資料查詢", "還沒跑過")
SEARCH = """\
schemaVersion: 1
id: ref-search
name: 檢索
inputs:
  query: { type: string }
  code: { type: string, default: TAG_X }
  count: { type: integer, default: 0 }
outputs:
  hits: { type: integer }
script:
  automation: automation.py
  assertion: assertion.py
"""
SCRIPT = "def main():\n    pass\n"


@pytest.fixture
def app(settings: Settings) -> FastAPI:
    """沒有背景 worker：樣例直接寫進資料庫，不執行任何節點。"""
    return create_app(replace(settings, start_worker=False))


@pytest.fixture
def portal(app: FastAPI) -> Iterator[str]:
    server = uvicorn.Server(uvicorn.Config(app, log_level="warning"))
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.bind(("127.0.0.1", 0))
    thread = threading.Thread(target=server.run, kwargs={"sockets": [sock]}, daemon=True)
    thread.start()
    deadline = time.monotonic() + 30
    while not server.started:
        assert time.monotonic() < deadline, "Portal 沒有啟動"
        time.sleep(0.05)
    try:
        yield f"http://127.0.0.1:{sock.getsockname()[1]}"
    finally:
        server.should_exit = True
        thread.join(timeout=60)


@pytest.fixture
def page() -> Iterator[Page]:
    require_engine("chromium")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context(
            viewport={
                "width": 1440,
                "height": 1600 if os.environ.get("RPA_PORTAL_ARTIFACTS") else 900,
            },
            locale="zh-TW",
            timezone_id="America/Los_Angeles",
            device_scale_factor=2 if os.environ.get("RPA_PORTAL_ARTIFACTS") else 1,
        )
        context.set_default_timeout(15_000)
        try:
            yield context.new_page()
        finally:
            context.close()
            browser.close()


def services(app: FastAPI) -> Services:
    return cast("Services", app.state.services)


def add_scene(app: FastAPI, client: Client, source: str) -> None:
    scene_id = source.split("id: ", 1)[1].split("\n", 1)[0]
    assert client.post("/api/scenes", json={"id": scene_id, "name": scene_id}).status_code == 201
    files = {"scenario.yaml": source, "automation.py": SCRIPT, "assertion.py": SCRIPT}
    saved = client.post(
        f"/api/scenes/{scene_id}/revisions", json={"baseRevision": 1, "files": files}
    )
    assert saved.status_code == 201, saved.text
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


def passed_run(app: FastAPI, run_id: str, output: dict[str, object], minutes: int) -> None:
    with services(app).sessions() as session:
        revision = session.scalars(
            select(Revision).where(Revision.scene_id == "ref-lookup", Revision.number == 2)
        ).one()
        moment = now().replace(microsecond=0)
        moment = moment.replace(minute=minutes % 60)
        session.add(
            Run(
                id=run_id,
                scene_id="ref-lookup",
                revision_id=revision.id,
                revision_number=2,
                scene_name="資料查詢",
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


def test_pick_preview_save_and_reopen(app: FastAPI, portal: str, page: Page) -> None:
    errors: list[str] = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    with Client(base_url=portal) as client:
        for source in (LOOKUP, EMPTY, SEARCH):
            add_scene(app, client, source)
        passed_run(app, "sample-a", {"rows": [["DEMO_A"]], "items": [{"code": "TAG_A"}]}, 1)
        passed_run(
            app,
            "sample-b",
            {"rows": [["DEMO_B"]], "items": [{"code": "TAG_B"}], "rowCount": 1},
            2,
        )
        nodes: list[dict[str, object]] = [
            {"id": "lookup", "sceneId": "ref-lookup", "revision": 2},
            {"id": "spare", "sceneId": "ref-empty", "revision": 2},
            {"id": "search", "sceneId": "ref-search", "revision": 2, "inputs": {}},
        ]
        definition = {"version": 2, "mode": "dag", "nodes": nodes}
        created = client.post(
            "/api/workflows", json={"name": "查詢後檢索", "definition": definition}
        )
        assert created.status_code == 201, created.text
        workflow_id = created.json()["id"]

    page.goto(f"{portal}/playground/{workflow_id}")
    page.locator('#flow-stage [data-node="search"]').click()
    page.locator('[data-name="query"][data-mode="reference"]').click()
    field = page.locator('input[data-reference="query"]')
    editor = page.locator('[data-reference-editor="query"]')
    # 只列可以當上游的節點；樣例最新的在前（DEMO_B），沒有樣例的節點標「暫無樣例」
    expect(editor.locator('[data-reference-source="lookup"]')).to_be_visible()
    expect(editor.locator('[data-reference-source="search"]')).to_have_count(0)
    expect(editor.locator('[data-reference-source="spare"]')).to_contain_text("暫無樣例")
    first_cell = editor.locator('[data-insert="{{lookup.rows[0][0]}}"]')
    expect(first_cell).to_contain_text("DEMO_B")

    # 保留已有的文字，插在游標處
    field.fill("完成 AND ")
    first_cell.click()
    expect(field).to_have_value("完成 AND {{lookup.rows[0][0]}}")
    preview = page.locator('[data-reference-preview="query"]')
    expect(preview).to_contain_text("完成 AND DEMO_B")
    editor.locator('[data-reference-sample="lookup"]').select_option("sample-a")
    expect(preview).to_contain_text("完成 AND DEMO_A")
    expect(editor.locator('[data-insert="{{lookup.rows[0][0]}}"]')).to_contain_text("DEMO_A")
    artifacts = os.environ.get("RPA_PORTAL_ARTIFACTS")
    if artifacts:  # 和 test_portal.py 相同：設了才留畫面
        Path(artifacts).mkdir(parents=True, exist_ok=True)
        panel = page.locator(".flow-parameters")
        panel.screenshot(path=Path(artifacts) / "reference-editor.png")

    # 取代選取的文字
    field.fill("前 X 後")
    field.evaluate("el => el.setSelectionRange(2, 3)")
    editor.locator('[data-insert="{{lookup.items[0].code}}"]').click()
    expect(field).to_have_value("前 {{lookup.items[0].code}} 後")
    expect(preview).to_contain_text("前 TAG_A 後")
    field.fill("完成 AND {{lookup.rows[0][0]}}")
    expect(preview).to_contain_text("完成 AND DEMO_A")

    # 這個樣例沒有 rowCount：錯誤說明位置與原因；沒有樣例的上游只做靜態檢查
    field.fill("共 {{lookup.rowCount}} 筆")
    expect(preview).to_contain_text("沒有發布出參 rowCount")
    field.fill("{{spare.rows[0][0]}} 與 {{lookup.rows[0][0]}}")
    expect(preview).to_contain_text("暫無樣例")
    field.fill("完成 AND {{lookup.rows[0][0]}}")
    expect(preview).to_contain_text("完成 AND DEMO_A")

    # 單一引用：保留型別、存成路徑
    page.locator('[data-name="code"][data-mode="reference"]').click()
    page.locator('[data-reference-editor="code"] [data-insert="{{lookup.items[0].code}}"]').click()
    expect(page.locator('[data-reference-preview="code"]')).to_contain_text("TAG_A")
    expect(page.locator("#workflow-problems")).to_be_hidden()
    with page.expect_response(lambda r: r.request.method == "PUT" and "/api/workflows/" in r.url):
        page.locator('[data-action="workflow-save"]').click()

    saved = page.request.get(f"{portal}/api/workflows/{workflow_id}").json()
    search = next(node for node in saved["definition"]["nodes"] if node["id"] == "search")
    assert search["inputs"]["query"] == {"template": "完成 AND {{lookup.rows[0][0]}}"}
    assert search["inputs"]["code"] == {"node": "lookup", "output": "items", "path": [0, "code"]}
    assert "DEMO_A" not in str(saved["definition"])
    assert {"source": "lookup", "target": "search"} in saved["definition"]["edges"]

    # 重新打開：兩個入參都在「引用上游」，內容相同
    page.reload()
    page.locator('#flow-stage [data-node="search"]').click()
    expect(page.locator('[data-name="query"][data-mode="reference"]')).to_have_attribute(
        "aria-pressed", "true"
    )
    expect(page.locator('input[data-reference="query"]')).to_have_value(
        "完成 AND {{lookup.rows[0][0]}}"
    )
    expect(page.locator('input[data-reference="code"]')).to_have_value("{{lookup.items[0].code}}")
    expect(page.locator('[data-reference-preview="query"]')).to_contain_text("完成 AND DEMO_B")
    assert errors == []

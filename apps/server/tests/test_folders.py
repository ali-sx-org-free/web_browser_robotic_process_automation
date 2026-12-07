"""場景管理的文件夾（2026-11-30）：folders.yaml、API、索引重建、搬領域、權限與頁面。

不需要瀏覽器；實際的拖放、右鍵選單與兩種視圖在 test_portal.py。
"""

from collections.abc import Iterator
from dataclasses import replace
from pathlib import Path
from typing import cast

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from httpx2 import Client, Response

from rpa_core.i18n import use_locale
from rpa_core.pack import FOLDERS_FILE, read_folders
from rpa_server.app import create_app
from rpa_server.config import Settings
from rpa_server.gitsync import classify
from rpa_server.services import Services

JsonObject = dict[str, object]


def body(response: Response, status: int = 200) -> JsonObject:
    assert response.status_code == status, response.text
    data: object = response.json()
    assert isinstance(data, dict)
    return cast("JsonObject", data)


def code(response: Response, status: int) -> str:
    error = body(response, status)["error"]
    assert isinstance(error, dict)
    return str(cast("JsonObject", error)["code"])


def services(app: FastAPI) -> Services:
    return cast("Services", app.state.services)


def folders_file(settings: Settings, domain_id: str = "testsite") -> Path:
    return settings.data_dir / "domains" / domain_id / FOLDERS_FILE


def folder_of(client: Client, scene_id: str) -> object:
    return body(client.get(f"/api/scenes/{scene_id}"))["folderId"]


@pytest.fixture
def seeded(app: FastAPI, client: Client) -> Client:
    services(app).seed_examples_domain()
    body(client.post("/api/domains", json={"id": "hr", "name": "人資"}), 201)
    return client


def test_create_move_rename_and_delete(seeded: Client, settings: Settings) -> None:
    client = seeded
    created = body(
        client.post(
            "/api/domains/testsite/folders", json={"name": " 月報 ", "sceneIds": ["ba-001"]}
        ),
        201,
    )
    folder_id = str(created["id"])
    assert folder_id.startswith("f-")
    assert created["name"] == "月報"  # 前後空白去掉
    assert created["sceneCount"] == 1
    assert folder_of(client, "ba-001") == folder_id
    # 寫進領域資料夾，依代號排序
    manifest, _ = read_folders(folders_file(settings).parent)
    assert manifest is not None
    assert [(item.id, item.name, item.scenes) for item in manifest.folders] == [
        (folder_id, "月報", ["ba-001"])
    ]
    # 同一個領域不能同名（不分大小寫）；別的領域可以
    assert code(client.post("/api/domains/testsite/folders", json={"name": "月報"}), 409) == (
        "folder_exists"
    )
    body(client.post("/api/domains/hr/folders", json={"name": "月報"}), 201)
    assert code(client.post("/api/domains/testsite/folders", json={"name": "  "}), 422) == (
        "folder_name_missing"
    )
    assert code(client.post("/api/domains/testsite/folders", json={"name": "x" * 101}), 422) == (
        "folder_name_too_long"
    )

    # 一次移動多個場景；回傳原本的文件夾（給「復原」用）
    moved = body(
        client.post(
            "/api/domains/testsite/scenes/move",
            json={"sceneIds": ["ba-001", "ba-002", "ba-002"], "folderId": folder_id},
        )
    )
    assert moved["previous"] == {"ba-001": folder_id, "ba-002": None}
    detail = body(client.get("/api/domains/testsite"))
    folders = cast("list[JsonObject]", detail["folders"])
    assert [(item["name"], item["sceneCount"]) for item in folders] == [("月報", 2)]
    scenes = {
        str(scene["id"]): scene["folderId"] for scene in cast("list[JsonObject]", detail["scenes"])
    }
    assert scenes["ba-002"] == folder_id
    assert scenes["ba-003"] is None
    # 別的領域的場景、不存在的文件夾
    assert code(
        client.post("/api/domains/hr/scenes/move", json={"sceneIds": ["ba-003"], "folderId": None}),
        422,
    ) == ("folder_scene_not_in_domain")
    assert code(
        client.post(
            "/api/domains/testsite/scenes/move", json={"sceneIds": ["ba-003"], "folderId": "f-x"}
        ),
        404,
    ) == ("folder_not_found")

    renamed = body(
        client.patch(f"/api/domains/testsite/folders/{folder_id}", json={"name": "週報"})
    )
    assert renamed["id"] == folder_id
    assert renamed["name"] == "週報"

    # 刪除文件夾：場景回到根目錄，場景本身不受影響
    deleted = body(client.delete(f"/api/domains/testsite/folders/{folder_id}"))
    assert deleted == {"deleted": folder_id, "moved": ["ba-001", "ba-002"]}
    assert folder_of(client, "ba-001") is None
    assert body(client.get("/api/scenes/ba-002"))["latestRevision"] == 1
    assert not folders_file(settings).exists()  # 最後一個文件夾刪掉時檔案也刪掉


def test_new_scene_in_a_folder_and_scene_settings(seeded: Client) -> None:
    client = seeded
    folder_id = str(
        body(client.post("/api/domains/testsite/folders", json={"name": "A"}), 201)["id"]
    )
    created = body(
        client.post(
            "/api/scenes",
            json={
                "id": "in-folder",
                "name": "放在文件夾",
                "domainId": "testsite",
                "folderId": folder_id,
            },
        ),
        201,
    )
    assert created["folderId"] == folder_id
    missing = client.post(
        "/api/scenes",
        json={"id": "nowhere", "name": "x", "domainId": "testsite", "folderId": "f-x"},
    )
    assert code(missing, 404) == "folder_not_found"
    assert client.get("/api/scenes/nowhere").status_code == 404  # 文件夾不在時不建立場景

    # 場景的運行設定：換文件夾、移回根目錄
    body(client.patch("/api/scenes/ba-003", json={"folderId": folder_id}))
    assert folder_of(client, "ba-003") == folder_id
    body(client.patch("/api/scenes/ba-003", json={"folderId": None}))
    assert folder_of(client, "ba-003") is None

    # 搬到別的領域：離開原本的文件夾，放在新領域的根目錄
    body(client.patch("/api/scenes/in-folder", json={"domainId": "hr"}))
    moved = body(client.get("/api/scenes/in-folder"))
    assert moved["domainId"] == "hr"
    assert moved["folderId"] is None
    folders = cast("list[JsonObject]", body(client.get("/api/domains/testsite"))["folders"])
    assert folders[0]["sceneCount"] == 0


def test_folders_follow_the_domain_folder(seeded: Client, app: FastAPI, settings: Settings) -> None:
    """資料庫是索引：在資料夾外面改 folders.yaml（例如拉取）後重新載入；壞掉時不覆蓋。"""
    client = seeded
    path = folders_file(settings)
    path.write_text(
        "folders:\n"
        "  - id: f-pulled\n    name: 拉取來的\n    scenes: [ba-003, ba-404]\n"
        "  - id: f-empty\n    name: 空的\n",
        encoding="utf-8",
    )
    body(client.post("/api/domains/testsite/reload"))
    assert folder_of(client, "ba-003") == "f-pulled"
    detail = body(client.get("/api/domains/testsite"))
    folders = cast("list[JsonObject]", detail["folders"])
    assert [(item["id"], item["sceneCount"]) for item in folders] == [  # 依名稱排序
        ("f-pulled", 1),
        ("f-empty", 0),
    ]
    problems = cast("list[JsonObject]", detail["problems"])
    assert [item["severity"] for item in problems] == ["warning"]  # 還沒拉取的場景只提醒

    # 寫入時保留檔案裡列了、這台還沒有的場景
    body(
        client.post(
            "/api/domains/testsite/scenes/move",
            json={"sceneIds": ["ba-004"], "folderId": "f-pulled"},
        )
    )
    manifest, _ = read_folders(path.parent)
    assert manifest is not None
    pulled = next(item for item in manifest.folders if item.id == "f-pulled")
    assert pulled.scenes == ["ba-003", "ba-004", "ba-404"]

    # 格式不對：場景都在根目錄，整理文件夾回 409，檔案不被覆蓋
    path.write_text("folders: nope\n", encoding="utf-8")
    body(client.post("/api/domains/testsite/reload"))
    assert folder_of(client, "ba-003") is None
    assert body(client.get("/api/domains/testsite"))["folders"] == []
    assert code(client.post("/api/domains/testsite/folders", json={"name": "B"}), 409) == (
        "folders_invalid"
    )
    assert path.read_text(encoding="utf-8") == "folders: nope\n"

    # 刪除領域時索引一起刪
    path.unlink()
    body(client.post("/api/domains/testsite/reload"))
    body(client.post("/api/domains/hr/folders", json={"name": "C"}), 201)
    assert client.delete("/api/domains/hr").status_code in (200, 204)
    assert services(app).folders.list_folders("hr") == []


def test_new_scene_lands_in_its_folder_or_nowhere(
    seeded: Client, app: FastAPI, settings: Settings, monkeypatch: pytest.MonkeyPatch
) -> None:
    """2026-12-06：建立場景與放進文件夾在同一把鎖裡；任何一步不成，場景不建、folders.yaml 不變，
    不會留在根目錄。"""
    client = seeded
    folder_id = str(
        body(client.post("/api/domains/testsite/folders", json={"name": "A"}), 201)["id"]
    )
    path = folders_file(settings)
    original = path.read_text(encoding="utf-8")

    # 寫入場景失敗：folders.yaml 寫回原本的內容
    def broken(*args: object, **kwargs: object) -> None:
        raise OSError("disk full")

    monkeypatch.setattr(services(app), "_write_revision", broken)
    with pytest.raises(OSError, match="disk full"):
        services(app).create_scene("half", "x", domain_id="testsite", folder_id=folder_id)
    monkeypatch.undo()
    assert path.read_text(encoding="utf-8") == original
    assert client.get("/api/scenes/half").status_code == 404

    # 索引裡有、檔案裡卻沒有的文件夾（在資料夾外面改了還沒重新載入）：404，不默默放在根目錄
    path.write_text("folders:\n  - id: f-other\n    name: 別的\n", encoding="utf-8")
    created = client.post(
        "/api/scenes",
        json={"id": "stale", "name": "x", "domainId": "testsite", "folderId": folder_id},
    )
    assert code(created, 404) == "folder_not_found"
    assert client.get("/api/scenes/stale").status_code == 404
    moved = client.post(
        "/api/domains/testsite/scenes/move", json={"sceneIds": ["ba-001"], "folderId": folder_id}
    )
    assert code(moved, 404) == "folder_not_found"
    assert folder_of(client, "ba-001") is None
    assert path.read_text(encoding="utf-8") == "folders:\n  - id: f-other\n    name: 別的\n"


def test_folders_yaml_is_its_own_kind_of_change() -> None:
    change = classify(FOLDERS_FILE, "modified")
    assert change.kind == "folders"
    assert classify("scenes/ba-001/scene.yaml", "modified").kind == "publication"


def test_domain_page_views_and_folder_page(seeded: Client) -> None:
    client = seeded
    folder_id = str(
        body(
            client.post(
                "/api/domains/testsite/folders",
                json={"name": "月報", "sceneIds": ["ba-001", "ba-002"]},
            ),
            201,
        )["id"]
    )
    root = client.get("/domains/testsite").text
    assert 'id="scene-browser"' in root
    assert 'data-view="icons"' in root
    assert f'class="panel panel-body folder-card" data-item="folder" data-id="{folder_id}"' in root
    assert "data-editable" in root
    # 根目錄：文件夾裡的場景先隱藏（搜尋時才出現）；序號是整個領域的建立順序
    assert (
        'data-scene="ba-001" data-item="scene" data-id="ba-001" data-folder="' + folder_id in root
    )
    assert "2 個場景" in root
    # 網址的 ?view= 優先，否則用瀏覽器記住的
    assert 'data-view="list"' in client.get("/domains/testsite?view=list").text
    client.cookies.set("rpa_scene_view", "list")
    assert 'id="scene-browser" data-domain="testsite" data-folder="" data-view="list"' in (
        client.get("/domains/testsite").text
    )
    client.cookies.delete("rpa_scene_view")

    page = client.get(f"/domains/testsite/folders/{folder_id}")
    assert page.status_code == 200
    html = page.text
    assert f'data-folder="{folder_id}" data-view="icons"' in html
    assert '<h1 id="title">月報</h1>' in html
    assert 'href="/domains/testsite" data-drop-root' in html  # 麵包屑：領域 › 文件夾
    assert 'data-action="new-scene" data-domain="testsite" data-folder="' + folder_id in html
    assert 'data-action="new-folder"' not in html  # 一層：文件夾裡不再新增文件夾
    assert client.get("/domains/testsite/folders/f-missing").status_code == 404

    # 場景頁：麵包屑「領域 › 文件夾 › 場景」，運行設定可以換文件夾
    scene = client.get("/scenes/ba-001").text
    assert f'<a href="/domains/testsite/folders/{folder_id}">月報</a> › ba-001' in scene
    assert f'<option value="{folder_id}" selected>月報</option>' in scene


@pytest.fixture
def login_app(settings: Settings) -> FastAPI:
    return create_app(replace(settings, skip_login=False))


@pytest.fixture
def admin(login_app: FastAPI) -> Iterator[TestClient]:
    with TestClient(login_app, client=("127.0.0.1", 50000), follow_redirects=False) as client:
        created = client.post(
            "/setup", json={"username": "Root", "displayName": "管理員", "password": "admin-pass"}
        )
        assert created.status_code == 200, created.text
        with use_locale("zh-Hant"):
            services(login_app).seed_examples_domain()
        yield client


def member(app: FastAPI, admin: TestClient, username: str, role: str) -> TestClient:
    body(
        admin.post(
            "/api/users",
            json={"username": username, "displayName": username, "password": "secret-123"},
        ),
        201,
    )
    body(admin.put(f"/api/domains/testsite/members/{username}", json={"role": role}))
    client = TestClient(app, client=("10.0.0.9", 50001), follow_redirects=False)
    body(client.post("/login", json={"username": username, "password": "secret-123"}))
    return client


def test_only_editors_organize_folders(login_app: FastAPI, admin: TestClient) -> None:
    folder_id = str(
        body(admin.post("/api/domains/testsite/folders", json={"name": "月報"}), 201)["id"]
    )
    runner = member(login_app, admin, "amy", "runner")
    editor = member(login_app, admin, "eli", "editor")

    # 執行者看得到文件夾，但不能整理；頁面也不給整理的入口
    folders = cast("list[JsonObject]", body(runner.get("/api/domains/testsite"))["folders"])
    assert [item["name"] for item in folders] == ["月報"]
    assert (
        code(runner.post("/api/domains/testsite/folders", json={"name": "B"}), 403) == "forbidden"
    )
    assert code(
        runner.patch(f"/api/domains/testsite/folders/{folder_id}", json={"name": "B"}), 403
    ) == ("forbidden")
    assert code(runner.delete(f"/api/domains/testsite/folders/{folder_id}"), 403) == "forbidden"
    assert code(
        runner.post(
            "/api/domains/testsite/scenes/move",
            json={"sceneIds": ["ba-001"], "folderId": folder_id},
        ),
        403,
    ) == ("forbidden")
    page = runner.get("/domains/testsite").text
    assert "data-editable" not in page
    assert 'data-action="new-folder"' not in page
    assert 'draggable="true"' not in page
    assert runner.get(f"/domains/testsite/folders/{folder_id}").status_code == 200

    # 編輯者可以
    body(
        editor.post(
            "/api/domains/testsite/scenes/move",
            json={"sceneIds": ["ba-001"], "folderId": folder_id},
        )
    )
    assert "data-editable" in editor.get("/domains/testsite").text

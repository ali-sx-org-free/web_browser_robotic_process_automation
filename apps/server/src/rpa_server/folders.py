"""場景的文件夾：場景管理的領域頁裡把多個場景收進一個文件夾（2026-11-29 使用者要求）。

文件夾定義在領域資料夾的 ``folders.yaml``（rpa_core.pack），跟著領域經由 git 同步到其他伺服器；
資料庫的 scene_folders 與 scenes.folder_id 只是索引（rpa_server.packs 載入時重建）。

- 一層：領域 › 文件夾 › 場景。一個場景最多在一個文件夾，不在任何文件夾的場景在領域的根目錄。
- 文件夾只影響場景管理的顯示，不改場景的代號、版本、驗證、發布與執行。
- 寫入時讀取磁碟上目前的 folders.yaml 再改，保留檔案裡列了、這台還沒有的場景（例如還沒拉取）；
  寫完依同一份內容重建索引。folders.yaml 格式不對時不覆蓋，請先修好（或刪掉）它。
- 權限：整理文件夾要能編輯這個領域（rpa_server.gate）。

設計見 handoff/tasks/20261130-scene-folders.html。
"""

import secrets
from collections.abc import Iterable, Sequence

from sqlalchemy import func, select
from sqlalchemy.orm import Session, sessionmaker

from rpa_core.pack import (
    FOLDER_NAME_MAX,
    FolderDefinition,
    FoldersManifest,
    resolve_folders,
)
from rpa_server.domain import FolderRecord
from rpa_server.errors import ServiceError, conflict, invalid, not_found
from rpa_server.i18n import t
from rpa_server.models import Domain, Scene, SceneFolder
from rpa_server.packs import PackStore

__all__ = ["FolderService"]


class FolderService:
    def __init__(self, sessions: sessionmaker[Session], packs: PackStore) -> None:
        self.sessions = sessions
        self.packs = packs

    # ------------------------------------------------------------ 查詢

    @staticmethod
    def _record(session: Session, row: SceneFolder) -> FolderRecord:
        count = session.scalar(
            select(func.count())
            .select_from(Scene)
            .where(
                Scene.domain_id == row.domain_id,
                Scene.folder_id == row.id,
                Scene.archived.is_(False),
                Scene.missing.is_(False),
            )
        )
        return FolderRecord(
            id=row.id,
            domain_id=row.domain_id,
            name=row.name,
            scene_count=count or 0,
            created_at=row.created_at,
        )

    def list_folders(self, domain_id: str) -> list[FolderRecord]:
        """領域的文件夾，依名稱排序（不分大小寫）。"""
        with self.sessions() as session:
            rows = session.scalars(select(SceneFolder).where(SceneFolder.domain_id == domain_id))
            records = [self._record(session, row) for row in rows]
        return sorted(records, key=lambda item: (item.name.casefold(), item.id))

    def get_folder(self, domain_id: str, folder_id: str) -> FolderRecord:
        with self.sessions() as session:
            return self._record(session, self._row(session, domain_id, folder_id))

    @staticmethod
    def _row(session: Session, domain_id: str, folder_id: str) -> SceneFolder:
        row = session.get(SceneFolder, (domain_id, folder_id))
        if row is None:  # 不存在、或在別的領域：都當成這個領域沒有（不透露別的領域有什麼）
            raise _folder_not_found(domain_id, folder_id)
        return row

    # ------------------------------------------------------------ 寫入

    def create_folder(
        self, domain_id: str, name: str, scene_ids: Sequence[str] = ()
    ) -> FolderRecord:
        """新增文件夾；有 scene_ids 時把這些場景一起放進去（「用所選項目新增文件夾」）。"""
        name = _check_name(name)
        with self.packs.lock, self.sessions() as session:
            self._domain(session, domain_id)
            manifest = self._manifest(domain_id)
            self._check_unique(manifest, name)
            self._check_scenes(session, domain_id, scene_ids)
            used = {item.id for item in manifest.folders}
            folder_id = _new_id(used)
            folders = _without(manifest.folders, scene_ids)
            folders.append(FolderDefinition(id=folder_id, name=name, scenes=list(scene_ids)))
            self._save(session, domain_id, FoldersManifest(folders=folders))
            return self._record(session, self._row(session, domain_id, folder_id))

    def rename_folder(self, domain_id: str, folder_id: str, name: str) -> FolderRecord:
        name = _check_name(name)
        with self.packs.lock, self.sessions() as session:
            self._row(session, domain_id, folder_id)
            manifest = self._manifest(domain_id)
            self._check_unique(manifest, name, except_id=folder_id)
            folders = [
                item.model_copy(update={"name": name}) if item.id == folder_id else item
                for item in manifest.folders
            ]
            self._save(session, domain_id, FoldersManifest(folders=folders))
            return self._record(session, self._row(session, domain_id, folder_id))

    def delete_folder(self, domain_id: str, folder_id: str) -> list[str]:
        """刪除文件夾，裡面的場景回到領域的根目錄（場景本身不受影響）；回傳移回的場景代號。"""
        with self.packs.lock, self.sessions() as session:
            self._row(session, domain_id, folder_id)
            moved = sorted(
                session.scalars(
                    select(Scene.id).where(
                        Scene.domain_id == domain_id,
                        Scene.folder_id == folder_id,
                        Scene.missing.is_(False),
                    )
                )
            )
            manifest = self._manifest(domain_id)
            folders = [item for item in manifest.folders if item.id != folder_id]
            self._save(session, domain_id, FoldersManifest(folders=folders))
            return moved

    def move_scenes(
        self, domain_id: str, scene_ids: Sequence[str], folder_id: str | None
    ) -> dict[str, str | None]:
        """把場景移到文件夾（None 是領域的根目錄）；回傳每個場景原本的文件夾（給「復原」用）。"""
        scene_ids = list(dict.fromkeys(scene_ids))
        if not scene_ids:
            raise invalid("folder_no_scenes", t("error.folder_no_scenes"))
        with self.packs.lock, self.sessions() as session:
            self._domain(session, domain_id)
            if folder_id is not None:
                self._row(session, domain_id, folder_id)
            scenes = self._check_scenes(session, domain_id, scene_ids)
            before = {scene.id: scene.folder_id for scene in scenes}
            manifest = self._manifest(domain_id)
            self._save(session, domain_id, _moved(manifest, domain_id, scene_ids, folder_id))
            return before

    def reserve_new_scene(
        self, session: Session, domain_id: str, scene_id: str, folder_id: str
    ) -> FoldersManifest:
        """新場景直接放進文件夾（2026-12-06，Agent API 的 folderId）：建立場景「之前」呼叫。

        確認文件夾在這個領域、folders.yaml 讀得到，再把場景寫進那個文件夾；任何一項不對都在
        寫入場景之前報錯（404 ``folder_not_found``、409 ``folders_invalid``），不會先建在根目錄。
        回傳寫入前的內容：建立場景失敗時呼叫者用它寫回（:meth:`restore`）。
        呼叫者要持有 ``packs.lock``，建立成功後呼叫 :meth:`reindex`。
        """
        self._row(session, domain_id, folder_id)
        manifest = self._manifest(domain_id)
        self.packs.write_folders(domain_id, _moved(manifest, domain_id, [scene_id], folder_id))
        return manifest

    def restore(self, domain_id: str, manifest: FoldersManifest) -> None:
        """建立場景失敗：把 :meth:`reserve_new_scene` 之前的 folders.yaml 寫回。"""
        self.packs.write_folders(domain_id, manifest)

    def reindex(self, session: Session, domain_id: str) -> None:
        """依磁碟上的 folders.yaml 重建這個領域的索引並提交（呼叫者持有 ``packs.lock``）。"""
        self._reindex(session, domain_id, self._manifest(domain_id))

    def detach_scene(self, session: Session, domain_id: str, scene_id: str) -> None:
        """場景要搬到別的領域：從原本領域的 folders.yaml 拿掉（在呼叫者的交易裡更新索引）。

        呼叫者要持有 ``packs.lock``。folders.yaml 讀不到時不動它，只清掉索引。
        """
        manifest, _ = self.packs.folders(domain_id)
        if manifest is not None and any(scene_id in item.scenes for item in manifest.folders):
            folders = _without(manifest.folders, [scene_id])
            self.packs.write_folders(domain_id, FoldersManifest(folders=folders))
        scene = session.get(Scene, scene_id)
        if scene is not None:
            scene.folder_id = None

    def drop_domain(self, session: Session, domain_id: str) -> None:
        """刪除領域前先刪掉它的文件夾索引（資料夾由呼叫者一起刪）。"""
        for row in session.scalars(select(SceneFolder).where(SceneFolder.domain_id == domain_id)):
            session.delete(row)
        session.flush()

    # ------------------------------------------------------------ 內部

    @staticmethod
    def _domain(session: Session, domain_id: str) -> Domain:
        domain = session.get(Domain, domain_id)
        if domain is None:
            raise not_found("domain_not_found", t("error.domain_not_found", id=domain_id))
        return domain

    def _manifest(self, domain_id: str) -> FoldersManifest:
        manifest, issues = self.packs.folders(domain_id)
        if manifest is None:
            detail = "; ".join(issue.message for issue in issues)
            raise conflict("folders_invalid", t("error.folders_invalid", detail=detail))
        return manifest

    @staticmethod
    def _check_unique(manifest: FoldersManifest, name: str, except_id: str | None = None) -> None:
        key = name.casefold()
        if any(item.name.casefold() == key and item.id != except_id for item in manifest.folders):
            raise conflict("folder_exists", t("error.folder_exists", name=name))

    @staticmethod
    def _check_scenes(session: Session, domain_id: str, scene_ids: Iterable[str]) -> list[Scene]:
        scenes: list[Scene] = []
        for scene_id in scene_ids:
            scene = session.get(Scene, scene_id)
            if scene is None or scene.domain_id != domain_id or scene.missing:
                raise invalid(
                    "folder_scene_not_in_domain",
                    t("error.folder_scene_not_in_domain", id=scene_id, domain=domain_id),
                )
            scenes.append(scene)
        return scenes

    def _save(self, session: Session, domain_id: str, manifest: FoldersManifest) -> None:
        """寫 folders.yaml，再依它重建這個領域的索引並提交。"""
        self.packs.write_folders(domain_id, manifest)
        self._reindex(session, domain_id, manifest)

    def _reindex(self, session: Session, domain_id: str, manifest: FoldersManifest) -> None:
        known = set(
            session.scalars(
                select(Scene.id).where(Scene.domain_id == domain_id, Scene.missing.is_(False))
            )
        )
        self.packs.apply_folders(session, domain_id, resolve_folders(manifest, known))
        session.commit()


def _check_name(name: str) -> str:
    name = " ".join(name.split())
    if not name:
        raise invalid("folder_name_missing", t("error.folder_name_missing"))
    if len(name) > FOLDER_NAME_MAX:
        raise invalid("folder_name_too_long", t("error.folder_name_too_long", max=FOLDER_NAME_MAX))
    return name


def _new_id(used: set[str]) -> str:
    """文件夾代號：f- 加 8 個十六進位字元（網址用，改名不變；兩台伺服器同時新增也不會撞）。"""
    while True:
        candidate = f"f-{secrets.token_hex(4)}"
        if candidate not in used:
            return candidate


def _folder_not_found(domain_id: str, folder_id: str) -> ServiceError:
    return ServiceError(
        404,
        "folder_not_found",
        t("error.folder_not_found", id=folder_id, domain=domain_id),
        domainId=domain_id,
        folderId=folder_id,
    )


def _moved(
    manifest: FoldersManifest, domain_id: str, scene_ids: Sequence[str], folder_id: str | None
) -> FoldersManifest:
    """這些場景移到文件夾（None 是根目錄）之後的 folders.yaml。

    文件夾在索引裡、檔案裡卻沒有（例如在資料夾外面改了檔案還沒重新載入）時 404，
    不會因為找不到那一項而把場景默默留在根目錄。
    """
    folders = _without(manifest.folders, scene_ids)
    if folder_id is None:
        return FoldersManifest(folders=folders)
    if not any(item.id == folder_id for item in folders):
        raise _folder_not_found(domain_id, folder_id)
    return FoldersManifest(
        folders=[
            item.model_copy(update={"scenes": [*item.scenes, *scene_ids]})
            if item.id == folder_id
            else item
            for item in folders
        ]
    )


def _without(
    folders: Iterable[FolderDefinition], scene_ids: Iterable[str]
) -> list[FolderDefinition]:
    """每個文件夾都拿掉這些場景（一個場景最多在一個文件夾）。"""
    remove = set(scene_ids)
    return [
        item.model_copy(update={"scenes": [scene for scene in item.scenes if scene not in remove]})
        for item in folders
    ]

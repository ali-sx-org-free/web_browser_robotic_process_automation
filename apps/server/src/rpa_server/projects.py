"""專案：「專案空間」的二級選單，一個專案是一份「組合場景自動化」（2026-10-23 使用者要求）。

專案是這台伺服器上組合場景的分組，管理方式和領域相同（管理後台 › 專案管理）：新增（代號用在網址，
建立後不能改）、改名稱與說明、刪除沒有組合場景的專案、調整順序。

專案歸屬跟著領域進 git（2026-12-16 使用者批准，handoff/tasks/20261216-projects-in-git.html）：
組合場景屬於哪個專案寫在組合場景所在領域資料夾的 ``projects.yaml``，連同那些專案的名稱、說明與
修改時間（updatedAt）；資料庫的 workflows.project_id 是它的索引，由 :mod:`rpa_server.packs` 載入
領域時重建，本機沒有的專案自動建立，updatedAt 較新的名稱與說明為準。

- **寫入**：新增、改代號、搬領域、刪除組合場景與換專案時改寫所在領域的檔案（WorkflowService 呼叫
  :meth:`ProjectService.relocate`）；專案改名稱或說明時更新 updated_at，改寫所有列了它的領域檔案；
  刪除專案時從所有領域檔案拿掉它。都在 PackStore.lock 裡，先讀磁碟上目前的檔案再改，保留這台
  還沒有的組合場景代號。要改的檔案格式不對時不覆蓋，回 409 ``projects_invalid``（請先修好或刪掉）；
  改名與刪除專案時略過格式不對的檔案（舊的名稱因為 updatedAt 較舊，不會蓋掉新的）。
- **只在資料庫**：專案清單、排列順序與還沒有組合場景的專案，和領域的順序一樣每台伺服器各自管理；
  刪除專案也不會刪掉其他伺服器上的同一個專案。從 git 拉來、這台還沒見過的專案排在最後。
"""

import logging
import threading
from collections.abc import Iterable, Sequence
from datetime import datetime
from typing import NamedTuple

from sqlalchemy import func, select
from sqlalchemy.orm import Session, sessionmaker

from rpa_core.pack import ProjectDefinition, ProjectsManifest, parse_timestamp
from rpa_server.config import COMPOSITES_PROJECT
from rpa_server.domain import DOMAIN_ID, ProjectRecord, now
from rpa_server.errors import conflict, invalid, not_found
from rpa_server.i18n import follow_locale, t
from rpa_server.models import Domain, Project
from rpa_server.models import Workflow as WorkflowRow
from rpa_server.packs import PackStore, project_definition

__all__ = ["Placement", "ProjectService"]

logger = logging.getLogger("rpa_server")


class Placement(NamedTuple):
    """一個組合場景放在哪裡：所在的領域、代號、屬於的專案（沒有是 None）。"""

    domain_id: str | None
    code: str
    project_id: str | None


def _stamp() -> datetime:
    """名稱或說明的修改時間：到秒（projects.yaml 只記到秒，比較時才不會因為毫秒而不一致）。"""
    return now().replace(microsecond=0)


def _touched(old: Placement | None, new: Placement | None) -> tuple[str | None, str | None]:
    """組合場景從 old 變成 new 時要改哪些領域的 projects.yaml：(拿掉它的領域, 加進它的領域)。"""
    if old == new:
        return None, None
    remove = old.domain_id if old is not None and old.project_id else None
    add = new.domain_id if new is not None and new.project_id else None
    return remove, add


class ProjectService:
    def __init__(self, sessions: sessionmaker[Session], packs: PackStore) -> None:
        self.sessions = sessions
        self.packs = packs
        self._lock = threading.Lock()

    @staticmethod
    def _project(session: Session, project_id: str) -> Project:
        project = session.get(Project, project_id)
        if project is None:
            raise not_found("project_not_found", t("error.project_not_found", id=project_id))
        return project

    @staticmethod
    def _record(session: Session, project: Project) -> ProjectRecord:
        count = session.scalar(
            select(func.count())
            .select_from(WorkflowRow)
            .where(WorkflowRow.project_id == project.id, WorkflowRow.missing.is_(False))
        )
        name, description = project.name, project.description
        if project.id == COMPOSITES_PROJECT:  # 升級時建立的：沒改過名稱與說明就跟著介面語言
            name = follow_locale(name, "project.composites_name") or name
            description = follow_locale(description, "project.composites_description")
        return ProjectRecord(
            id=project.id,
            name=name,
            description=description,
            position=project.position,
            composite_count=count or 0,
            created_at=project.created_at,
        )

    def check(self, session: Session, project_id: str) -> None:
        """組合場景要放進的專案存在嗎（新增、搬移組合場景時，在同一個交易裡檢查）。"""
        self._project(session, project_id)

    def list_projects(self) -> list[ProjectRecord]:
        """全部專案，依排列順序；就是專案空間的二級選單。"""
        with self.sessions() as session:
            projects = session.scalars(
                select(Project).order_by(Project.position, Project.created_at)
            )
            return [self._record(session, project) for project in projects]

    def get_project(self, project_id: str) -> ProjectRecord:
        with self.sessions() as session:
            return self._record(session, self._project(session, project_id))

    def create_project(
        self, project_id: str, name: str, description: str | None = None
    ) -> ProjectRecord:
        """新增專案，排在最後。代號的規則和領域相同（用在網址，建立後不能改）。

        還沒有組合場景的專案只在資料庫；放進第一個組合場景時才寫進那個領域的 projects.yaml。
        """
        project_id, name = project_id.strip(), name.strip()
        if not DOMAIN_ID.fullmatch(project_id):
            raise invalid("project_id_invalid", t("error.project_id_invalid", id=project_id))
        if not name:
            raise invalid("project_name_missing", t("error.project_name_missing"))
        with self._lock, self.sessions() as session:
            if session.get(Project, project_id) is not None:
                raise conflict("project_exists", t("error.project_exists", id=project_id))
            last = session.scalar(select(func.max(Project.position)))
            moment = _stamp()
            project = Project(
                id=project_id,
                name=name,
                description=(description or "").strip() or None,
                position=(last if last is not None else -1) + 1,
                created_at=moment,
                updated_at=moment,
            )
            session.add(project)
            session.commit()
            return self._record(session, project)

    def update_project(
        self, project_id: str, *, name: str | None = None, description: str | None = None
    ) -> ProjectRecord:
        """改名稱或說明；代號不能改（網址用它）。

        有改動時更新 updated_at，並改寫所有列了這個專案的領域 projects.yaml（推送後其他伺服器
        拉取時採用這份較新的名稱與說明）。
        """
        with self.packs.lock, self._lock, self.sessions() as session:
            project = self._project(session, project_id)
            changed = False
            if name is not None:
                if not name.strip():
                    raise invalid("project_name_missing", t("error.project_name_missing"))
                if project.name != name.strip():
                    project.name = name.strip()
                    changed = True
            if description is not None and project.description != (description.strip() or None):
                project.description = description.strip() or None
                changed = True
            if changed:
                project.updated_at = _stamp()
                self._rewrite(session, project)
            session.commit()
            return self._record(session, project)

    def delete_project(self, project_id: str) -> None:
        """只能刪除沒有組合場景（包含封存的）的專案；組合場景要先刪除或移到其他專案。

        也從各領域的 projects.yaml 拿掉它（包括這台沒有的組合場景的歸屬），否則下次載入時又會
        依檔案建立回來。
        """
        with self.packs.lock, self._lock, self.sessions() as session:
            project = self._project(session, project_id)
            used = session.scalar(
                select(func.count())
                .select_from(WorkflowRow)
                .where(WorkflowRow.project_id == project_id, WorkflowRow.missing.is_(False))
            )
            if used:
                raise conflict(
                    "project_not_empty", t("error.project_not_empty", id=project_id, count=used)
                )
            # 來源缺失的組合場景只剩執行紀錄引用，不再屬於任何專案
            for row in session.scalars(
                select(WorkflowRow).where(WorkflowRow.project_id == project_id)
            ):
                row.project_id = None
            session.flush()
            for domain_id, manifest in self._manifests(session):
                if any(item.id == project_id for item in manifest.projects):
                    kept = [item for item in manifest.projects if item.id != project_id]
                    self.packs.write_projects(domain_id, ProjectsManifest(projects=kept))
            session.delete(project)
            session.commit()

    def reorder_projects(self, ids: Sequence[str]) -> list[ProjectRecord]:
        """依 ``ids`` 重排全部專案（專案管理的上移、下移）；專案空間的選單照這個順序。

        ``ids`` 要剛好是現在的全部專案；有人在別處新增或刪除了專案時回 409，請重新整理再排。
        順序只在這台伺服器的資料庫。
        """
        with self._lock, self.sessions() as session:
            projects = {project.id: project for project in session.scalars(select(Project))}
            if len(ids) != len(set(ids)) or set(ids) != set(projects):
                raise conflict("project_order_changed", t("error.project_order_changed"))
            for position, project_id in enumerate(ids):
                projects[project_id].position = position
            session.commit()
        return self.list_projects()

    # ------------------------------------------------------------ projects.yaml

    def check_relocate(self, old: Placement | None, new: Placement | None) -> None:
        """搬動組合場景之前：要改的 projects.yaml 格式不對時回 409，什麼都還沒動。"""
        for domain_id in dict.fromkeys(_touched(old, new)):
            if domain_id is not None:
                self._manifest(domain_id)

    def relocate(self, session: Session, old: Placement | None, new: Placement | None) -> None:
        """組合場景從 old 變成 new（新增時 old 是 None，刪除時 new 是 None）：改寫 projects.yaml。

        從原本領域的檔案拿掉舊代號，再把新代號加進現在領域的檔案、所屬專案的那一項（沒有就用
        資料庫的名稱、說明與修改時間新增一項；資料庫的修改時間較新時順便更新）。呼叫的人持有
        PackStore.lock，並自己更新 workflows.project_id。
        """
        remove, add = _touched(old, new)
        if remove is None and add is None:
            return
        manifests = {
            domain_id: list(self._manifest(domain_id).projects)
            for domain_id in dict.fromkeys((remove, add))
            if domain_id is not None
        }
        if remove is not None and old is not None:
            manifests[remove] = _without(manifests[remove], old.code)
        if add is not None and new is not None and new.project_id is not None:
            project = self._project(session, new.project_id)
            manifests[add] = _with(_without(manifests[add], new.code), project, new.code)
        for domain_id, projects in manifests.items():
            self.packs.write_projects(domain_id, ProjectsManifest(projects=projects))

    def _manifest(self, domain_id: str) -> ProjectsManifest:
        manifest, issues = self.packs.projects(domain_id)
        if manifest is None:
            detail = "; ".join(issue.message for issue in issues)
            raise conflict(
                "projects_invalid", t("error.projects_invalid", domain=domain_id, detail=detail)
            )
        return manifest

    def _manifests(self, session: Session) -> Iterable[tuple[str, ProjectsManifest]]:
        """每個領域讀得到的 projects.yaml；格式不對的略過（記在日誌）。"""
        for domain_id in session.scalars(select(Domain.id).order_by(Domain.position)):
            manifest, issues = self.packs.projects(domain_id)
            if manifest is None:
                detail = "; ".join(issue.message for issue in issues)
                logger.warning("%s", t("projects.file_skipped", domain=domain_id, detail=detail))
                continue
            yield domain_id, manifest

    def _rewrite(self, session: Session, project: Project) -> None:
        """改了名稱或說明：每個列了這個專案的領域檔案換上新的名稱、說明與修改時間。"""
        for domain_id, manifest in self._manifests(session):
            if not any(item.id == project.id for item in manifest.projects):
                continue
            projects = [
                project_definition(project, item.composites) if item.id == project.id else item
                for item in manifest.projects
            ]
            self.packs.write_projects(domain_id, ProjectsManifest(projects=projects))


def _without(projects: list[ProjectDefinition], code: str) -> list[ProjectDefinition]:
    """每個專案都拿掉這個組合場景代號。"""
    return [
        item.model_copy(update={"composites": [c for c in item.composites if c != code]})
        if code in item.composites
        else item
        for item in projects
    ]


def _with(
    projects: list[ProjectDefinition], project: Project, code: str
) -> list[ProjectDefinition]:
    """把組合場景代號加進專案的那一項；沒有那一項就新增，資料庫的名稱與說明較新時一起換上。"""
    result: list[ProjectDefinition] = []
    found = False
    for item in projects:
        if item.id != project.id:
            result.append(item)
            continue
        found = True
        composites = [*item.composites, code]
        if project.updated_at > parse_timestamp(item.updated_at):
            result.append(project_definition(project, composites))
        else:
            result.append(item.model_copy(update={"composites": composites}))
    if not found:
        result.append(project_definition(project, [code]))
    return result

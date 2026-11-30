"""場景的文件夾 scene_folders；場景加上 folder_id（場景管理的文件夾，2026-11-30）

文件夾定義在領域資料夾的 folders.yaml，這兩個欄位是它的索引，伺服器啟動載入領域時重建；
升級時沒有任何文件夾，所有場景都在領域的根目錄，行為和以前相同。

Revision ID: 0023
Revises: 0022
Create Date: 2026-11-30
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

from rpa_server.db import UtcDateTime

revision: str = "0023"
down_revision: str | None = "0022"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "scene_folders",
        sa.Column("domain_id", sa.String(64), nullable=False),
        sa.Column("id", sa.String(64), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("created_at", UtcDateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["domain_id"], ["domains.id"], name="fk_scene_folders_domain_id_domains"
        ),
        sa.PrimaryKeyConstraint("domain_id", "id", name="pk_scene_folders"),
    )
    with op.batch_alter_table("scenes") as batch:
        batch.add_column(sa.Column("folder_id", sa.String(64), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("scenes") as batch:
        batch.drop_column("folder_id")
    op.drop_table("scene_folders")

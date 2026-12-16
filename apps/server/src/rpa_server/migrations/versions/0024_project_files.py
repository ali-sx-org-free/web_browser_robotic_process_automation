"""專案加上 updated_at（專案歸屬跟著領域進 git，2026-12-16）

組合場景屬於哪個專案改寫在領域資料夾的 projects.yaml，連同專案的名稱與說明；updated_at 是名稱或
說明最後修改的時間，好幾個領域的 projects.yaml 各存一份時，讀取的一方採用較新的那份。升級時等於
建立的時間。現有的歸屬由伺服器啟動時寫成 projects.yaml（資料目錄格式 4，rpa_server.packs）。

Revision ID: 0024
Revises: 0023
Create Date: 2026-12-16
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

from rpa_server.db import UtcDateTime

revision: str = "0024"
down_revision: str | None = "0023"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("projects") as batch:
        batch.add_column(sa.Column("updated_at", UtcDateTime(), nullable=True))
    op.execute(sa.text("UPDATE projects SET updated_at = created_at"))
    with op.batch_alter_table("projects") as batch:
        batch.alter_column("updated_at", existing_type=UtcDateTime(), nullable=False)


def downgrade() -> None:
    with op.batch_alter_table("projects") as batch:
        batch.drop_column("updated_at")

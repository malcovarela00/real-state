"""add user_id to item (payment associated user)

Revision ID: c4e8a91b2d0f
Revises: b7f6c52c1a2e
Create Date: 2026-04-20 12:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision = "c4e8a91b2d0f"
down_revision = "b7f6c52c1a2e"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("item", sa.Column("user_id", sa.UUID(), nullable=True))
    op.execute(
        """
        UPDATE item SET user_id = (
            SELECT owner_id FROM project WHERE project.id = item.project_id
        )
        WHERE project_id IS NOT NULL
        """
    )
    op.execute("DELETE FROM item WHERE user_id IS NULL")
    op.alter_column("item", "user_id", nullable=False)
    op.create_foreign_key(
        "item_user_id_fkey",
        "item",
        "user",
        ["user_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index(op.f("ix_item_user_id"), "item", ["user_id"], unique=False)


def downgrade():
    op.drop_index(op.f("ix_item_user_id"), table_name="item")
    op.drop_constraint("item_user_id_fkey", "item", type_="foreignkey")
    op.drop_column("item", "user_id")

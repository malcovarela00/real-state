"""Add project model and convert item to payment

Revision ID: b7f6c52c1a2e
Revises: fe56fa70289e
Create Date: 2026-04-20 10:00:00.000000

"""

from alembic import op
import sqlalchemy as sa
import sqlmodel.sql.sqltypes


# revision identifiers, used by Alembic.
revision = "b7f6c52c1a2e"
down_revision = "fe56fa70289e"
branch_labels = None
depends_on = None

project_status_enum = sa.Enum(
    "draft",
    "in_renovation",
    "ready_to_sell",
    "sold",
    "cancelled",
    name="projectstatus",
)
payment_category_enum = sa.Enum(
    "commission",
    "client_meeting",
    "travel",
    "renovation",
    "materials",
    "other",
    name="paymentcategory",
)


def upgrade():
    bind = op.get_bind()
    project_status_enum.create(bind, checkfirst=True)
    payment_category_enum.create(bind, checkfirst=True)

    op.create_table(
        "project",
        sa.Column("name", sqlmodel.sql.sqltypes.AutoString(length=255), nullable=False),
        sa.Column("address", sqlmodel.sql.sqltypes.AutoString(length=255), nullable=True),
        sa.Column("purchase_price", sa.Float(), nullable=False),
        sa.Column("expected_sale_price", sa.Float(), nullable=True),
        sa.Column("actual_sale_price", sa.Float(), nullable=True),
        sa.Column("status", project_status_enum, nullable=False),
        sa.Column("notes", sqlmodel.sql.sqltypes.AutoString(length=1000), nullable=True),
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("owner_id", sa.UUID(), nullable=False),
        sa.ForeignKeyConstraint(["owner_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_project_owner_id"), "project", ["owner_id"], unique=False)

    op.add_column(
        "item",
        sa.Column(
            "concept",
            sqlmodel.sql.sqltypes.AutoString(length=255),
            nullable=False,
            server_default="",
        ),
    )
    op.add_column(
        "item",
        sa.Column("amount", sa.Float(), nullable=False, server_default="0"),
    )
    op.add_column(
        "item",
        sa.Column(
            "category",
            payment_category_enum,
            nullable=False,
            server_default="other",
        ),
    )
    op.add_column(
        "item",
        sa.Column(
            "payment_date",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.add_column(
        "item",
        sa.Column("notes", sqlmodel.sql.sqltypes.AutoString(length=1000), nullable=True),
    )
    op.add_column("item", sa.Column("project_id", sa.UUID(), nullable=True))
    op.create_foreign_key(
        "item_project_id_fkey",
        "item",
        "project",
        ["project_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index(
        op.f("ix_item_project_id"),
        "item",
        ["project_id"],
        unique=False,
    )
    # Old items belonged to users; the model now treats items as project payments.
    op.execute("DELETE FROM item WHERE project_id IS NULL")
    op.alter_column("item", "project_id", nullable=False)

    op.drop_constraint("item_owner_id_fkey", "item", type_="foreignkey")
    op.drop_column("item", "owner_id")
    op.drop_column("item", "title")
    op.drop_column("item", "description")

    op.alter_column("item", "concept", server_default=None)
    op.alter_column("item", "amount", server_default=None)
    op.alter_column("item", "category", server_default=None)
    op.alter_column("item", "payment_date", server_default=None)


def downgrade():
    op.add_column(
        "item",
        sa.Column("description", sqlmodel.sql.sqltypes.AutoString(length=255), nullable=True),
    )
    op.add_column(
        "item",
        sa.Column(
            "title",
            sqlmodel.sql.sqltypes.AutoString(length=255),
            nullable=False,
            server_default="",
        ),
    )
    op.add_column("item", sa.Column("owner_id", sa.UUID(), nullable=True))
    op.create_foreign_key(
        "item_owner_id_fkey",
        "item",
        "user",
        ["owner_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.drop_index(op.f("ix_item_project_id"), table_name="item")
    op.drop_constraint("item_project_id_fkey", "item", type_="foreignkey")
    op.drop_column("item", "project_id")
    op.drop_column("item", "notes")
    op.drop_column("item", "payment_date")
    op.drop_column("item", "category")
    op.drop_column("item", "amount")
    op.drop_column("item", "concept")
    op.alter_column("item", "owner_id", nullable=False)
    op.alter_column("item", "title", server_default=None)

    op.drop_index(op.f("ix_project_owner_id"), table_name="project")
    op.drop_table("project")

    bind = op.get_bind()
    payment_category_enum.drop(bind, checkfirst=True)
    project_status_enum.drop(bind, checkfirst=True)
    # ### end Alembic commands ###

"""Make donor birth year optional.

Revision ID: 4d91c63f70a4
Revises: 2c801feaa7ed
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "4d91c63f70a4"
down_revision: Union[str, None] = "2c801feaa7ed"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("donors") as batch_op:
        batch_op.alter_column("birth_year", existing_type=sa.Integer(), nullable=True)


def downgrade() -> None:
    null_count = op.get_bind().scalar(sa.text("SELECT COUNT(*) FROM donors WHERE birth_year IS NULL"))
    if null_count:
        raise RuntimeError("Cannot require donor birth year while records without one exist")
    with op.batch_alter_table("donors") as batch_op:
        batch_op.alter_column("birth_year", existing_type=sa.Integer(), nullable=False)

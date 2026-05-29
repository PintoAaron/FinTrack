from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.sql import table, column
from sqlalchemy import String, Integer, DateTime, func


# revision identifiers, used by Alembic.
revision: str = 'a6299d12f0ca'
down_revision: Union[str, None] = '2da7eb0e4b19'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add the displayname columns
    op.add_column('assets', sa.Column('displayname', sa.String(), nullable=True))
    op.add_column('inventories', sa.Column('displayname', sa.String(), nullable=True))
    op.add_column('purchase_orders', sa.Column('displayname', sa.String(), nullable=True))
    op.add_column('purchase_requests', sa.Column('displayname', sa.String(), nullable=True))
    op.add_column('quotations', sa.Column('displayname', sa.String(), nullable=True))
    op.add_column('requisitions', sa.Column('displayname', sa.String(), nullable=True))
    op.add_column('returns', sa.Column('displayname', sa.String(), nullable=True))
    op.add_column('suppliers', sa.Column('displayname', sa.String(), nullable=True))

    # Create temporary table objects to use in the update statements
    assets = table('assets', column('id', Integer), column('created_at', DateTime), column('displayname', String))
    inventories = table('inventories', column('id', Integer), column('created_at', DateTime), column('displayname', String))
    purchase_orders = table('purchase_orders', column('id', Integer), column('created_at', DateTime), column('displayname', String))
    purchase_requests = table('purchase_requests', column('id', Integer), column('created_at', DateTime), column('displayname', String))
    quotations = table('quotations', column('id', Integer), column('created_at', DateTime), column('displayname', String))
    requisitions = table('requisitions', column('id', Integer), column('created_at', DateTime), column('displayname', String))
    returns = table('returns', column('id', Integer), column('created_at', DateTime), column('displayname', String))
    suppliers = table('suppliers', column('id', Integer), column('created_at', DateTime), column('displayname', String))

    # Update the displayname columns with the computed values
    op.execute(assets.update().values(displayname=func.concat('A', func.to_char(assets.c.created_at, 'YYMMDDHH24MI'))))
    op.execute(inventories.update().values(displayname=func.concat('I', func.to_char(inventories.c.created_at, 'YYMMDDHH24MI'))))
    op.execute(purchase_orders.update().values(displayname=func.concat('PO', func.to_char(purchase_orders.c.created_at, 'YYMMDDHH24MI'))))
    op.execute(purchase_requests.update().values(displayname=func.concat('PR', func.to_char(purchase_requests.c.created_at, 'YYMMDDHH24MI'))))
    op.execute(quotations.update().values(displayname=func.concat('Q', func.to_char(quotations.c.created_at, 'YYMMDDHH24MI'))))
    op.execute(requisitions.update().values(displayname=func.concat('R', func.to_char(requisitions.c.created_at, 'YYMMDDHH24MI'))))
    op.execute(returns.update().values(displayname=func.concat('T', func.to_char(returns.c.created_at, 'YYMMDDHH24MI'))))
    op.execute(suppliers.update().values(displayname=func.concat('S', func.to_char(suppliers.c.created_at, 'YYMMDDHH24MI'))))


def downgrade() -> None:
    # Drop the displayname columns
    op.drop_column('suppliers', 'displayname')
    op.drop_column('returns', 'displayname')
    op.drop_column('requisitions', 'displayname')
    op.drop_column('quotations', 'displayname')
    op.drop_column('purchase_requests', 'displayname')
    op.drop_column('purchase_orders', 'displayname')
    op.drop_column('inventories', 'displayname')
    op.drop_column('assets', 'displayname')
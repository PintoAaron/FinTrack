from datetime import datetime, date

from pydantic import BaseModel

class TransactionCategoryOut(BaseModel):
    id: int
    name: str


class CashBookIn(BaseModel):
    transaction_date: date
    transaction_type: str
    amount: float
    transaction_category_id: int
    payment_method: str
    description: str | None = None


class CashBookOut(BaseModel):
    transaction_date: date
    transaction_type: str
    amount: float
    payment_method: str
    transaction_category: TransactionCategoryOut
    description: str | None = None
    created_at: datetime
from datetime import datetime

from pydantic import BaseModel


class DeptBase(BaseModel):
    dept_name: str


class DeptOut(BaseModel):
    id: int
    dept_name: str
    user_count: int = 0
    created_at: datetime

    def to_dict(self):
        return {
            "id": self.id,
            "dept_name": self.dept_name,
            "user_count": self.user_count,
            "created_at": self.created_at.isoformat()
            if isinstance(self.created_at, datetime)
            else self.created_at,
        }

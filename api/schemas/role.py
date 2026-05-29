from datetime import datetime
from typing import List

from pydantic import BaseModel, Field

from schemas.role_permissions import PermissionBase


class RoleBase(BaseModel):
    role_name: str
    system_settings: bool = Field(default=False)
    global_settings: bool = Field(default=False)
    manage_accounts: bool = Field(default=False)
    backup_information: bool = Field(default=False)
    approvals: bool = Field(default=False)
    release: bool = Field(default=False)
    role_permissions: List[PermissionBase]


class UpdatRole(BaseModel):
    system_settings: bool = Field(default=False)
    global_settings: bool = Field(default=False)
    manage_accounts: bool = Field(default=False)
    backup_information: bool = Field(default=False)
    approvals: bool = Field(default=False)
    release: bool = Field(default=False)
    role_permissions: List[PermissionBase]


class RoleOut(BaseModel):
    id: int
    role_name: str
    user_count: int = 0
    system_settings: bool
    global_settings: bool
    manage_accounts: bool
    backup_information: bool
    approvals: bool
    release: bool
    created_at: datetime

    def to_dict(self):
        return {
            "id": self.id,
            "role_name": self.role_name,
            "user_count": self.user_count,
            "system_settings": self.system_settings,
            "global_settings": self.global_settings,
            "manage_accounts": self.manage_accounts,
            "backup_information": self.backup_information,
            "approvals": self.approvals,
            "release": self.release,
            "created_at": self.created_at.isoformat()
            if isinstance(self.created_at, datetime)
            else self.created_at,
        }


class SingleRoleOut(BaseModel):
    id: int
    role_name: str
    user_count: int = 0
    system_settings: bool
    global_settings: bool
    manage_accounts: bool
    backup_information: bool
    approvals: bool
    release: bool
    created_at: datetime
    permissions: List[PermissionBase]

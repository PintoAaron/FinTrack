from datetime import datetime

from pydantic import BaseModel, Field


class ClientIn(BaseModel):
    company_name: str
    company_email: str
    company_number: str | None = None
    company_website: str | None = None
    contact_person_name: str
    contact_person_number: str
    geographic_scope: str = Field(default="Local", description="Geographic Scope")
    bank_name: str
    bank_account_name: str
    bank_account_number: str


class ClientOut(BaseModel):
    id: int
    displayname: str | None = None
    company_name: str
    company_email: str
    company_number: str | None = None
    company_website: str | None = None
    contact_person_name: str
    contact_person_number: str
    geographic_scope: str
    bank_name: str
    bank_account_name: str
    bank_account_number: str
    created_at: datetime

    def to_dict(self):
        return {
            "id": self.id,
            "company_name": self.company_name,
            "company_email": self.company_email,
            "company_number": self.company_number,
            "company_website": self.company_website,
            "contact_person_name": self.contact_person_name,
            "contact_person_number": self.contact_person_number,
            "geographic_scope": self.geographic_scope,
            "bank_name": self.bank_name,
            "bank_account_name": self.bank_account_name,
            "bank_account_number": self.bank_account_number,
            "created_at": self.created_at.isoformat()
            if isinstance(self.created_at, datetime)
            else self.created_at,
        }


class SimpleClientOut(BaseModel):
    id: int
    displayname: str | None = None
    company_name: str
    company_number: str | None = None
    bank_name: str
    bank_account_name: str
    bank_account_number: str

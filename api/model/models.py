import enum
from datetime import datetime
from typing import List

from fastapi import HTTPException, status
from sqlalchemy import (Boolean, Column, Float, ForeignKey, Integer,
                        PrimaryKeyConstraint, String, Text)
from sqlalchemy.dialects.postgresql import ENUM
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, relationship
from sqlalchemy.sql.expression import text
from sqlalchemy.sql.sqltypes import TIMESTAMP, Date

from database.connection import Base
from schemas.accounting import (AccountReceivableIn, AccountReceivableItemIn,
                                AccountSettingsIn, UpdateAccountPayable,
                                UpdateAccountReceivable)
from schemas.asset import CreateAsset
from schemas.asset_category import AssetCatBase
from schemas.client import ClientIn
from schemas.department import DeptBase
from schemas.inventory_category import InventoryCatIn
from schemas.purchase_order import PurchaseOrderIn, PurchaseOrderItemIn
from schemas.purchase_request import (CreatePurchaseRequest,
                                      PurchaseRequestItemIn)
from schemas.quotation import CreateQuotation, QuotationIn, QuotationItem
from schemas.requisition import (ConsumptionSheetItemIn, CreateRequest,
                                 UpdateConsumptionSheetItem)
from schemas.requisition_item import RequisitionItemIn
from schemas.return_items import ReturnItemIn
from schemas.returns import CreateReturn
from schemas.role import RoleBase, UpdatRole
from schemas.role_permissions import PermissionBase
from schemas.storage import StorageIn
from schemas.supplier import SupplierIn
from utils.log import Log
from utils.session import DBSession

logger = Log(__name__)


class Fields(enum.Enum):
    asset = "asset"
    inventory = "inventory"
    supplier = "supplier"
    requisition = "requisition"
    purchasing = "purchasing"
    invoicing = "invoicing"


class Role(Base):
    __tablename__ = "roles"
    id = Column(Integer, primary_key=True, nullable=False)
    role_name = Column(String, nullable=False)
    system_settings = Column(Boolean, default=False)
    global_settings = Column(Boolean, default=False)
    manage_accounts = Column(Boolean, default=False)
    backup_information = Column(Boolean, default=False)
    approvals = Column(Boolean, default=False)
    release = Column(Boolean, default=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)

    user = relationship("User", back_populates="role_play")
    permissions = relationship("RolePermissions", back_populates="role")

    @classmethod
    def validate_role_id(cls, role_id: int, db: Session):
        role = db.query(cls).filter_by(id=role_id).first()
        if not role:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Role - Role does not exist",
            )
        return True

    @classmethod
    def validate_role_name(cls, role_name: str, db: Session):
        role = (
            db.query(cls).filter_by(role_name=role_name.lower(), is_active=True).first()
        )
        if role:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Error - Role with name {role_name.lower()} already exists",
            )
        return True

    @classmethod
    def create_role(cls, role: RoleBase, db: Session):
        data = role.dict()
        del data["role_permissions"]
        data["role_name"] = data["role_name"].lower()
        new_role = cls(**data)
        db.add(new_role)
        db.commit()
        db.refresh(new_role)
        return new_role

    @classmethod
    def check_existing_role_name(cls, role_id: int, role_name: str, db: Session):
        existing_role = (
            db.query(cls).filter_by(role_name=role_name.lower(), is_active=True).first()
        )
        if existing_role and existing_role.id != role_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Error - Role with name {role_name.lower()} already exists",
            )
        return True

    @classmethod
    def update_role(cls, role: UpdatRole, role_id: int, db: Session):
        data = role.dict()
        del data["role_permissions"]
        data["role_name"] = data["role_name"].lower()
        db.query(cls).filter(cls.id == role_id, cls.is_active == True).update(
            data, synchronize_session=False
        )
        db.commit()
        return db.query(cls).filter(cls.id == role_id).first()


class RolePermissions(Base):
    __tablename__ = "role_permissions"
    role_id = Column(
        Integer, ForeignKey("roles.id", ondelete="CASCADE"), nullable=False
    )
    field = Column(ENUM(Fields, name="field"), nullable=False)
    read = Column(Boolean, default=True)
    write = Column(Boolean, default=False)
    update = Column(Boolean, default=False)
    delete = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)

    role = relationship("Role", back_populates="permissions")

    __table_args__ = (PrimaryKeyConstraint("role_id", "field"),)

    @classmethod
    def get_role_permissions(cls, role_id: int, db: Session):
        return db.query(cls).filter(cls.role_id == role_id).all()

    @classmethod
    def validate_fields(cls, permissions: List[PermissionBase]):
        for permission in permissions:
            if permission.field not in Fields.__members__:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - Invalid Permission Field",
                )
        return True

    @classmethod
    def create_default_permission(
        cls, role_id: int, specified_models: List[str], db: Session
    ):
        unspecified_models = [
            item for item in Fields.__members__ if item not in specified_models
        ]
        for model in unspecified_models:
            new_perm = cls(field=model, role_id=role_id)
            db.add(new_perm)
            db.commit()
        return True

    @classmethod
    def create_permission(
        cls, permissions: List[PermissionBase], role_id: int, db: Session
    ):
        specified_models = [permission.field for permission in permissions]

        for permission in permissions:
            new_perm = cls(**permission.model_dump(), role_id=role_id)
            db.add(new_perm)
            db.commit()
        cls.create_default_permission(role_id, specified_models, db)
        return True

    @classmethod
    def update_permission(
        cls, permissions: List[PermissionBase], role_id: int, db: Session
    ):
        for permission in permissions:
            if permission.field not in Fields.__members__:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error Invalid  Permission Field",
                )
            db.query(cls).filter(
                cls.role_id == role_id, cls.field == permission.field
            ).update(permission.model_dump(), synchronize_session=False)
            db.commit()
        return True


class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, nullable=False)
    dept_name = Column(String, nullable=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)

    dept_user = relationship("User", back_populates="dept")

    def save(self):
        with DBSession() as db:
            db.add(self)
            db.commit()
            db.refresh(self)
            return self

    @classmethod
    def validate_id(cls, department_id: int):
        with DBSession() as db:
            department = (
                db.query(cls).filter_by(id=department_id, is_active=True).first()
            )
            if not department:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Department - Department does not exist",
                )
            return True

    @classmethod
    def validate_department_name(cls, department_data: DeptBase):
        with DBSession() as db:
            if not department_data.dept_name.strip():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - Department name cannot be empty",
                )

            department = (
                db.query(cls)
                .filter_by(dept_name=department_data.dept_name.lower(), is_active=True)
                .first()
            )
            if department:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Error - Department with name {department_data.dept_name.lower()} already exists",
                )
            return True

    @classmethod
    def check_existing_department_name(cls, department_id: int, department_name: str):
        with DBSession() as db:
            existing_department = (
                db.query(cls)
                .filter_by(dept_name=department_name.lower(), is_active=True)
                .first()
            )
            if existing_department and existing_department.id != department_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Error - Department with name {department_name.lower()} already exists",
                )
            return True

    @classmethod
    def create_department(cls, department_data: DeptBase):
        new_department = cls(dept_name=department_data.dept_name.lower())
        new_department.save()
        return new_department

    @classmethod
    def get_all_departments(cls):
        with DBSession() as db:
            return db.query(cls).all()

    @classmethod
    def get_department_by_id(cls, department_id: int):
        with DBSession() as db:
            department = db.query(cls).filter(cls.id == department_id).first()
            return department

    @classmethod
    def update_department(cls, department_id: int, department_data: DeptBase):
        with DBSession() as db:
            department = (
                db.query(cls)
                .filter(cls.id == department_id, cls.is_active == True)
                .first()
            )
            old_department_name = department.dept_name
            department.dept_name = department_data.dept_name.lower()
            db.commit()
            db.refresh(department)
            return department, old_department_name

    @classmethod
    def delete_department(cls, department_id: int):
        with DBSession() as db:
            department = db.query(cls).filter(cls.id == department_id).first()
            department.is_active = False
            db.commit()
            db.refresh(department)
            return department


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, nullable=False)
    user_name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    password = Column(String, nullable=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    department_id = Column(
        Integer, ForeignKey("departments.id", ondelete="RESTRICT"), nullable=False
    )
    role_id = Column(
        Integer, ForeignKey("roles.id", ondelete="SET NULL"), nullable=True
    )
    status = Column(
        ENUM("Active", "Inactive", name="status"), nullable=False, default="Active"
    )
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)

    role_play = relationship("Role", back_populates="user")
    dept = relationship("Department", back_populates="dept_user")
    requisition = relationship("Requisition", back_populates="user")
    purchase_requests = relationship("PurchaseRequest", back_populates="user")

    @classmethod
    def validate_user_id(cls, user_id: int, db: Session):
        user = db.query(cls).filter_by(id=user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown User - User does not exist",
            )
        return True

    @classmethod
    def fetch_user_by_email(cls, db: Session, email: str):
        return db.query(cls).filter(cls.email == email).first()

    @classmethod
    def check_if_user_exists_in_department(cls, department_id: int):
        with DBSession() as db:
            if (
                db.query(cls)
                .filter(cls.department_id == department_id, cls.is_active == True)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Error - Department has users",
                )
            return True


class Asset_Category(Base):
    __tablename__ = "asset_categories"
    id = Column(Integer, primary_key=True, nullable=False)
    asset_category_name = Column(String, nullable=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)

    assets = relationship("Asset", back_populates="asset_category")

    def save(self):
        with DBSession() as db:
            db.add(self)
            db.commit()
            db.refresh(self)
            return self

    @classmethod
    def validate_id(cls, category_id: int):
        with DBSession() as db:
            category = db.query(cls).filter_by(id=category_id, is_active=True).first()
            if not category:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Category - Category does not exist",
                )
            return True

    @classmethod
    def validate_category(cls, category_data: AssetCatBase):
        with DBSession() as db:
            if not category_data.asset_category_name.strip():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - Asset Category name cannot be empty",
                )

            category = (
                db.query(cls)
                .filter_by(
                    asset_category_name=category_data.asset_category_name.capitalize()
                )
                .first()
            )
            if not category:
                return False
            return True

    @classmethod
    def check_existing_asset_category_name(cls, category_id: int, category_name: str):
        with DBSession() as db:
            existing_category = (
                db.query(cls)
                .filter_by(
                    asset_category_name=category_name.capitalize(), is_active=True
                )
                .first()
            )
            if existing_category and existing_category.id != category_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Error - Category with name {category_name.capitalize()} already exists",
                )
            return True

    @classmethod
    def create_category(cls, category_data: AssetCatBase):
        new_category = cls(
            asset_category_name=category_data.asset_category_name.capitalize()
        )
        new_category.save()
        return new_category

    @classmethod
    def get_all_categories(cls):
        with DBSession() as db:
            return db.query(cls).all()

    @classmethod
    def get_category_by_id(cls, category_id: int):
        with DBSession() as db:
            category = db.query(cls).filter(cls.id == category_id).first()
            return category

    @classmethod
    def get_category_by_name(cls, category_name: str):
        with DBSession() as db:
            category = (
                db.query(cls)
                .filter_by(asset_category_name=category_name.capitalize())
                .first()
            )
            if category.is_active:
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail=f"Error - Category with name {category_name.capitalize()} already exists",
                )
            category.is_active = True
            db.commit()
            db.refresh(category)
            return category

    @classmethod
    def update_category(cls, category_id: int, category_data: AssetCatBase):
        with DBSession() as db:
            category = (
                db.query(cls)
                .filter(cls.id == category_id, cls.is_active == True)
                .first()
            )
            old_category_name = category.asset_category_name
            category.asset_category_name = (
                category_data.asset_category_name.capitalize()
            )
            db.commit()
            db.refresh(category)
            return category, old_category_name

    @classmethod
    def delete_category(cls, category_id: int):
        with DBSession() as db:
            category = (
                db.query(cls)
                .filter(cls.id == category_id, cls.is_active == True)
                .first()
            )
            category.is_active = False
            db.commit()
            db.refresh(category)
            return category


class Asset(Base):
    __tablename__ = "assets"
    id = Column(Integer, primary_key=True, nullable=False)
    asset_name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    purchase_date = Column(Date, nullable=False)
    asset_cat_id = Column(
        Integer, ForeignKey("asset_categories.id", ondelete="RESTRICT"), nullable=False
    )
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    manufacturer = Column(String, nullable=True)
    brand = Column(String, nullable=True)
    asset_id = Column(String, nullable=True)
    asset_user = Column(String, nullable=True)
    supplier_id = Column(
        Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True
    )
    cost_price = Column(Float, nullable=False)
    cost_currency = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    displayname = Column(String, nullable=True)

    asset_category = relationship("Asset_Category", back_populates="assets")
    images = relationship("Asset_Image", back_populates="asset")
    supplier = relationship("Supplier", back_populates="asset")
    purchases = relationship("PurchaseRequestItem", back_populates="asset")

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"A{created_at.strftime('%y%m%d%H%M')}"

    def save(self):
        with DBSession() as db:
            db.add(self)
            db.commit()
            db.refresh(self)
            return self

    @classmethod
    def validate_id_db(cls, id: int, db: Session):
        if not db.query(cls).filter_by(id=id, is_active=True).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Asset - Asset does not exist",
            )
        return True

    @classmethod
    def validate_id(cls, id: int):
        with DBSession() as db:
            if not db.query(cls).filter_by(id=id, is_active=True).first():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Asset - Asset does not exist",
                )
            return True

    @classmethod
    def validate_asset_id(cls, asset_id: str):
        with DBSession() as db:
            if db.query(cls).filter_by(asset_id=asset_id, is_active=True).first():
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail=f"Error - Asset with asset_id {asset_id} already exists",
                )
            return True

    @classmethod
    def validate_asset_name(cls, asset_name: str):
        with DBSession() as db:
            if not asset_name.strip():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - Asset name cannot be empty",
                )

            asset = (
                db.query(cls)
                .filter_by(asset_name=asset_name.capitalize(), is_active=True)
                .first()
            )
            if asset:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Asset with name {asset_name} already exists",
                )
            return True

    @classmethod
    def validate_cost_price(cls, cost_price: float):
        if cost_price <= 0:
            raise HTTPException(
                status_code=status.HTTP_406_NOT_ACCEPTABLE,
                detail="Invalid Cost Price - Cost Price must be greater than 0",
            )
        return True

    @classmethod
    def validate_asset(cls, asset_data: CreateAsset):
        cls.validate_asset_id(asset_data.asset_id)
        cls.validate_asset_name(asset_data.asset_name)
        cls.validate_cost_price(asset_data.cost_price)
        return True

    @classmethod
    def create_asset(cls, asset_data: CreateAsset):
        displayname = cls.generate_displayname(datetime.now())
        new_asset = cls(**asset_data.dict(), displayname=displayname)
        new_asset.save()
        return new_asset

    @classmethod
    def check_if_asset_category_in_use(cls, category_id: int):
        with DBSession() as db:
            if (
                db.query(cls)
                .filter(cls.asset_cat_id == category_id, cls.is_active == True)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Delete Failed - Asset Category already in use",
                )
            return True

    @classmethod
    def check_if_supplier_in_use(cls, supplier_id: int):
        with DBSession() as db:
            if (
                db.query(cls)
                .filter(cls.supplier_id == supplier_id, cls.is_active == True)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Delete Failed - Supplier already in use",
                )
            return True


class Inventory_Category(Base):
    __tablename__ = "inventory_categories"
    id = Column(Integer, primary_key=True, nullable=False)
    inventory_category_name = Column(String, nullable=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)

    inventory = relationship("Inventory", back_populates="inventory_category")

    def save(self):
        with DBSession() as db:
            db.add(self)
            db.commit()
            db.refresh(self)
            return self

    @classmethod
    def validate_id(cls, category_id: int):
        with DBSession() as db:
            category = db.query(cls).filter_by(id=category_id, is_active=True).first()
            if not category:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Category - Category does not exist",
                )
            return True

    @classmethod
    def validate_category(cls, category_data: InventoryCatIn):
        with DBSession() as db:
            if not category_data.inventory_category_name.strip():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - Inventory Category name cannot be empty",
                )

            category = (
                db.query(cls)
                .filter_by(
                    inventory_category_name=category_data.inventory_category_name.capitalize()
                )
                .first()
            )
            if not category:
                return False
            return True

    @classmethod
    def check_existing_inventory_category_name(
        cls, category_id: int, category_name: str
    ):
        with DBSession() as db:
            existing_category = (
                db.query(cls)
                .filter_by(
                    inventory_category_name=category_name.capitalize(), is_active=True
                )
                .first()
            )
            if existing_category and existing_category.id != category_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Error - Category with name {category_name.capitalize()} already exists",
                )
            return True

    @classmethod
    def create_category(cls, category_data: InventoryCatIn):
        new_category = cls(
            inventory_category_name=category_data.inventory_category_name.capitalize()
        )
        new_category.save()
        return new_category

    @classmethod
    def get_all_categories(cls):
        with DBSession() as db:
            return db.query(cls).all()

    @classmethod
    def get_category_by_id(cls, category_id: int):
        with DBSession() as db:
            category = db.query(cls).filter(cls.id == category_id).first()
            return category

    @classmethod
    def get_category_by_name(cls, category_name: str):
        with DBSession() as db:
            category = (
                db.query(cls)
                .filter_by(inventory_category_name=category_name.capitalize())
                .first()
            )
            if category.is_active:
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail=f"Error - Category with name {category_name} already exists",
                )
            category.is_active = True
            db.commit()
            db.refresh(category)
            return category

    @classmethod
    def update_category(cls, category_id: int, category_data: InventoryCatIn):
        with DBSession() as db:
            category = (
                db.query(cls)
                .filter(cls.id == category_id, cls.is_active == True)
                .first()
            )
            old_category_name = category.inventory_category_name
            category.inventory_category_name = (
                category_data.inventory_category_name.capitalize()
            )
            db.commit()
            db.refresh(category)
            return category, old_category_name

    @classmethod
    def delete_category(cls, category_id: int):
        with DBSession() as db:
            category = (
                db.query(cls)
                .filter(cls.id == category_id, cls.is_active == True)
                .first()
            )
            category.is_active = False
            db.commit()
            db.refresh(category)
            return category


class Storage(Base):
    __tablename__ = "storage"
    id = Column(Integer, primary_key=True, nullable=False)
    name = Column(String, nullable=False)
    storage_type = Column(
        ENUM("Warehouse", "Site", name="storage_type"),
        nullable=False,
        default="Warehouse",
    )
    location = Column(String, nullable=False)
    town = Column(String, nullable=True)
    date_created = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)

    inventory = relationship("Inventory", back_populates="location")
    requisition = relationship("Requisition", back_populates="destination")

    def save(self):
        with DBSession() as db:
            db.add(self)
            db.commit()
            db.refresh(self)
            return self

    @classmethod
    def validate_id(cls, storage_id: int, db: Session):
        storage = db.query(cls).filter_by(id=storage_id).first()
        if not storage:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Storage Site - Storage Site does not exist",
            )
        return True

    @classmethod
    def validate_storage_id(cls, storage_id: int):
        with DBSession() as db:
            if not db.query(cls).filter_by(id=storage_id, is_active=True).first():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Storage Site - Storage Site does not exist",
                )
            return True

    @classmethod
    def validate_storage_name(cls, storage_data: StorageIn):
        with DBSession() as db:
            if not storage_data.name.strip():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - Storage name cannot be empty",
                )

            storage = (
                db.query(cls)
                .filter_by(name=storage_data.name.capitalize(), is_active=True)
                .first()
            )
            if storage:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Error - Storage with name {storage_data.name} already exists",
                )
            return True

    @classmethod
    def create_storage(cls, storage_data: StorageIn):
        new_storage = cls(**storage_data.dict())
        new_storage.save()
        return new_storage

    @classmethod
    def get_all_storages(cls):
        with DBSession() as db:
            return db.query(cls).all()

    @classmethod
    def get_storage_by_id(cls, storage_id: int):
        with DBSession() as db:
            storage = db.query(cls).filter(cls.id == storage_id).first()
            return storage

    @classmethod
    def update_storage(cls, storage_id: int, storage_data: StorageIn):
        with DBSession() as db:
            storage = (
                db.query(cls)
                .filter(cls.id == storage_id, cls.is_active == True)
                .first()
            )
            storage.name = storage_data.name.capitalize()
            storage.storage_type = storage_data.storage_type
            storage.location = storage_data.location
            storage.town = storage_data.town
            db.commit()
            db.refresh(storage)
            return storage

    @classmethod
    def delete_storage(cls, storage_id: int):
        with DBSession() as db:
            storage = (
                db.query(cls)
                .filter(cls.id == storage_id, cls.is_active == True)
                .first()
            )
            storage.is_active = False
            db.commit()
            return storage


class Inventory(Base):
    __tablename__ = "inventories"
    id = Column(Integer, primary_key=True, nullable=False)
    inventory_name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    quantity = Column(Integer, default=0)
    unit = Column(String, nullable=False)
    part_number = Column(String, nullable=True)
    dimensions = Column(String, nullable=True)
    dimensions_unit = Column(String, nullable=True, default="cm")
    inventory_cat_id = Column(
        Integer,
        ForeignKey("inventory_categories.id", ondelete="RESTRICT"),
        nullable=False,
    )
    weight = Column(Float, nullable=False, default=0.0)
    weight_unit = Column(String, nullable=True, default="kg")
    brand = Column(String, nullable=True)
    supplier_id = Column(
        Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True
    )
    cost_price = Column(Float, nullable=False, default=0.0)
    cost_currency = Column(String, nullable=True, default="GHC")
    max_level = Column(Integer, nullable=False)
    min_level = Column(Integer, nullable=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    location_id = Column(
        Integer, ForeignKey("storage.id", ondelete="RESTRICT"), nullable=False
    )
    is_active = Column(Boolean, default=True)
    displayname = Column(String, nullable=True)

    images = relationship("Inventory_Image", back_populates="inventory")
    inventory_category = relationship("Inventory_Category", back_populates="inventory")
    supplier = relationship("Supplier", back_populates="inventory")
    location = relationship("Storage", back_populates="inventory")
    purchases = relationship("PurchaseRequestItem", back_populates="inventory")
    quotations = relationship(
        "PurchaseRequestQuotationItem", back_populates="inventory"
    )
    purchase_orders = relationship("PurchaseOrderItem", back_populates="inventory")

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"I{created_at.strftime('%y%m%d%H%M')}"

    @classmethod
    def validate_id(cls, inventory_id: int):
        with DBSession() as db:
            if not db.query(cls).filter_by(id=inventory_id, is_active=True).first():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Inventory - Inventory does not exist",
                )
            return True

    @classmethod
    def validate_inventory_id(cls, inventory_id: int, db: Session):
        inventory = db.query(cls).filter_by(id=inventory_id).first()
        if not inventory:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Inventory - Inventory does not exist",
            )
        return True

    @classmethod
    def validate_inventory_quantity(
        cls, inventory_id: int, requested_quantity: int, db: Session
    ):
        inventory = (
            db.query(cls).filter(cls.id == inventory_id, cls.is_active == True).first()
        )
        if requested_quantity > inventory.quantity:
            return False
        return True

    @classmethod
    def get_inventory_items(cls, db: Session):
        return db.query(cls).all()

    @classmethod
    def get_inventory_by_id(cls, inventory_id: int, db: Session):
        inventory = db.query(cls).filter(cls.id == inventory_id).first()
        return inventory

    @classmethod
    def check_if_inventory_exists_in_category(cls, category_id: int):
        with DBSession() as db:
            if (
                db.query(cls)
                .filter(cls.inventory_cat_id == category_id, cls.is_active == True)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Delete failed - Inventory Category already in use",
                )
            return True

    @classmethod
    def check_if_storage_in_use(cls, storage_id: int):
        with DBSession() as db:
            if (
                db.query(cls)
                .filter(cls.location_id == storage_id, cls.is_active == True)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Delete failed - Storage location already in use",
                )
            return True

    @classmethod
    def check_if_supplier_in_use(cls, supplier_id: int):
        with DBSession() as db:
            if (
                db.query(cls)
                .filter(cls.supplier_id == supplier_id, cls.is_active == True)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Delete failed - Supplier already in use",
                )
            return True


class Inventory_Image(Base):
    __tablename__ = "inventory_images"
    id = Column(Integer, primary_key=True, nullable=False)
    inventory_id = Column(
        Integer, ForeignKey("inventories.id", ondelete="CASCADE"), nullable=False
    )
    image_url = Column(String, nullable=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)

    inventory = relationship("Inventory", back_populates="images")

    @classmethod
    def validate_id(cls, image_id: int):
        with DBSession() as db:
            if not db.query(cls).filter_by(id=image_id, is_active=True).first():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Image - Image does not exist",
                )
            return True

    @classmethod
    def get_images(cls, inventory_id: int, db: Session):
        images = (
            db.query(cls)
            .filter(cls.inventory_id == inventory_id, cls.is_active == True)
            .all()
        )
        if images:
            images = [image.image_url for image in images]
        return images

    @classmethod
    def add_images(cls, inventory_id: int, image_data: List[str]):
        with DBSession() as db:
            for image_url in image_data:
                new_image = cls(inventory_id=inventory_id, image_url=image_url)
                db.add(new_image)
            db.commit()
            return True

    @classmethod
    def update_images(cls, inventory_id: int, image_ids: List[int]):
        with DBSession() as db:
            removed_urls = []
            images = db.query(cls).filter(cls.inventory_id == inventory_id).all()
            for image in images:
                if image.id not in image_ids:
                    removed_urls.append(image.image_url)
                    db.delete(image)
            db.commit()
            return removed_urls

    @classmethod
    def delete_images(cls, inventory_id: int, db: Session):
        db.query(cls).filter(cls.inventory_id == inventory_id).delete()
        return True


class Requisition(Base):
    __tablename__ = "requisitions"
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    description = Column(String, nullable=True)
    destination_id = Column(
        Integer, ForeignKey("storage.id", ondelete="RESTRICT"), nullable=False
    )
    status = Column(String, nullable=False, default="New")
    comment = Column(Text, nullable=True)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)
    displayname = Column(String, nullable=True)
    has_returns = Column(Boolean, default=False)

    user = relationship("User", back_populates="requisition")
    items = relationship("RequisitionItem", back_populates="requisition")
    destination = relationship("Storage", back_populates="requisition")
    consumption_sheet = relationship("ConsumptionSheet", back_populates="requisition")

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"R{created_at.strftime('%y%m%d%H%M')}"

    @classmethod
    def validate_id(cls, id: int, db: Session):
        requisition = db.query(cls).filter_by(id=id).first()
        if not requisition:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Requisition - Requisition does not exist",
            )
        return True

    @classmethod
    def check_if_storage_in_use(cls, storage_id: int):
        with DBSession() as db:
            if (
                db.query(cls)
                .filter(cls.destination_id == storage_id, cls.is_active == True)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Error - Storage location already in use",
                )
            return True

    @classmethod
    def validate_requisition(cls, request: CreateRequest, db: Session):
        User.validate_user_id(request.user_id, db)
        Storage.validate_id(storage_id=request.destination_id, db=db)
        if not request.items:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Error - No requested items",
            )
        return True

    @classmethod
    def create_requisition(cls, request: CreateRequest, db: Session):
        data = request.dict()
        del data["items"]
        displayname = cls.generate_displayname(datetime.now())
        request = cls(**data, displayname=displayname)
        db.add(request)
        db.commit()
        db.refresh(request)
        return request

    @classmethod
    def get_requests(cls, db: Session):
        return db.query(cls).filter(cls.is_active == True).all()

    @classmethod
    def get_request_by_id(cls, request_id: int, db: Session):
        request = (
            db.query(cls).filter(cls.id == request_id, cls.is_active == True).first()
        )
        if not request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Requisition - Requisition does not exist",
            )
        return request

    @classmethod
    def update_has_returns(cls, requisition_id: int, value: bool, db: Session):
        requisition = db.query(cls).filter_by(id=requisition_id).first()
        requisition.has_returns = value
        return True

    @classmethod
    def check_consumption_data_for_return_items(cls, requisition_id: int, db: Session):
        try:
            consumption_sheets = (
                db.query(ConsumptionSheet)
                .filter(ConsumptionSheet.requisition_id == requisition_id)
                .all()
            )

            requisition_items = (
                db.query(RequisitionItem)
                .filter(RequisitionItem.requisition_id == requisition_id)
                .all()
            )

            return_items = []
            for request_item in requisition_items:
                used_quantity = 0
                for sheet in consumption_sheets:
                    items = (
                        db.query(ConsumptionSheetItem)
                        .filter(ConsumptionSheetItem.consumption_sheet_id == sheet.id)
                        .all()
                    )
                    for item in items:
                        if item.inventory_id == request_item.inventory_id:
                            used_quantity += item.quantity_used
                if request_item.quantity > used_quantity:
                    return_items.append(
                        {
                            "inventory_id": request_item.inventory_id,
                            "asset_id": request_item.asset_id,
                            "quantity": request_item.quantity - used_quantity,
                        }
                    )
            return return_items
        except Exception as e:
            return False


class ConsumptionSheet(Base):
    __tablename__ = "consumption_sheet"
    id = Column(Integer, primary_key=True, nullable=False)
    requisition_id = Column(
        Integer, ForeignKey("requisitions.id", ondelete="CASCADE"), nullable=False
    )
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )

    requisition = relationship("Requisition", back_populates="consumption_sheet")
    items = relationship("ConsumptionSheetItem", back_populates="consumption_sheet")

    @classmethod
    def check_if_requisition_has_consumption_sheet(
        cls, requisition_id: int, db: Session
    ):
        if not (db.query(cls).filter(cls.requisition_id == requisition_id).first()):
            raise HTTPException(
                status_code=status.HTTP_406_NOT_ACCEPTABLE,
                detail="Error - Consumption sheet has to be filled",
            )
        return True

    @classmethod
    def validate_id(cls, consumption_id: int, db: Session):
        consumption = db.query(cls).filter_by(id=consumption_id).first()
        if not consumption:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Consumption Sheet - Consumption Sheet does not exist",
            )
        return True

    @classmethod
    def create_consumption_sheet(cls, requisition_id: int, db: Session):
        consumption = cls(requisition_id=requisition_id)
        db.add(consumption)
        db.flush()
        db.refresh(consumption)
        return consumption

    @classmethod
    def delete_consumption(cls, consumption_id: int, db: Session):
        ConsumptionSheetItem.delete_consumption_sheet_item(consumption_id, db)
        consumption = db.query(cls).filter_by(id=consumption_id).first()
        db.delete(consumption)
        return True


class ConsumptionSheetItem(Base):
    __tablename__ = "consumption_sheet_item"
    id = Column(Integer, primary_key=True, nullable=False)
    consumption_sheet_id = Column(
        Integer, ForeignKey("consumption_sheet.id", ondelete="CASCADE"), nullable=False
    )
    inventory_id = Column(
        Integer, ForeignKey("inventories.id", ondelete="CASCADE"), nullable=False
    )
    quantity = Column(Integer, nullable=False)
    quantity_used = Column(Integer, nullable=False)

    consumption_sheet = relationship("ConsumptionSheet", back_populates="items")
    inventory = relationship("Inventory")

    @classmethod
    def validate_quantity(cls, quantity_used: int):
        if quantity_used < 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Invalid Quantity Used - Quantity Used must be greater than or equal to 0",
            )
        return True

    @classmethod
    def validate_consumption_sheet_items(cls, items: List[ConsumptionSheetItemIn]):
        for item in items:
            cls.validate_quantity(item.quantity_used)
        return True

    @classmethod
    def create_consumption_sheet_item(
        cls, items: List[ConsumptionSheetItemIn], consumption_sheet_id: int, db: Session
    ):
        for item in items:
            data = item.dict()
            data["consumption_sheet_id"] = consumption_sheet_id
            db.add(cls(**data))
        return True

    @classmethod
    def update_consumption_sheet_item(
        cls,
        items: List[UpdateConsumptionSheetItem],
        consumption_sheet_id: int,
        db: Session,
    ):
        for item in items:
            consumption_item = (
                db.query(cls)
                .filter(
                    cls.id == item.id, cls.consumption_sheet_id == consumption_sheet_id
                )
                .first()
            )
            consumption_item.quantity_used = item.quantity_used
            consumption_item.quantity = item.quantity
            consumption_item.inventory_id = item.inventory_id
        return True

    @classmethod
    def delete_consumption_sheet_item(cls, consumption_sheet_id: int, db: Session):
        consumption_sheet_items = (
            db.query(cls).filter_by(consumption_sheet_id=consumption_sheet_id).all()
        )
        for item in consumption_sheet_items:
            db.delete(item)
        return True


class RequisitionItem(Base):
    __tablename__ = "requisition_item"
    id = Column(Integer, primary_key=True, nullable=False)
    requisition_id = Column(
        Integer, ForeignKey("requisitions.id", ondelete="RESTRICT"), nullable=False
    )
    inventory_id = Column(
        Integer, ForeignKey("inventories.id", ondelete="RESTRICT"), nullable=False
    )
    quantity = Column(Integer, nullable=False)
    asset_id = Column(Integer, ForeignKey("assets.id", ondelete="RESTRICT"))
    technical_specification = Column(String, nullable=True, default="N/A")
    is_active = Column(Boolean, default=True)

    requisition = relationship("Requisition", back_populates="items")
    inventory = relationship("Inventory")
    asset = relationship("Asset")

    @classmethod
    def validate_quantity(cls, quantity: int):
        if quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Invalid Requested Quantity - Quantity must be greater than 0",
            )
        return True

    @classmethod
    def validate_requisition_item(cls, items: List[RequisitionItemIn], db: Session):
        purchase_request_items = []
        for item in items:
            Inventory.validate_inventory_id(item.inventory_id, db)
            cls.validate_quantity(item.quantity)
            Asset.validate_id_db(item.asset_id, db)
            in_stock = Inventory.validate_inventory_quantity(
                item.inventory_id, item.quantity, db
            )
            if not in_stock:
                purchase_request_items.append(
                    PurchaseRequestItemIn(
                        inventory_id=item.inventory_id,
                        quantity=item.quantity,
                        asset_id=item.asset_id,
                        technical_specification=item.technical_specification,
                    ).dict()
                )
        return purchase_request_items

    @classmethod
    def create_requisition_item(
        cls, items: List[RequisitionItemIn], requisition_id: int, db: Session
    ):
        for item in items:
            data = item.dict()
            data["requisition_id"] = requisition_id
            db.add(cls(**data))
        return True

    @classmethod
    def check_if_asset_in_use(cls, asset_id: int, db: Session):
        if db.query(cls).filter(cls.asset_id == asset_id).first():
            raise HTTPException(
                status_code=status.HTTP_406_NOT_ACCEPTABLE,
                detail="Error - Asset already in use",
            )
        return True

    @classmethod
    def check_if_inventory_in_use(cls, inventory_id: int, db: Session):
        if db.query(cls).filter(cls.inventory_id == inventory_id).first():
            raise HTTPException(
                status_code=status.HTTP_406_NOT_ACCEPTABLE,
                detail="Error - Inventory already in use",
            )
        return True


class PurchaseRequest(Base):
    __tablename__ = "purchase_requests"
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    status = Column(String, nullable=False, default="New")
    description = Column(String, nullable=True)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)
    displayname = Column(String, nullable=True)

    user = relationship("User", back_populates="purchase_requests")
    items = relationship("PurchaseRequestItem", back_populates="purchase")
    quotations = relationship("PurchaseRequestQuotation", back_populates="purchase")
    purchase_orders = relationship("PurchaseOrder", back_populates="purchase_request")

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"PR{created_at.strftime('%y%m%d%H%M')}"

    def save(self):
        with DBSession() as db:
            db.add(self)
            db.commit()
            db.refresh(self)
            return self

    @classmethod
    def validate_id(cls, purchase_id: int):
        with DBSession() as db:
            if not db.query(cls).filter_by(id=purchase_id, is_active=True).first():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Purchase Request - Purchase Request does not exist",
                )
            return True

    @classmethod
    def create_purchase_request(cls, purchase: CreatePurchaseRequest, db: Session):
        data = purchase.dict()
        displayname = cls.generate_displayname(datetime.now())
        del data["items"]
        purchase = cls(**data, displayname=displayname)
        db.add(purchase)
        db.commit()
        db.refresh(purchase)
        return purchase

    @classmethod
    def get_all_purchase_request(cls):
        with DBSession() as db:
            return db.query(cls).filter(cls.is_active == True).all()

    @classmethod
    def get_purchase_request_by_id(cls, purchase_id: int, db: Session):
        purchase = (
            db.query(cls).filter(cls.id == purchase_id, cls.is_active == True).first()
        )
        if not purchase:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Purchase Request - Purchase Request does not exist",
            )
        return purchase

    @classmethod
    def get_purchase_request(cls, purchase_id: int):
        with DBSession() as db:
            return (
                db.query(cls)
                .filter(cls.id == purchase_id, cls.is_active == True)
                .first()
            )

    @classmethod
    def delete_purchase_request(cls, purchase_id: int):
        with DBSession() as db:
            purchase_request = db.query(cls).filter(cls.id == purchase_id).first()
            if purchase_request.status != "New":
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Purchase Request cannot be deleted - request has been processed",
                )
            purchase_request.is_active = False
            db.commit()
            return True


class PurchaseRequestItem(Base):
    __tablename__ = "purchase_request_item"
    id = Column(Integer, primary_key=True, nullable=False)
    purchase_request_id = Column(
        Integer, ForeignKey("purchase_requests.id", ondelete="RESTRICT"), nullable=False
    )
    inventory_id = Column(
        Integer, ForeignKey("inventories.id", ondelete="RESTRICT"), nullable=False
    )
    asset_id = Column(
        Integer, ForeignKey("assets.id", ondelete="RESTRICT"), nullable=False
    )
    quantity = Column(Integer, nullable=False)
    technical_specification = Column(String, nullable=True, default="N/A")
    activity = Column(String, nullable=True, default="N/A")
    quotation_sent = Column(Boolean, default=False)

    inventory = relationship("Inventory", back_populates="purchases")
    asset = relationship("Asset", back_populates="purchases")
    purchase = relationship("PurchaseRequest", back_populates="items")

    @classmethod
    def validate_quantity(cls, quantity: int):
        if quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Invalid Quantity - Quantity must be greater than 0",
            )
        return True

    @classmethod
    def validate_purchase_request_item(
        cls, items: List[PurchaseRequestItemIn], db: Session
    ):
        for item in items:
            Inventory.validate_inventory_id(item.inventory_id, db)
            Asset.validate_id_db(item.asset_id, db)
            cls.validate_quantity(item.quantity)
        return True

    @classmethod
    def create_purchase_request_item(
        cls, items: List[PurchaseRequestItemIn], purchase_request_id: int, db: Session
    ):
        for item in items:
            data = item.dict()
            data["purchase_request_id"] = purchase_request_id
            db.add(cls(**data))
        return True

    @classmethod
    def get_purchase_request_items_by_purchase_id(cls, purchase_id: int):
        with DBSession() as db:
            return db.query(cls).filter(cls.purchase_request_id == purchase_id).all()

    @classmethod
    def check_if_asset_in_use(cls, asset_id: int, db: Session):
        if db.query(cls).filter(cls.asset_id == asset_id).first():
            raise HTTPException(
                status_code=status.HTTP_406_NOT_ACCEPTABLE,
                detail="Error - Asset already in use",
            )
        return True

    @classmethod
    def check_if_inventory_in_use(cls, inventory_id: int, db: Session):
        if db.query(cls).filter(cls.inventory_id == inventory_id).first():
            raise HTTPException(
                status_code=status.HTTP_406_NOT_ACCEPTABLE,
                detail="Error - Inventory already in use",
            )
        return True


class Asset_Image(Base):
    __tablename__ = "asset_images"
    id = Column(Integer, primary_key=True, nullable=False)
    asset_id = Column(
        Integer, ForeignKey("assets.id", ondelete="CASCADE"), nullable=False
    )
    image_url = Column(String, nullable=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)

    asset = relationship("Asset", back_populates="images")

    @classmethod
    def validate_id(cls, image_id: int):
        with DBSession() as db:
            if not db.query(cls).filter_by(id=image_id, is_active=True).first():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Image - Image does not exist",
                )
            return True

    @classmethod
    def get_images(cls, asset_id: int, db: Session):
        images = (
            db.query(cls).filter(cls.asset_id == asset_id, cls.is_active == True).all()
        )
        if images:
            images = [image.image_url for image in images]
        return images

    @classmethod
    def add_images(cls, asset_id: int, image_data: List[str]):
        with DBSession() as db:
            for image_url in image_data:
                new_image = cls(asset_id=asset_id, image_url=image_url)
                db.add(new_image)
            db.commit()
            return True

    @classmethod
    def update_images(cls, asset_id: int, image_ids: List[int]):
        with DBSession() as db:
            removed_urls = []
            images = db.query(cls).filter(cls.asset_id == asset_id).all()
            for image in images:
                if image.id not in image_ids:
                    removed_urls.append(image.image_url)
                    db.delete(image)
            db.commit()
            return removed_urls

    @classmethod
    def delete_images(cls, asset_id: int, db: Session):
        db.query(cls).filter(cls.asset_id == asset_id).delete()
        return True


class GeographicScope(enum.Enum):
    Local = "Local"
    International = "International"


class PaymentType(enum.Enum):
    Payment_on_Credit = "Payment_on_Credit"
    Pay_As_You_Go = "Pay_As_You_Go"


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, nullable=False)
    company_name = Column(String, nullable=False)
    company_email = Column(String, nullable=False)
    company_number = Column(String, nullable=True)
    company_website = Column(String, nullable=True)
    contact_person_name = Column(String, nullable=False)
    contact_person_number = Column(String, nullable=False)
    geographic_scope = Column(
        ENUM(GeographicScope, name="geographic_scope"), default="Local"
    )
    bank_name = Column(String, nullable=False)
    bank_account_number = Column(String, nullable=False)
    bank_account_name = Column(String, nullable=False)
    payment_type = Column(
        ENUM(PaymentType, name="payment_type"), default="Payment_on_Credit"
    )
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)
    displayname = Column(String, nullable=True)

    asset = relationship("Asset", back_populates="supplier")
    inventory = relationship("Inventory", back_populates="supplier")
    quotations = relationship("PurchaseRequestQuotation", back_populates="supplier")
    purchase_orders = relationship("PurchaseOrder", back_populates="supplier")
    account_payables = relationship("AccountPayable", back_populates="supplier")

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"S{created_at.strftime('%y%m%d%H%M')}"

    def save(self):
        with DBSession() as db:
            db.add(self)
            db.commit()
            db.refresh(self)
            return self

    @classmethod
    def validate_id(cls, supplier_id: int):
        with DBSession() as db:
            supplier = db.query(cls).filter_by(id=supplier_id, is_active=True).first()
            if not supplier:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Supplier - Supplier does not exist",
                )
            return True

    @classmethod
    def validate_company_name(cls, supplier_name: str):
        with DBSession() as db:
            if not supplier_name.strip():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - Supplier name cannot be empty",
                )

            supplier = (
                db.query(cls)
                .filter_by(company_name=supplier_name.capitalize(), is_active=True)
                .first()
            )
            if supplier:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Supplier with name {supplier_name} already exists",
                )
            return True

    @classmethod
    def validate_company_email(cls, supplier_email: str):
        with DBSession() as db:
            supplier = (
                db.query(cls)
                .filter_by(company_email=supplier_email, is_active=True)
                .first()
            )
            if supplier:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Supplier with email {supplier_email} already exists",
                )
            return True

    @classmethod
    def validate_payment_type(cls, payment: str):
        payment_type_values = [payment_type.value for payment_type in PaymentType]
        if payment not in payment_type_values:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Payment Type"
            )
        return True

    @classmethod
    def validate_supplier(self, supplier_data: SupplierIn):
        self.validate_company_name(supplier_data.company_name)
        self.validate_company_email(supplier_data.company_email)
        self.validate_payment_type(supplier_data.payment_type)
        return True

    @classmethod
    def unarchive_supplier(cls, supplier_email: str):
        with DBSession() as db:
            supplier = db.query(cls).filter_by(company_email=supplier_email).first()
            if supplier:
                supplier.is_active = True
                db.commit()
                db.refresh(supplier)
                return supplier
            return False

    @classmethod
    def create_supplier(cls, supplier_data: SupplierIn):
        new_supplier = cls.unarchive_supplier(supplier_data.company_email)
        if not new_supplier:
            displayname = cls.generate_displayname(datetime.now())
            new_supplier = cls(**supplier_data.dict(), displayname=displayname)
            new_supplier.company_name = supplier_data.company_name.capitalize()
            new_supplier.contact_person_name = (
                supplier_data.contact_person_name.capitalize()
            )
            new_supplier.bank_account_name = (
                supplier_data.bank_account_name.capitalize()
            )
            new_supplier.save()
        return new_supplier

    @classmethod
    def get_all_suppliers(cls):
        with DBSession() as db:
            return db.query(cls).filter(cls.is_active == True).all()

    @classmethod
    def get_supplier_by_id(cls, supplier_id: int):
        with DBSession() as db:
            supplier = (
                db.query(cls)
                .filter(cls.id == supplier_id, cls.is_active == True)
                .first()
            )
            return supplier

    @classmethod
    def update_supplier(cls, supplier_id: int, supplier_data: SupplierIn):
        with DBSession() as db:
            db.query(cls).filter(cls.id == supplier_id, cls.is_active == True).update(
                supplier_data.dict(), synchronize_session=False
            )
            db.commit()
            return db.query(cls).filter(cls.id == supplier_id).first()

    @classmethod
    def delete_supplier(cls, supplier_id: int):
        with DBSession() as db:
            supplier = (
                db.query(cls)
                .filter(cls.id == supplier_id, cls.is_active == True)
                .first()
            )
            supplier.is_active = False
            db.commit()
            db.refresh(supplier)
            return supplier


class Return(Base):
    __tablename__ = "returns"

    id = Column(Integer, primary_key=True, nullable=False)
    source_id = Column(
        Integer, ForeignKey("storage.id", ondelete="RESTRICT"), nullable=False
    )
    destination_id = Column(
        Integer, ForeignKey("storage.id", ondelete="RESTRICT"), nullable=False
    )
    description = Column(Text, nullable=True)
    status = Column(String, nullable=False, default="New")
    comment = Column(Text, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="RESTRICT"))
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)
    displayname = Column(String, nullable=True)

    user = relationship("User")
    source = relationship("Storage", foreign_keys=[source_id])
    destination = relationship("Storage", foreign_keys=[destination_id])
    items = relationship("ReturnItem", back_populates="returns")

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"T{created_at.strftime('%y%m%d%H%M')}"

    @classmethod
    def validate_id(cls, return_id: int, db: Session):
        return_ = (
            db.query(cls).filter(cls.id == return_id, cls.is_active == True).first()
        )
        if not return_:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Return - Return does not exist",
            )
        return True

    @classmethod
    def get_return_by_id(cls, return_id: int, db: Session):
        cls.validate_id(return_id, db)
        return_object = (
            db.query(cls).filter(cls.id == return_id, cls.is_active == True).first()
        )
        return return_object

    @classmethod
    def validate_return(cls, return_data: CreateReturn, db: Session):
        Storage.validate_id(storage_id=return_data.source_id, db=db)
        Storage.validate_id(storage_id=return_data.destination_id, db=db)
        if not return_data.items:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Error - No items specified for return",
            )
        return True

    @classmethod
    def create_return(cls, return_data: CreateReturn, db: Session):
        displayname = cls.generate_displayname(datetime.now())
        data = return_data.dict()
        del data["items"]
        new_return = cls(**data, displayname=displayname)
        db.add(new_return)
        db.commit()
        db.refresh(new_return)
        return new_return


class ReturnItem(Base):
    __tablename__ = "return_items"

    id = Column(Integer, primary_key=True, nullable=False)
    return_id = Column(
        Integer, ForeignKey("returns.id", ondelete="CASCADE"), nullable=False
    )
    inventory_id = Column(
        Integer, ForeignKey("inventories.id", ondelete="RESTRICT"), nullable=False
    )
    quantity = Column(Integer, nullable=False)
    asset_id = Column(Integer, ForeignKey("assets.id", ondelete="RESTRICT"))
    technical_specification = Column(String, nullable=True, default="N/A")
    is_active = Column(Boolean, default=True)

    returns = relationship("Return", back_populates="items")
    inventory = relationship("Inventory")
    asset = relationship("Asset")

    @classmethod
    def validate_quantity(cls, quantity: int):
        if quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invalid Quantity",
            )
        return True

    @classmethod
    def validate_return_item(cls, items: List[ReturnItemIn], db: Session):
        for item in items:
            Inventory.validate_inventory_id(item.inventory_id, db)
            cls.validate_quantity(item.quantity)
            Asset.validate_id_db(item.asset_id, db)
        return True

    @classmethod
    def create_return_item(cls, items: List[ReturnItemIn], return_id: int, db: Session):
        for item in items:
            data = item.dict()
            data["return_id"] = return_id
            db.add(cls(**data))
        return True

    @classmethod
    def get_return_items_by_return_id(cls, return_id: int, db: Session):
        return db.query(cls).filter(cls.return_id == return_id).all()


class PurchaseRequestQuotation(Base):
    __tablename__ = "quotations"

    id = Column(Integer, primary_key=True, nullable=False)
    purchase_request_id = Column(
        Integer, ForeignKey("purchase_requests.id", ondelete="RESTRICT"), nullable=False
    )
    supplier_id = Column(
        Integer, ForeignKey("suppliers.id", ondelete="RESTRICT"), nullable=False
    )
    tax = Column(Float, nullable=True, default=0.0)
    total_amount = Column(Float, nullable=True, default=0.0)
    shipping_method = Column(String, nullable=True, default="N/A")
    shipping_terms = Column(Text, nullable=True, default="N/A")
    delivery_date = Column(Date, nullable=True)
    comments = Column(Text, nullable=True)
    status = Column(String, nullable=False, default="pending")
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    displayname = Column(String, nullable=True)

    items = relationship("PurchaseRequestQuotationItem", back_populates="quotation")
    purchase = relationship("PurchaseRequest", back_populates="quotations")
    supplier = relationship("Supplier", back_populates="quotations")

    @classmethod
    def validate_total_amount(cls, total_amount: float):
        if total_amount < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Amount - Amount must be greater than 0",
            )
        return True

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"Q{created_at.strftime('%y%m%d%H%M')}"

    @classmethod
    def validate_quotation(cls, quotation: CreateQuotation):
        PurchaseRequest.validate_id(quotation.purchase_request_id)
        return True

    @classmethod
    def get_quotations(cls):
        with DBSession() as db:
            return db.query(cls).all()

    @classmethod
    def validate_quotation_id(cls, quotation_id: int):
        with DBSession() as db:
            if not db.query(cls).filter_by(id=quotation_id).first():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Quotation - Quotation does not exist",
                )
            return True

    @classmethod
    def get_quotation_by_id(cls, quotation_id: int):
        with DBSession() as db:
            quotation = db.query(cls).filter(cls.id == quotation_id).first()
            return quotation

    @classmethod
    def create_quoatation(cls, quotation: QuotationIn, db: Session):
        displayname = cls.generate_displayname(datetime.now())
        data = quotation.dict()
        del data["items"]
        quotation = cls(**data, displayname=displayname)
        db.add(quotation)
        db.flush()
        db.refresh(quotation)
        return quotation


class PurchaseRequestQuotationItem(Base):
    __tablename__ = "quotation_items"

    id = Column(Integer, primary_key=True, nullable=False)
    quotation_id = Column(
        Integer, ForeignKey("quotations.id", ondelete="CASCADE"), nullable=False
    )
    inventory_id = Column(
        Integer, ForeignKey("inventories.id", ondelete="CASCADE"), nullable=False
    )
    quantity = Column(Integer, nullable=False)
    rate = Column(Float, nullable=True, default=0.0)
    amount = Column(Float, nullable=True, default=0.0)

    quotation = relationship("PurchaseRequestQuotation", back_populates="items")
    inventory = relationship("Inventory", back_populates="quotations")

    @classmethod
    def validate_quantity(cls, quantity: int):
        if quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invalid Quantity",
            )
        return True

    @classmethod
    def validate_rate(cls, rate: float):
        if rate < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invalid Rate",
            )
        return True

    @classmethod
    def validate_amount(cls, amount: float):
        if amount < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invalid Amount",
            )
        return True

    @classmethod
    def validate_quotation_item(cls, items: List[QuotationItem]):
        for item in items:
            Inventory.validate_id(item.inventory_id)
            cls.validate_quantity(item.quantity)
            return True

    @classmethod
    def create_quotation_item(
        cls, items: List[QuotationItem], quotation_id: int, db: Session
    ):
        try:
            data = []
            for item in items:
                data.append(cls(quotation_id=quotation_id, **item.dict()))
            db.add_all(data)
            return True
        except SQLAlchemyError as e:
            logger.error(e)
            return False


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    id = Column(Integer, primary_key=True, nullable=False)
    quotation_id = Column(
        Integer, ForeignKey("quotations.id", ondelete="RESTRICT"), nullable=False
    )
    purchase_request_id = Column(
        Integer, ForeignKey("purchase_requests.id", ondelete="RESTRICT"), nullable=False
    )
    supplier_id = Column(
        Integer, ForeignKey("suppliers.id", ondelete="RESTRICT"), nullable=False
    )
    tax = Column(Float, nullable=True, default=0.0)
    total_amount = Column(Float, nullable=True, default=0.0)
    shipping_method = Column(String, nullable=True, default="N/A")
    shipping_terms = Column(Text, nullable=True, default="N/A")
    delivery_date = Column(Date, nullable=True)
    comments = Column(Text, nullable=True)
    status = Column(String, nullable=False, default="pending")
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    displayname = Column(String, nullable=True)

    items = relationship("PurchaseOrderItem", back_populates="purchase_order")
    purchase_request = relationship("PurchaseRequest", back_populates="purchase_orders")
    supplier = relationship("Supplier", back_populates="purchase_orders")
    quotation = relationship("PurchaseRequestQuotation")

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"PO{created_at.strftime('%y%m%d%H%M')}"

    @classmethod
    def validate_total_amount(cls, total_amount: float):
        if total_amount < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Amount - Amount cannot be less than 0",
            )
        return True

    @classmethod
    def validate_tax(cls, tax: float):
        if tax < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Tax - Tax cannot be less than 0",
            )
        return True

    @classmethod
    def validate_purchase_order(cls, purchase_order: PurchaseOrderIn):
        cls.validate_tax(purchase_order.tax)
        cls.validate_total_amount(purchase_order.total_amount)
        return True

    @classmethod
    def validate_purchase_id(cls, quotation: CreateQuotation):
        PurchaseRequest.validate_id(quotation.purchase_request_id)
        return True

    @classmethod
    def get_purchase_orders(cls):
        with DBSession() as db:
            return db.query(cls).all()

    @classmethod
    def validate_purchase_order_id(cls, purchase_order_id: int, db: Session):
        if not db.query(cls).filter_by(id=purchase_order_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Purchase Order - Purchase Order does not exist",
            )
        return True

    @classmethod
    def get_purchase_order_by_id(cls, purchase_order_id: int):
        with DBSession() as db:
            quotation = db.query(cls).filter(cls.id == purchase_order_id).first()
            return quotation

    @classmethod
    def create_purchase_order(cls, purchase_order: PurchaseOrderIn, db: Session):
        displayname = cls.generate_displayname(datetime.now())
        data = purchase_order.dict()
        del data["items"]
        purchase_order = cls(**data, displayname=displayname)
        db.add(purchase_order)
        db.flush()
        db.refresh(purchase_order)
        return purchase_order


class PurchaseOrderItem(Base):
    __tablename__ = "purchase_order_items"

    id = Column(Integer, primary_key=True, nullable=False)
    purchase_order_id = Column(
        Integer, ForeignKey("purchase_orders.id", ondelete="CASCADE"), nullable=False
    )
    inventory_id = Column(
        Integer, ForeignKey("inventories.id", ondelete="CASCADE"), nullable=False
    )
    quantity = Column(Integer, nullable=False)
    quantity_received = Column(Integer, nullable=False, default=0)
    rate = Column(Float, nullable=True, default=0.0)
    amount = Column(Float, nullable=True, default=0.0)
    status = Column(String, nullable=False, default="pending")

    purchase_order = relationship("PurchaseOrder", back_populates="items")
    inventory = relationship("Inventory", back_populates="purchase_orders")

    @classmethod
    def validate_quantity(cls, quantity: int):
        if quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invalid Quantity",
            )
        return True

    @classmethod
    def validate_rate(cls, rate: float):
        if rate < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invalid Rate",
            )
        return True

    @classmethod
    def validate_amount(cls, amount: float):
        if amount < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invalid Amount",
            )
        return True

    @classmethod
    def validate_purchase_order_item(cls, items: List[PurchaseOrderItemIn]):
        for item in items:
            Inventory.validate_id(item.inventory_id)
            cls.validate_quantity(item.quantity)
            cls.validate_rate(item.rate)
            cls.validate_amount(item.amount)
            return True

    @classmethod
    def get_purchase_order_item(cls, purchase_order_item_id, db: Session):
        order_item = db.query(cls).filter(cls.id == purchase_order_item_id).first()
        if not order_item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Purchase Order Item - Purchase Order Item does not exist",
            )
        return order_item

    @classmethod
    def create_purchase_order_item(
        cls, items: List[PurchaseOrderItemIn], purchase_order_id: int, db: Session
    ):
        try:
            data = []
            for item in items:
                data.append(cls(purchase_order_id=purchase_order_id, **item.dict()))
            db.add_all(data)
            return True
        except SQLAlchemyError as e:
            logger.error(e)
            return False


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, nullable=False)
    company_name = Column(String, nullable=False)
    company_email = Column(String, nullable=False)
    company_number = Column(String, nullable=True)
    company_website = Column(String, nullable=True)
    contact_person_name = Column(String, nullable=False)
    contact_person_number = Column(String, nullable=False)
    geographic_scope = Column(
        ENUM(GeographicScope, name="geographic_scope"), default="Local"
    )
    bank_name = Column(String, nullable=False)
    bank_account_number = Column(String, nullable=False)
    bank_account_name = Column(String, nullable=False)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    is_active = Column(Boolean, default=True)
    displayname = Column(String, nullable=True)

    account_receivables = relationship("AccountReceivable", back_populates="client")

    @staticmethod
    def generate_displayname(created_at: datetime) -> str:
        return f"S{created_at.strftime('%y%m%d%H%M')}"

    @classmethod
    def validate_id(cls, client_id: int, db: Session):
        if not db.query(cls).filter_by(id=client_id, is_active=True).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Client - Client does not exist",
            )
        return True

    @classmethod
    def validate_company_name(cls, client_name: str, db: Session):
        if not client_name.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Client name cannot be empty",
            )

        client = (
            db.query(cls)
            .filter_by(company_name=client_name.capitalize(), is_active=True)
            .first()
        )
        if client:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Client with name {client_name} already exists",
            )
        return True

    @classmethod
    def validate_company_email(cls, client_email: str, db: Session):
        client = (
            db.query(cls).filter_by(company_email=client_email, is_active=True).first()
        )
        if client:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Client with email {client_email} already exists",
            )
        return True

    @classmethod
    def validate_client(self, client_data: ClientIn, db: Session):
        self.validate_company_name(client_data.company_name, db)
        self.validate_company_email(client_data.company_email, db)
        return True

    @classmethod
    def unarchive_client(cls, client_email: str, db: Session):
        client = db.query(cls).filter_by(company_email=client_email).first()
        if client:
            client.is_active = True
            db.commit()
            db.refresh(client)
            return client
        return False

    @classmethod
    def create_client(cls, client_data: ClientIn, db: Session):
        new_client = cls.unarchive_client(client_data.company_email, db)
        if not new_client:
            displayname = cls.generate_displayname(datetime.now())
            new_client = cls(**client_data.dict(), displayname=displayname)
            new_client.company_name = client_data.company_name.capitalize()
            new_client.contact_person_name = (
                client_data.contact_person_name.capitalize()
            )
            new_client.bank_account_name = client_data.bank_account_name.capitalize()
            db.add(new_client)
            db.commit()
            db.refresh(new_client)
        return new_client

    @classmethod
    def get_all_clients(cls):
        with DBSession() as db:
            return db.query(cls).filter(cls.is_active == True).all()

    @classmethod
    def get_client_by_id(cls, client_id: int, db: Session):
        return db.query(cls).filter(cls.id == client_id, cls.is_active == True).first()

    @classmethod
    def update_client(cls, client_id: int, client_data: ClientIn, db: Session):
        db.query(cls).filter(cls.id == client_id, cls.is_active == True).update(
            client_data.dict(), synchronize_session=False
        )
        db.commit()
        return db.query(cls).filter(cls.id == client_id).first()

    @classmethod
    def delete_client(cls, client_id: int, db: Session):
        client = (
            db.query(cls).filter(cls.id == client_id, cls.is_active == True).first()
        )
        client.is_active = False
        db.commit()
        db.refresh(client)
        return client


class AccountReceivable(Base):
    __tablename__ = "account_receivable"

    id = Column(Integer, primary_key=True, nullable=False)
    client_id = Column(
        Integer, ForeignKey("clients.id", ondelete="RESTRICT"), nullable=False
    )
    summary = Column(Text, nullable=True)
    tax = Column(Float, nullable=True, default=0.0)
    total_amount = Column(Float, nullable=True, default=0.0)
    status = Column(String, nullable=False, default="Not Paid")
    amount_paid = Column(Float, nullable=True, default=0.0)
    is_active = Column(Boolean, default=True)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    displayname = Column(String, nullable=True)

    client = relationship("Client", back_populates="account_receivables")
    items = relationship("AccountReceivableItem", back_populates="account_receivable")

    @staticmethod
    def generate_displayname(created_at: datetime, db: Session) -> str:
        prefix = db.query(AccountSettings).first().receivable_invoice_prefix
        return f"{prefix}{created_at.strftime('%y%m%d%H%M')}"

    @classmethod
    def validate_id(cls, account_receivable_id: int, db: Session):
        if (
            not db.query(cls)
            .filter_by(id=account_receivable_id, is_active=True)
            .first()
        ):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Account Receivable - Invoice does not exist",
            )
        return True

    @classmethod
    def create_account_receivable(
        cls, account_receivable_data: AccountReceivableIn, db: Session
    ):
        displayname = cls.generate_displayname(datetime.now(), db)
        data = account_receivable_data.dict()
        del data["items"]
        account_receivable = cls(**data, displayname=displayname)
        db.add(account_receivable)
        db.flush()
        db.refresh(account_receivable)
        return account_receivable

    @classmethod
    def get_account_receivable_by_id(cls, account_receivable_id: int, db: Session):
        account_receivable = (
            db.query(cls).filter(cls.id == account_receivable_id).first()
        )
        return account_receivable

    @classmethod
    def validate_total_amount(cls, total_amount: float):
        if total_amount <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Amount - Amount must be greater than 0",
            )
        return True

    @classmethod
    def validate_amount_paid(cls, amount: float):
        if amount <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Amount - Amount must be greater than 0",
            )
        return True

    @classmethod
    def validate_account_receivable(cls, account_receivable: AccountReceivableIn):
        cls.validate_total_amount(account_receivable.total_amount)
        return True

    @classmethod
    def update_account_receivable(
        cls,
        account_receivable_id: int,
        update_data: UpdateAccountReceivable,
        db: Session,
    ):
        receivable = db.query(cls).filter(cls.id == account_receivable_id).first()
        receivable.amount_paid = update_data.amount_paid
        if receivable.amount_paid == receivable.total_amount:
            receivable.status = "Paid"
        else:
            receivable.status = "Partially Paid"
        db.commit()
        db.refresh(receivable)
        return receivable

    @classmethod
    def delete_account_receivable(cls, account_receivable_id: int, db: Session):
        receivable = db.query(cls).filter(cls.id == account_receivable_id).first()
        if receivable.status != "Not Paid":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invoice cannot be deleted",
            )
        receivable.is_active = False
        db.commit()
        db.refresh(receivable)
        return receivable


class AccountReceivableItem(Base):
    __tablename__ = "account_receivable_items"

    id = Column(Integer, primary_key=True, nullable=False)
    account_receivable_id = Column(
        Integer, ForeignKey("account_receivable.id", ondelete="CASCADE"), nullable=False
    )
    name = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)
    amount = Column(Float, nullable=False)
    is_active = Column(Boolean, default=True)

    account_receivable = relationship("AccountReceivable", back_populates="items")

    @classmethod
    def create_receivable_items(
        cls,
        account_receivable_id: int,
        items: List[AccountReceivableItemIn],
        db: Session,
    ):
        try:
            data = []
            for item in items:
                data.append(
                    cls(account_receivable_id=account_receivable_id, **item.dict())
                )
            db.add_all(data)
            return True
        except SQLAlchemyError as e:
            logger.error(e)
            return False


class AccountPayable(Base):
    __tablename__ = "account_payable"

    id = Column(Integer, primary_key=True, nullable=False)
    supplier_id = Column(
        Integer, ForeignKey("suppliers.id", ondelete="RESTRICT"), nullable=False
    )
    summary = Column(Text, nullable=True)
    tax = Column(Float, nullable=True, default=0.0)
    total_amount = Column(Float, nullable=True, default=0.0)
    status = Column(String, nullable=False, default="Not Paid")
    amount_paid = Column(Float, nullable=True, default=0.0)
    purchase_order_id = Column(
        Integer, ForeignKey("purchase_orders.id", ondelete="RESTRICT"), nullable=False
    )
    is_active = Column(Boolean, default=True)
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    displayname = Column(String, nullable=True)

    supplier = relationship("Supplier", back_populates="account_payables")
    purchase_order = relationship("PurchaseOrder")

    @staticmethod
    def generate_displayname(created_at: datetime, db: Session) -> str:
        prefix = db.query(AccountSettings).first().payable_invoice_prefix
        return f"{prefix}{created_at.strftime('%y%m%d%H%M')}"

    @classmethod
    def validate_id(cls, account_payable_id: int, db: Session):
        if not db.query(cls).filter_by(id=account_payable_id, is_active=True).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Unknown Account Payable - Invoice does not exist",
            )
        return True

    @classmethod
    def get_account_payable_by_id(cls, account_payable_id: int, db: Session):
        account_payable = db.query(cls).filter(cls.id == account_payable_id).first()
        return account_payable

    @classmethod
    def validate_amount_paid(cls, amount: float):
        if amount < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Amount - Amount must be greater than 0",
            )
        return True

    @classmethod
    def validate_account_payable(cls, account_payable: UpdateAccountPayable):
        cls.validate_amount_paid(account_payable.amount_paid)
        return True

    @classmethod
    def update_account_payable(
        cls, account_payable_id: int, update_data: UpdateAccountPayable, db: Session
    ):
        payable = db.query(cls).filter(cls.id == account_payable_id).first()
        payable.amount_paid = update_data.amount_paid
        if payable.amount_paid == payable.total_amount:
            payable.status = "Paid"
        else:
            payable.status = "Partially Paid"
        db.commit()
        db.refresh(payable)
        return payable

    @classmethod
    def delete_account_payable(cls, account_payable_id: int, db: Session):
        payable = db.query(cls).filter(cls.id == account_payable_id).first()
        if payable.status != "Not Paid":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invoice cannot be deleted",
            )
        payable.is_active = False
        db.commit()
        db.refresh(payable)
        return payable


class AccountSettings(Base):
    __tablename__ = "account_settings"

    id = Column(Integer, primary_key=True, nullable=False)
    fiscal_year_start = Column(Date, nullable=False)
    fiscal_year_end = Column(Date, nullable=False)
    currency = Column(String, nullable=False, default="GH₵")
    payable_invoice_prefix = Column(String, nullable=False, default="AP")
    receivable_invoice_prefix = Column(String, nullable=False, default="AR")

    @classmethod
    def get_account_settings(cls):
        with DBSession() as db:
            return db.query(cls).first()

    @classmethod
    def update_account_settings(cls, update_data: AccountSettingsIn):
        with DBSession() as db:
            data = {k: v for k, v in update_data.dict().items() if v is not None}
            db.query(cls).update(data)
            db.commit()
            return db.query(cls).first()

from sqlalchemy import case, func, text

from model import models
from services.auth import AuthService
from services.config import Settings
from utils.session import DBSession

setting = Settings()


class AutoCreate:
    def __init__(
        self,
        admin_role: str = setting.ADMIN_ROLE,
        department: str = setting.ADMIN_DEPARTMENT,
        username: str = setting.ADMIN_USERNAME,
        email: str = setting.ADMIN_EMAIL,
        password: str = setting.ADMIN_PASSWORD,
    ) -> None:
        self.__roles = [admin_role]
        self.__departments = [department]
        self.__username = username
        self.__email = email
        self.__password = password
        self.__permission_models = [
            "asset",
            "inventory",
            "supplier",
            "requisition",
            "purchasing",
            "invoicing",
        ]
        self.__supplier = [
            {
                "company_name": "N/A",
                "company_email": "default@company.com",
                "contact_person_name": "N/A",
                "contact_person_number": "N/A",
                "bank_name": "N/A",
                "bank_account_name": "N/A",
                "bank_account_number": "N/A",
            }
        ]

    def create_role(self):
        with DBSession() as db:
            if self.__roles:
                for role in self.__roles:
                    if (
                        not db.query(models.Role)
                        .filter(
                            models.Role.role_name == role, models.Role.is_active == True
                        )
                        .first()
                    ):
                        role = models.Role(
                            role_name=role,
                            system_settings=True,
                            global_settings=True,
                            manage_accounts=True,
                            backup_information=True,
                        )
                        db.add(role)
                db.commit()

    def create_permissions(self):
        with DBSession() as db:
            for role_name in self.__roles:
                role = (
                    db.query(models.Role)
                    .filter(
                        models.Role.role_name == role_name,
                        models.Role.is_active == True,
                    )
                    .first()
                )
                permission = (
                    db.query(models.RolePermissions)
                    .filter(models.RolePermissions.role_id == role.id)
                    .first()
                )
                if not permission:
                    for model in self.__permission_models:
                        new_permission = models.RolePermissions(
                            role_id=role.id,
                            field=model,
                            read=True,
                            write=True,
                            update=True,
                            delete=True,
                        )
                        db.add(new_permission)
                    db.commit()

    def create_departments(self):
        with DBSession() as db:
            if self.__departments:
                for dept in self.__departments:
                    if (
                        not db.query(models.Department)
                        .filter(
                            models.Department.dept_name == dept,
                            models.Department.is_active == True,
                        )
                        .first()
                    ):
                        department = models.Department(dept_name=dept)
                        db.add(department)
                db.commit()

    def create_supplier(self):
        with DBSession() as db:
            if self.__supplier:
                for supplier in self.__supplier:
                    if (
                        not db.query(models.Supplier)
                        .filter(
                            models.Supplier.company_name == supplier["company_name"]
                        )
                        .first()
                    ):
                        supplier = models.Supplier(
                            **supplier,
                            payment_type="Payment_on_Credit",
                            displayname="S0000000001",
                        )
                        db.add(supplier)
                db.commit()

    def create_client(self):
        with DBSession() as db:
            if self.__supplier:
                for client in self.__supplier:
                    if (
                        not db.query(models.Client)
                        .filter(models.Client.company_name == client["company_name"])
                        .first()
                    ):
                        client = models.Client(**client, displayname="C0000000001")
                        db.add(client)
                db.commit()

    def create_user(self):
        with DBSession() as db:
            department = (
                db.query(models.Department)
                .filter(
                    models.Department.dept_name == self.__departments[0],
                    models.Department.is_active == True,
                )
                .first()
            )
            role = (
                db.query(models.Role)
                .filter(
                    models.Role.role_name == self.__roles[0],
                    models.Role.is_active == True,
                )
                .first()
            )
            user = (
                db.query(models.User)
                .filter(
                    models.User.user_name == self.__username,
                    models.User.is_active == True,
                )
                .first()
            )
            if not user:
                user = models.User(
                    user_name=self.__username,
                    email=self.__email,
                    password=AuthService.hash(self.__password),
                    role_id=role.id,
                    department_id=department.id,
                )
                db.add(user)
                db.commit()

    def create_account_settings(self):
        with DBSession() as db:
            if not db.query(models.AccountSettings).first():
                settings = models.AccountSettings(
                    fiscal_year_start="2025-01-01",
                    fiscal_year_end="2025-12-31",
                )
                db.add(settings)
                db.commit()

    def create_all(self):
        self.create_role()
        self.create_departments()
        self.create_permissions()
        self.create_supplier()
        self.create_client()
        self.create_user()
        self.create_account_settings()


class AssetQuery:
    def get_total_assets(self):
        with DBSession() as db:
            total = db.query(models.Asset).filter_by(is_active=True).count()
            return {"total_assets": total}

    def get_total_assets_per_category(self):
        with DBSession() as db:
            results = (
                db.query(
                    models.Asset_Category.asset_category_name.label(
                        "asset_category_name"
                    ),
                    func.count(case((models.Asset.is_active == True, 1))).label(
                        "total_assets"
                    ),
                )
                .join(
                    models.Asset, models.Asset.asset_cat_id == models.Asset_Category.id
                )
                .filter(models.Asset.is_active == True)
                .group_by(models.Asset_Category.asset_category_name)
                .all()
            )
        return [
            {"asset_category_name": result[0], "total_assets": result[1]}
            for result in results
        ]

    def get_total_new_assets(self):
        with DBSession() as db:
            total = (
                db.query(models.Asset)
                .filter(
                    models.Asset.created_at
                    >= func.current_date() - text("interval '7 days'"),
                    models.Asset.is_active == True,
                )
                .count()
            )
            return {"total_assets": total}

    def get_total_assets_category(self):
        with DBSession() as db:
            total = db.query(models.Asset_Category).filter_by(is_active=True).count()
            return {"total_assets_category": total}

    def get_assets_added_per_month(self, year: int):
        with DBSession() as db:
            results = (
                db.query(
                    func.to_char(models.Asset.created_at, "Month").label("month"),
                    func.count(case((models.Asset.is_active == True, 1))).label(
                        "total_assets"
                    ),
                )
                .filter(
                    func.extract("year", models.Asset.created_at) == year,
                    models.Asset.is_active == True,
                )
                .group_by("month")
                .order_by("month")
                .all()
            )

        data = {
            "January": 0,
            "February": 0,
            "March": 0,
            "April": 0,
            "May": 0,
            "June": 0,
            "July": 0,
            "August": 0,
            "September": 0,
            "October": 0,
            "November": 0,
            "December": 0,
        }

        for result in results:
            data[result[0].strip()] = result[1]

        return [
            {"month": month, "total_orders": value} for month, value in data.items()
        ]

    def asset_report(self):
        return {
            "total_assets": self.get_total_assets()["total_assets"],
            "total_new_assets": self.get_total_new_assets()["total_assets"],
            "total_assets_category": self.get_total_assets_category()[
                "total_assets_category"
            ],
            "total_assets_per_category": self.get_total_assets_per_category(),
        }


class InventoryQuery:
    def total_requested_inventory(self):
        with DBSession() as db:
            results = (
                db.query(
                    models.RequisitionItem.inventory_id,
                    models.Inventory.inventory_name.label("inventory_name"),
                    func.count(case((models.Inventory.is_active == True, 1))).label(
                        "total_orders"
                    ),
                )
                .join(
                    models.Inventory,
                    models.Inventory.id == models.RequisitionItem.inventory_id,
                )
                .filter(models.RequisitionItem.is_active == True)
                .group_by(
                    models.RequisitionItem.inventory_id, models.Inventory.inventory_name
                )
                .order_by(func.count(models.RequisitionItem.inventory_id).desc())
                .count()
            )

        return {"total_inventory": results}

    def groupby_requested_categories(self):
        """

        This function groups the inventories by the most requested inventory category

        """
        with DBSession() as db:
            results = (
                db.query(
                    models.Inventory_Category.id.label("inventory_category_id"),
                    models.Inventory_Category.inventory_category_name.label(
                        "inventory_category_name"
                    ),
                    func.count(case((models.Requisition.is_active == True, 1))).label(
                        "total_orders"
                    ),
                )
                .join(
                    models.Inventory,
                    models.Inventory.id == models.RequisitionItem.inventory_id,
                )
                .join(
                    models.Inventory_Category,
                    models.Inventory_Category.id == models.Inventory.inventory_cat_id,
                )
                .filter(models.RequisitionItem.is_active == True)
                .group_by(
                    models.Inventory_Category.id,
                    models.Inventory_Category.inventory_category_name,
                )
                .order_by(func.count(models.RequisitionItem.inventory_id).desc())
                .all()
            )

        return [
            {
                "inventory_category_id": result[0],
                "inventory_category_name": result[1],
                "total_orders": result[2],
            }
            for result in results
        ]

    def groupby_requested_inventory_per_month(self, year: int, user_id: int):
        """
        This function groups the inventory by the month they were requested
        """
        with DBSession() as db:
            if user_id == 0:
                results = (
                    db.query(
                        func.to_char(models.Requisition.created_at, "Month").label(
                            "month"
                        ),
                        func.count(
                            case((models.Requisition.is_active == True, 1))
                        ).label("total_orders"),
                    )
                    .filter(
                        func.extract("year", models.Requisition.created_at) == year,
                        models.Requisition.is_active == True,
                    )
                    .group_by("month")
                    .order_by("month")
                    .all()
                )
            else:
                results = (
                    db.query(
                        func.to_char(models.Requisition.created_at, "Month").label(
                            "month"
                        ),
                        func.count(
                            case((models.Requisition.is_active == True, 1))
                        ).label("total_orders"),
                    )
                    .filter(
                        func.extract("year", models.Requisition.created_at) == year,
                        models.Requisition.user_id == user_id,
                        models.Requisition.is_active == True,
                    )
                    .group_by("month")
                    .order_by("month")
                    .all()
                )

        data = {
            "January": 0,
            "February": 0,
            "March": 0,
            "April": 0,
            "May": 0,
            "June": 0,
            "July": 0,
            "August": 0,
            "September": 0,
            "October": 0,
            "November": 0,
            "December": 0,
        }

        for result in results:
            data[result[0].strip()] = result[1]

        return [
            {"month": month, "total_orders": value} for month, value in data.items()
        ]

    def get_total_inventory(self):
        with DBSession() as db:
            total = db.query(models.Inventory).filter_by(is_active=True).count()
            return {"total_inventory": total}

    def get_total_inventory_category(self):
        with DBSession() as db:
            total = (
                db.query(models.Inventory_Category).filter_by(is_active=True).count()
            )
            return {"total_inventory_category": total}

    def get_most_requested_inventory(self):
        with DBSession() as db:
            results = (
                db.query(
                    models.RequisitionItem.inventory_id,
                    models.Inventory.inventory_name.label("inventory_name"),
                    func.sum(models.RequisitionItem.quantity).label("total_quantity"),
                )
                .join(
                    models.Inventory,
                    models.Inventory.id == models.RequisitionItem.inventory_id,
                )
                .filter(models.RequisitionItem.is_active == True)
                .group_by(
                    models.RequisitionItem.inventory_id, models.Inventory.inventory_name
                )
                .order_by(func.sum(models.RequisitionItem.quantity).desc())
                .all()
            )

        return [
            {
                "inventory_id": result[0],
                "inventory_name": result[1],
                "total_quantity": result[2],
            }
            for result in results
        ]

    def get_low_stock_inventory(self):
        with DBSession() as db:
            results = (
                db.query(
                    models.Inventory.id,
                    models.Inventory.inventory_name.label("inventory_name"),
                    models.Inventory.quantity.label("quantity"),
                )
                .filter(
                    models.Inventory.quantity < models.Inventory.min_level,
                    models.Inventory.is_active == True,
                )
                .count()
            )

        return {"total_inventory": results}

    def inventory_report(self):
        return {
            "total_inventory": self.get_total_inventory()["total_inventory"],
            "low_stock_inventory": self.get_low_stock_inventory()["total_inventory"],
            "total_inventory_category": self.get_total_inventory_category()[
                "total_inventory_category"
            ],
            "total_requested_inventory": self.total_requested_inventory()[
                "total_inventory"
            ],
            "most_requested_inventory": self.get_most_requested_inventory(),
        }


class RequestQuery:
    def __init__(self, user_id: int) -> None:
        self.user_id = user_id

    def get_total_requests(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = db.query(models.Requisition).filter_by(is_active=True).count()
                return {"total_requests": total}
            else:
                total = (
                    db.query(models.Requisition)
                    .filter_by(user_id=self.user_id, is_active=True)
                    .count()
                )
                return {"total_requests": total}

    def get_requests_per_month(self, year: int):
        with DBSession() as db:
            if self.user_id == 0:
                results = (
                    db.query(
                        func.to_char(models.Requisition.created_at, "Month").label(
                            "month"
                        ),
                        func.count(
                            case((models.Requisition.is_active == True, 1))
                        ).label("total_requests"),
                    )
                    .filter(
                        func.extract("year", models.Requisition.created_at) == year,
                        models.Requisition.is_active == True,
                    )
                    .group_by("month")
                    .order_by("month")
                    .all()
                )
            else:
                results = (
                    db.query(
                        func.to_char(models.Requisition.created_at, "Month").label(
                            "month"
                        ),
                        func.count(
                            case((models.Requisition.is_active == True, 1))
                        ).label("total_requests"),
                    )
                    .filter(
                        func.extract("year", models.Requisition.created_at) == year,
                        models.Requisition.is_active == True,
                        models.Requisition.user_id == self.user_id,
                    )
                    .group_by("month")
                    .order_by("month")
                    .all()
                )

        data = {
            "January": 0,
            "February": 0,
            "March": 0,
            "April": 0,
            "May": 0,
            "June": 0,
            "July": 0,
            "August": 0,
            "September": 0,
            "October": 0,
            "November": 0,
            "December": 0,
        }

        for result in results:
            data[result[0].strip()] = result[1]

        return [
            {"month": month, "total_requests": value} for month, value in data.items()
        ]

    def get_total_pending_requests(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "Pending",
                        models.Requisition.is_active == True,
                    )
                    .count()
                )
                return {"total_requests": total}
            else:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "Pending",
                        models.Requisition.is_active == True,
                        models.Requisition.user_id == self.user_id,
                    )
                    .count()
                )
                return {"total_requests": total}

    def get_total_approved_requests(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status.in_(["Approved", "Released"]),
                        models.Requisition.is_active == True,
                    )
                    .count()
                )
                return {"total_requests": total}
            else:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status.in_(["Approved", "Released"]),
                        models.Requisition.is_active == True,
                        models.Requisition.user_id == self.user_id,
                    )
                    .count()
                )
                return {"total_requests": total}

    def get_total_rejected_requests(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "Rejected",
                        models.Requisition.is_active == True,
                    )
                    .count()
                )
                return {"total_requests": total}
            else:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "Rejected",
                        models.Requisition.is_active == True,
                        models.Requisition.user_id == self.user_id,
                    )
                    .count()
                )
                return {"total_requests": total}

    def get_total_completed_requests(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "Completed",
                        models.Requisition.is_active == True,
                    )
                    .count()
                )
                return {"total_requests": total}
            else:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "Completed",
                        models.Requisition.is_active == True,
                        models.Requisition.user_id == self.user_id,
                    )
                    .count()
                )
                return {"total_requests": total}

    def get_total_new_requests(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "New",
                        models.Requisition.is_active == True,
                    )
                    .count()
                )
                return {"total_requests": total}
            else:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "New",
                        models.Requisition.is_active == True,
                        models.Requisition.user_id == self.user_id,
                    )
                    .count()
                )
                return {"total_requests": total}

    def get_total_closed_requests(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "Closed",
                        models.Requisition.is_active == True,
                    )
                    .count()
                )
                return {"total_requests": total}
            else:
                total = (
                    db.query(models.Requisition)
                    .filter(
                        models.Requisition.status == "Closed",
                        models.Requisition.is_active == True,
                        models.Requisition.user_id == self.user_id,
                    )
                    .count()
                )
                return {"total_requests": total}

    def get_total_purchase_requests(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = (
                    db.query(models.PurchaseRequest)
                    .filter(models.PurchaseRequest.is_active == True)
                    .count()
                )
                return {"purchase_requests": total}
            else:
                total = (
                    db.query(models.PurchaseRequest)
                    .filter(
                        models.PurchaseRequest.user_id == self.user_id,
                        models.PurchaseRequest.is_active == True,
                    )
                    .count()
                )
                return {"purchase_requests": total}

    def get_total_returns(self):
        with DBSession() as db:
            if self.user_id == 0:
                total = (
                    db.query(models.Return)
                    .filter(models.Return.is_active == True)
                    .count()
                )
                return {"returns": total}
            else:
                total = (
                    db.query(models.Return)
                    .filter(
                        models.Return.user_id == self.user_id,
                        models.Return.is_active == True,
                    )
                    .count()
                )
                return {"returns": total}

    def requisition_report(self):
        return {
            "total_requests": self.get_total_requests()["total_requests"],
            "pending_requests": self.get_total_pending_requests()["total_requests"],
            "approved_requests": self.get_total_approved_requests()["total_requests"],
            "rejected_requests": self.get_total_rejected_requests()["total_requests"],
            "completed_requests": self.get_total_completed_requests()["total_requests"],
            "new_requests": self.get_total_new_requests()["total_requests"],
            "closed_requests": self.get_total_closed_requests()["total_requests"],
            "purchase_requests": self.get_total_purchase_requests()[
                "purchase_requests"
            ],
            "returns": self.get_total_returns()["returns"],
        }


class PurchaseRequestQuery:
    def get_total_purchase_requests(self):
        with DBSession() as db:
            total = db.query(models.PurchaseRequest).filter_by(is_active=True).count()
            return {"total_requests": total}

    def get_purchase_requests_per_month(self, year: int):
        with DBSession() as db:
            results = (
                db.query(
                    func.to_char(models.PurchaseRequest.created_at, "Month").label(
                        "month"
                    ),
                    func.count(
                        case((models.PurchaseRequest.is_active == True, 1))
                    ).label("total_requests"),
                )
                .filter(
                    func.extract("year", models.PurchaseRequest.created_at) == year,
                    models.PurchaseRequest.is_active == True,
                )
                .group_by("month")
                .order_by("month")
                .all()
            )

        data = {
            "January": 0,
            "February": 0,
            "March": 0,
            "April": 0,
            "May": 0,
            "June": 0,
            "July": 0,
            "August": 0,
            "September": 0,
            "October": 0,
            "November": 0,
            "December": 0,
        }

        for result in results:
            data[result[0].strip()] = result[1]

        return [
            {"month": month, "total_requests": value} for month, value in data.items()
        ]

    def get_total_pending_purchase_requests(self):
        with DBSession() as db:
            total = (
                db.query(models.PurchaseRequest)
                .filter(
                    models.PurchaseRequest.status == "Pending",
                    models.PurchaseRequest.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def get_total_new_purchase_requests(self):
        with DBSession() as db:
            total = (
                db.query(models.PurchaseRequest)
                .filter(
                    models.PurchaseRequest.status == "New",
                    models.PurchaseRequest.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def get_total_closed_purchase_requests(self):
        with DBSession() as db:
            total = (
                db.query(models.PurchaseRequest)
                .filter(
                    models.PurchaseRequest.status == "Sent",
                    models.PurchaseRequest.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def get_quotations_requested(self):
        with DBSession() as db:
            total = db.query(models.PurchaseRequestQuotation).count()
            return {"total_requests": total}

    def get_total_purchase_orders(self):
        with DBSession() as db:
            total = db.query(models.PurchaseOrder).count()
            return {"total_requests": total}

    def purchase_request_report(self):
        return {
            "total_purchase_requests": self.get_total_purchase_requests()[
                "total_requests"
            ],
            "pending_purchase_requests": self.get_total_pending_purchase_requests()[
                "total_requests"
            ],
            "purchase_orders": self.get_total_purchase_orders()["total_requests"],
            "new_purchase_requests": self.get_total_new_purchase_requests()[
                "total_requests"
            ],
            "closed_purchase_requests": self.get_total_closed_purchase_requests()[
                "total_requests"
            ],
            "quotations_requested": self.get_quotations_requested()["total_requests"],
        }


class AccountPayableQuery:
    def get_total_invoice(self):
        with DBSession() as db:
            total = db.query(models.AccountPayable).filter_by(is_active=True).count()
            return {"total_invoices": total}

    def get_total_paid_invoices(self):
        with DBSession() as db:
            total = (
                db.query(models.AccountPayable)
                .filter(
                    models.AccountPayable.status == "Paid",
                    models.AccountPayable.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def get_total_unpaid_invoices(self):
        with DBSession() as db:
            total = (
                db.query(models.AccountPayable)
                .filter(
                    models.AccountPayable.status == "Not Paid",
                    models.AccountPayable.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def get_total_partially_paid_invoices(self):
        with DBSession() as db:
            total = (
                db.query(models.AccountPayable)
                .filter(
                    models.AccountPayable.status == "Partially Paid",
                    models.AccountPayable.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def account_payable_report(self):
        return {
            "total_invoices": self.get_total_invoice()["total_invoices"],
            "total_unpaid_invoices": self.get_total_unpaid_invoices()["total_requests"],
            "total_paid_invoices": self.get_total_paid_invoices()["total_requests"],
            "total_partially_paid_invoices": self.get_total_partially_paid_invoices()[
                "total_requests"
            ],
        }


class AccountReceivableQuery:
    def get_total_invoice(self):
        with DBSession() as db:
            total = db.query(models.AccountReceivable).filter_by(is_active=True).count()
            return {"total_invoices": total}

    def get_total_paid_invoices(self):
        with DBSession() as db:
            total = (
                db.query(models.AccountReceivable)
                .filter(
                    models.AccountReceivable.status == "Paid",
                    models.AccountReceivable.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def get_total_unpaid_invoices(self):
        with DBSession() as db:
            total = (
                db.query(models.AccountReceivable)
                .filter(
                    models.AccountReceivable.status == "Not Paid",
                    models.AccountReceivable.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def get_total_partially_paid_invoices(self):
        with DBSession() as db:
            total = (
                db.query(models.AccountReceivable)
                .filter(
                    models.AccountReceivable.status == "Partially Paid",
                    models.AccountReceivable.is_active == True,
                )
                .count()
            )
            return {"total_requests": total}

    def account_receivable_report(self):
        return {
            "total_invoices": self.get_total_invoice()["total_invoices"],
            "total_unpaid_invoices": self.get_total_unpaid_invoices()["total_requests"],
            "total_paid_invoices": self.get_total_paid_invoices()["total_requests"],
            "total_partially_paid_invoices": self.get_total_partially_paid_invoices()[
                "total_requests"
            ],
        }


assertquery = AssetQuery()

inventoryquery = InventoryQuery()

purchaserequestquery = PurchaseRequestQuery()

accountpayablequery = AccountPayableQuery()

accountreceivablequery = AccountReceivableQuery()

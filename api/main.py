from fastapi import FastAPI, responses
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from controller import (asset, asset_category, auth, department, inventory,
                        inventory_category, purchase_order, purchase_request,
                        quotation, reports, requisition, returns, role,
                        storage, supplier, user, client, account_payable, account_receivable,
                        account_settings)
from services.manager import AutoCreate

app = FastAPI()

app.mount("/media", StaticFiles(directory="media"), name="media")

auto = AutoCreate()


@app.on_event("startup")
async def startup():
    auto.create_all()


origins = ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

app.title = "SCALEDUP ERP"

app.description = "API documentation for SCALEDUP ERP"


@app.get("/", include_in_schema=False)
def hello():
    return responses.RedirectResponse(url="/docs")


app.include_router(auth.router)
app.include_router(role.router)
app.include_router(department.router)
app.include_router(user.router)
app.include_router(supplier.router)
app.include_router(client.router)
app.include_router(storage.router)
app.include_router(asset_category.router)
app.include_router(asset.router)
app.include_router(inventory_category.router)
app.include_router(inventory.router)
app.include_router(requisition.router)
app.include_router(returns.router)
app.include_router(purchase_request.router)
app.include_router(quotation.router)
app.include_router(purchase_order.router)
app.include_router(account_payable.router)
app.include_router(account_receivable.router)
app.include_router(account_settings.router)
app.include_router(reports.router)

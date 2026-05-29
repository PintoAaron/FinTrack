import logging

from fastapi import APIRouter, Depends, Form, HTTPException, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session
from starlette.responses import JSONResponse

from database.connection import get_db
from model import models
from schemas.authentication import (ChangePassword, LoginOut, LoginSchema,
                                    RefreshTokenIn, RefreshTokenOut,
                                    ResetPassword, SendMail)
from services.auth import AuthService, IsAuthenticated
from services.email_service import send_mail
from utils.policy import password_policy


router = APIRouter(tags=["AUTHENTICATION"])


@router.post("/login", response_model=LoginOut)
def login(n_user: LoginSchema, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == n_user.email).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Invalid Credentials"
        )

    if not AuthService.verify(n_user.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Invalid Credentials"
        )

    permissions = (
        db.query(models.RolePermissions)
        .filter(models.RolePermissions.role_id == user.role_id)
        .all()
    )

    permissions = [jsonable_encoder(permission) for permission in permissions]

    n_role = jsonable_encoder(user.role_play)
    access_token, access_token_expiry_time = AuthService.create_access_token(
        data={"id": user.id, "username": user.user_name, "role_play": n_role, "permissions": permissions}
    )
    refresh_token, refresh_token_expiry_time = AuthService.create_refresh_token(
        data={"sub": str(user.id)}
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "access_expiry_time": access_token_expiry_time,
        "refresh_expiry_time": refresh_token_expiry_time,
        "user": user,
        "permissions": permissions,
    }


@router.post("/token/refresh", response_model=RefreshTokenOut)
def refresh_token(token_data: RefreshTokenIn, db: Session = Depends(get_db)):
    payload = AuthService.decode_token(token=token_data.refresh_token)
    user_id = payload.get("sub")
    user = db.query(models.User).filter(models.User.id == user_id).first()

    permissions = (
        db.query(models.RolePermissions)
        .filter(models.RolePermissions.role_id == user.role_id)
        .all()
    )
    permissions = [jsonable_encoder(permission) for permission in permissions]

    n_role = jsonable_encoder(user.role_play)
    access_token, access_token_expiry_time = AuthService.create_access_token(
        data={"id": user.id, "username": user.user_name,"role_play": n_role, "permissions": permissions}
    )
    refresh_token, refresh_token_expiry_time = AuthService.create_refresh_token(
        data={"sub": str(user.id)}
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "access_expiry_time": access_token_expiry_time,
        "refresh_expiry_time": refresh_token_expiry_time,
    }


@router.post("/change_password")
def change_password(
    data: ChangePassword,
    db: Session = Depends(get_db),
    user: dict = Depends(IsAuthenticated()),
):
    user_q = db.query(models.User).filter(models.User.id == user.get("id")).first()

    if not user_q:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Invalid Credentials"
        )

    if not AuthService.verify(data.old_password, user_q.password):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Invalid Credentials"
        )

    password_issue = password_policy.test(data.new_password)
    if password_issue:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password Error- Password is too weak",
        )

    hashed_password = AuthService.hash(data.new_password)
    user_q.password = hashed_password
    user_q.is_verified = True

    db.commit()
    db.refresh(user_q)

    return {"Message": "Password Changed Successfully"}


@router.post("/forgot-password")
async def forgot_password(crede: SendMail, db: Session = Depends(get_db)):
    user = models.User.fetch_user_by_email(db=db, email=crede.email)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Invalid Email Address"
        )

    await send_mail(crede)

    return JSONResponse(
        status_code=status.HTTP_200_OK,
        content={"message": "Email sent successfully", "success": True},
    )


@router.get("/reset-password", response_class=HTMLResponse)
async def reset_password_form(request: Request):
    token = request.query_params.get("token")
    if not token:
        return HTMLResponse(content="Invalid or missing token", status_code=400)

    html_content = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Password</title>
        <style>
            body {{
                font-family: Arial, sans-serif;
                background-color: #f6f6f6;
                color: #333;
                margin: 0;
                padding: 0;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
            }}
            .container {{
                background-color: #fff;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                width: 100%;
                max-width: 400px;
            }}
            h2 {{
                text-align: center;
            }}
            label {{
                display: block;
                margin-top: 10px;
            }}
            input[type="password"] {{
                width: 100%;
                padding: 8px;
                margin-top: 5px;
                border: 1px solid #ccc;
                border-radius: 4px;
            }}
            button {{
                width: 100%;
                padding: 10px;
                background-color: #4CAF50;
                color: white;
                border: none;
                border-radius: 4px;
                margin-top: 20px;
                cursor: pointer;
            }}
            button:hover {{
                background-color: #45a049;
            }}
            .toggle-password {{
                margin-top: 5px;
                display: flex;
                justify-content: flex-end;
                align-items: center;
            }}
            .toggle-password input {{
                margin-left: 5px;
            }}
            #response-message {{
                margin-top: 20px;
                text-align: center;
                display: none;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <h2>Reset Your Password</h2>
            <form id="reset-form">
                <input type="hidden" name="token" value="{token}">
                <label for="password">New Password:</label>
                <input type="password" id="password" name="password" required><br>
                <div class="toggle-password">
                    <label for="toggle-password">Show Password</label>
                    <input type="checkbox" id="toggle-password">
                </div>
                <label for="confirm">Confirm Password:</label>
                <input type="password" id="confirm" name="confirm" required><br>
                <div class="toggle-password">
                    <label for="toggle-confirm">Show Password</label>
                    <input type="checkbox" id="toggle-confirm">
                </div>
                <button type="submit">Reset Password</button>
            </form>
            <div id="response-message"></div>
        </div>
        <script>
            document.getElementById('toggle-password').addEventListener('change', function() {{
                var passwordField = document.getElementById('password');
                if (this.checked) {{
                    passwordField.type = 'text';
                }} else {{
                    passwordField.type = 'password';
                }}
            }});
            document.getElementById('toggle-confirm').addEventListener('change', function() {{
                var confirmField = document.getElementById('confirm');
                if (this.checked) {{
                    confirmField.type = 'text';
                }} else {{
                    confirmField.type = 'password';
                }}
            }});

            document.getElementById('reset-form').addEventListener('submit', function(event) {{
                event.preventDefault();
                var formData = new FormData(this);

                fetch('/reset-password', {{
                    method: 'POST',
                    body: formData
                }})
                .then(response => response.json())
                .then(data => {{
                    var responseMessage = document.getElementById('response-message');
                    responseMessage.style.display = 'block';
                    if (data.Message === "Password Reset Successful") {{
                        responseMessage.textContent = 'Password reset successful. Redirecting...';
                        responseMessage.style.color = 'green';
                        setTimeout(() => {{
                            window.location.href = '/docs';
                        }}, 3000);
                    }} else {{
                        responseMessage.textContent = data.detail;
                        responseMessage.style.color = 'red';
                    }}
                }})
                .catch(error => {{
                    var responseMessage = document.getElementById('response-message');
                    responseMessage.style.display = 'block';
                    responseMessage.textContent = error.message;
                    responseMessage.style.color = 'red';
                }});
            }});
        </script>
    </body>
    </html>
    """
    return HTMLResponse(content=html_content)


@router.post("/reset-password")
async def reset_password(
    token: str = Form(...),
    password: str = Form(...),
    confirm: str = Form(...),
    db: Session = Depends(get_db),
):
    logging.info(f"Received token: {token}")
    info = AuthService.decode_reset_password_token(token=token)

    if info is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid Token or Reset Link Expired",
        )

    if password != confirm:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Password Error -Passwords does not match",
        )

    password_issue = password_policy.test(password)
    if password_issue:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password Error - Password is too weak",
        )

    hashed = AuthService.hash(password)
    user = models.User.fetch_user_by_email(db=db, email=info)
    user.password = hashed
    user.is_active = True
    db.add(user)
    db.commit()

    return {"Message": "Password Reset Successful"}


@router.post("/test-reset-password")
async def test_reset_password(crede: ResetPassword, db: Session = Depends(get_db)):
    info = AuthService.decode_reset_password_token(token=crede.secret_token)

    if info is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid Token or Reset Link Expired",
        )

    if crede.password != crede.confirm:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Password Error - Passwords does not match",        )
    password_issue = password_policy.test(crede.password)
    if password_issue:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password Error - Password is too weak",
        )

    hashed = AuthService.hash(crede.password)
    user = models.User.fetch_user_by_email(db=db, email=info)
    user.password = hashed
    user.is_verified = True
    db.add(user)
    db.commit()

    return {"Message": "Password Reset Successful"}

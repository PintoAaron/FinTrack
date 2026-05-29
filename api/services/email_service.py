from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType

from schemas.authentication import SendMail
from services.auth import AuthService
from services.config import settings

conf = ConnectionConfig(
    MAIL_USERNAME=settings.MAIL_USERNAME,
    MAIL_PASSWORD=settings.MAIL_PASSWORD,
    MAIL_FROM=settings.MAIL_FROM,
    MAIL_PORT=settings.MAIL_PORT,
    MAIL_SERVER=settings.MAIL_SERVER,
    MAIL_STARTTLS=settings.MAIL_STARTTLS,
    MAIL_SSL_TLS=settings.MAIL_SSL_TLS,
    USE_CREDENTIALS=settings.USE_CREDENTIALS,
    VALIDATE_CERTS=settings.VALIDATE_CERTS,
)


async def send_mail(cred: SendMail):
    secret_token = AuthService.reset_password_token(cred.email)

    url_link = f"{settings.HOSTNAME}{settings.FORGOT_PASSWORD_URL}?token={secret_token}"

    html_content = f"""\
    <!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f6f6f6;
            color: #333;
            margin: 0;
            padding: 0;
        }}
        .container {{
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 20px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }}
        .header {{
            text-align: center;
            padding: 20px;
            background-color: #00695C;
            color: #ffffff;
        }}
        .header h1 {{
            margin: 0;
        }}
        .content {{
            padding: 20px;
        }}
        .content p {{
            line-height: 1.6;
        }}
        .reset-link {{
            display: block;
            width: fit-content;
            margin: 20px auto;
            padding: 10px 20px;
            background-color: #00695C;
            color: #fff !important;
            text-decoration: none;
            border-radius: 5px;
        }}
        .footer {{
            text-align: center;
            padding: 20px;
            background-color: #f6f6f6;
            font-size: 0.8em;
            color: #999;
        }}
    </style>
    </head>
    <body>
    <div class="container">
        <div class="header">
            <h1>SCALEDUP ERP</h1>
        </div>
        <div class="content">
            <p>Dear {cred.email},</p>
            <p>Thank you for using ScaledUp ERP. We received a request to reset your password. You can reset your password by clicking the link below:</p>
            <a href="{url_link}" class="reset-link">Reset Password</a>
            <p>Please note that this link will expire in {settings.ACCESS_TOKEN_EXPIRE_MINUTES} minutes. If you did not request a password reset, please ignore this email or contact our support team.</p>
            <p>If you have any questions, feel free to reach out to our support team at technicalteam@kowordatech.com</p>
            <p>Best regards,</p>
            <p>The SCALEDUP ERP Team</p>
        </div>
        <div class="footer">
            <p>&copy; 2024 SCALEDUP ERP. All rights reserved.</p>
        </div>
    </div>
    </body>
    </html>

    """

    message = MessageSchema(
        subject="Password Reset Instructions",
        recipients=[cred.email],
        body=html_content,
        subtype=MessageType.html,
    )

    fm = FastMail(conf)
    await fm.send_message(message)


async def send_mail_to_new_user(email: str, password: str):
    html_content = f"""\
    <!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f6f6f6;
            color: #333;
            margin: 0;
            padding: 0;
        }}
        .container {{
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 20px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }}
        .header {{
            text-align: center;
            padding: 20px;
            background-color: #00695C;
            color: #ffffff;
        }}
        .header h1 {{
            margin: 0;
        }}
        .content {{
            text-align: center;
            padding: 20px;
        }}
        .content p {{
            line-height: 1.6;
            font-weight: bold;
        }}
        .highlight {{
            color: #0073e6; /* Customize this color as desired */
        }}
        .button {{
            display: inline-block;
            padding: 10px 20px;
            margin: 20px 0;
            background-color: #00695C;
            color: #ffffff;
            text-decoration: none;
            border: 2px solid #00695C;
            border-radius: 5px;
            font-weight: bold;
        }}
        .footer {{
            text-align: center;
            padding: 20px;
            background-color: #f6f6f6;
            font-size: 0.8em;
            color: #999;
        }}
    </style>
    </head>
    <body>
    <div class="container">
        <div class="header">
            <h1>SCALEDUP ERP</h1>
        </div>
        <div class="content">
            <p>Welcome to ScaledUp ERP!</p>
            <p>Your account has been created successfully.</p>
            <p>Email: <span class="highlight">{email}</span></p>
            <p>Password: <span class="highlight">{password}</span></p>
            <p>You can access your account by clicking the button below:</p>
                <a href="{settings.CLIENT_URL}" class="button">Go to SCALEDUP ERP</a>
            <p>Please keep this information secure.</p>
            <p>If you have any questions, feel free to reach out to our support team at technicalteam@kowordatech.com</p>
            <p>Best regards,</p>
            <p>The SCALEDUP ERP Team</p>
        </div>
        <div class="footer">
            <p>&copy; 2024 SCALEDUP ERP. All rights reserved.</p>
        </div>
    </div>
    </body>
    </html>
    """

    message = MessageSchema(
        subject="Welcome to ScaledUp ERP",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html,
    )

    fm = FastMail(conf)
    await fm.send_message(message)

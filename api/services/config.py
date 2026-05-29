from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DB_URL: str | None = None
    SECRET_KEY: str | None = None
    ALGORITHM: str | None = None
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    REFRESH_TOKEN_EXPIRE_MINUTES: int
    ADMIN_ROLE: str
    ADMIN_EMAIL: str
    ADMIN_PASSWORD: str
    ADMIN_USERNAME: str
    ADMIN_DEPARTMENT: str
    FORGOT_PASSWORD_URL: str
    MAIL_USERNAME: str
    MAIL_PASSWORD: str
    MAIL_FROM: str
    MAIL_PORT: int
    MAIL_SERVER: str
    MAIL_STARTTLS: bool
    MAIL_SSL_TLS: bool
    USE_CREDENTIALS: bool
    VALIDATE_CERTS: bool
    HOSTNAME: str
    REDIS_PASSWORD: str | None = None
    REDIS_HOST: str = "redis"
    REDIS_PORT: int
    REDIS_DB: int
    STORAGE_BUCKET_NAME: str | None = None
    STORAGE_PRIVATE_KEY: str | None = None
    STORAGE_PRIVATE_KEY_ID: str | None = None
    STORAGE_CLIENT_EMAIL: str | None = None
    STORAGE_CLIENT_ID: str | None = None
    STORAGE_AUTH_URI: str | None = None
    STORAGE_TOKEN_URI: str | None = None
    STORAGE_AUTH_PROVIDER_X509_CERT_URL: str | None = None
    STORAGE_CLIENT_X509_CERT_URL: str | None = None
    DB_NAME: str
    DB_USER: str
    DB_PASSWORD: str
    DB_HOST: str = "db"
    CLIENT_URL: str = "http://localhost:3000"
    LOCAL_STORE: bool = False

    class Config:
        env_file = ".env"

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.DB_URL = f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:5432/{self.DB_NAME}"


settings = Settings()

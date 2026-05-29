from io import BytesIO
from pathlib import Path

import firebase_admin
from firebase_admin import credentials, storage

from services.config import settings
from utils.log import Log

logger = Log(__name__)

LOCAL_MEDIA_DIR = Path("media") / "images"


def _initialize_firebase_app():
    if firebase_admin._apps:
        return

    if not settings.STORAGE_BUCKET_NAME:
        raise ValueError("STORAGE_BUCKET_NAME is required when LOCAL_STORE is False")

    required_settings = {
        "STORAGE_PRIVATE_KEY": settings.STORAGE_PRIVATE_KEY,
        "STORAGE_PRIVATE_KEY_ID": settings.STORAGE_PRIVATE_KEY_ID,
        "STORAGE_CLIENT_EMAIL": settings.STORAGE_CLIENT_EMAIL,
        "STORAGE_CLIENT_ID": settings.STORAGE_CLIENT_ID,
        "STORAGE_AUTH_URI": settings.STORAGE_AUTH_URI,
        "STORAGE_TOKEN_URI": settings.STORAGE_TOKEN_URI,
        "STORAGE_AUTH_PROVIDER_X509_CERT_URL": settings.STORAGE_AUTH_PROVIDER_X509_CERT_URL,
        "STORAGE_CLIENT_X509_CERT_URL": settings.STORAGE_CLIENT_X509_CERT_URL,
    }
    missing = [key for key, value in required_settings.items() if not value]
    if missing:
        raise ValueError(
            f"Missing storage settings for cloud upload: {', '.join(missing)}"
        )

    storage_bucket_cert = {
        "type": "service_account",
        "project_id": settings.STORAGE_BUCKET_NAME.split(".")[0],
        "private_key_id": settings.STORAGE_PRIVATE_KEY_ID,
        "private_key": settings.STORAGE_PRIVATE_KEY.replace("\\n", "\n"),
        "client_email": settings.STORAGE_CLIENT_EMAIL,
        "client_id": settings.STORAGE_CLIENT_ID,
        "auth_uri": settings.STORAGE_AUTH_URI,
        "token_uri": settings.STORAGE_TOKEN_URI,
        "auth_provider_x509_cert_url": settings.STORAGE_AUTH_PROVIDER_X509_CERT_URL,
        "client_x509_cert_url": settings.STORAGE_CLIENT_X509_CERT_URL,
        "universe_domain": "googleapis.com",
    }

    cred = credentials.Certificate(storage_bucket_cert)
    firebase_admin.initialize_app(cred, {"storageBucket": settings.STORAGE_BUCKET_NAME})


def _get_bucket():
    _initialize_firebase_app()
    return storage.bucket()


def _local_url(file_name: str) -> str:
    return f"/media/images/{file_name}"


def upload_image_to_local_store(files):
    images = []
    try:
        LOCAL_MEDIA_DIR.mkdir(parents=True, exist_ok=True)
        for file in files:
            file_path = LOCAL_MEDIA_DIR / file["filename"]
            with open(file_path, "wb") as f:
                f.write(file["content"])
            images.append(_local_url(file["filename"]))
    except Exception as e:
        logger.error(f"Error uploading image to local store: {e}")
        return False
    return images


def image_exists(image: str):
    try:
        bucket = _get_bucket()
        blob = bucket.blob(image)
        return blob.exists()
    except Exception as e:
        logger.error(f"Error Cloud Image -{e}")
        return False


# def process_image(file_content, content_type):
#     with BytesIO(file_content) as input_file:
#         with Image.open(input_file) as img:
#             img = img.resize((800, 800), Image.LANCZOS)
#             output_file = BytesIO()
#             format = img.format if img.format else content_type.split("/")[-1].upper()
#             img.save(output_file, format=format)
#             output_file.seek(0)
#             return output_file


def upload_image_to_storage_bucket_and_produce_url(files):
    if settings.LOCAL_STORE:
        return upload_image_to_local_store(files)
    images = []
    try:
        bucket = _get_bucket()
        for file in files:
            blob = bucket.blob(file["filename"])
            if not image_exists(file["filename"]):
                file_obj = BytesIO(file["content"])

                blob.upload_from_file(file_obj, content_type=file["content_type"])

            blob.make_public()
            images.append(blob.public_url)
    except Exception as e:
        logger.error(f"Error uploading image: {e}")
        return False
    return images


def delete_image_from_storage_bucket(image_urls: list):
    try:
        if settings.LOCAL_STORE:
            for image in image_urls:
                image_path = image.lstrip("/")
                if image_path.startswith("media/"):
                    image_path = image_path[len("media/") :]
                file_path = Path("media") / image_path
                if file_path.exists():
                    file_path.unlink()
                    logger.info(f"Image deleted: {file_path}")
            return True

        bucket = _get_bucket()
        for image in image_urls:
            image = image.split(".com/")[-1]
            blob = bucket.blob(image)
            blob.delete()
            logger.info(f"Image deleted: {image}")
    except Exception as e:
        logger.error(f"Error deleting image: {e}")
        return False
    return True

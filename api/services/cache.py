import json

from redis import Redis
from redis.exceptions import ConnectionError

from services.config import settings
from utils.log import Log

logger = Log(__name__)


class Cache:
    def __init__(self) -> None:
        self.rd = Redis(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            db=settings.REDIS_DB + 1,
            password=settings.REDIS_PASSWORD or None,
        )

    @classmethod
    def get_cache(cls, key: str) -> dict | None:
        try:
            value = cls().rd.get(key)
            if value:
                value = value.decode("utf-8")
                return json.loads(value)
        except ConnectionError as e:
            logger.error(f"Error getting cache: {e}")
            return None

    @classmethod
    def set_cache(cls, key: str, value) -> None:
        try:
            if isinstance(value, dict):
                value = json.dumps(value)
                cls().rd.setex(key, 60, value)

            elif isinstance(value, list):
                serialized_list = []
                for item in value:
                    if hasattr(item, "to_dict"):
                        serialized_list.append(item.to_dict())
                    else:
                        serialized_list.append(item)
                value = json.dumps(serialized_list)
                cls().rd.setex(key, 60, value)
        except ConnectionError as e:
            logger.error(f"Error setting cache: {e}")
            return None

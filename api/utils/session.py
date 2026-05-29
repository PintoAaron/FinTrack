from sqlalchemy.orm import Session

from database.connection import SessionLocal


class DBSession:
    def __init__(self):
        self._db: Session = SessionLocal()

    def __enter__(self) -> Session:
        return self._db

    def __exit__(self, exc_type, exc_value, traceback):
        self._db.close()

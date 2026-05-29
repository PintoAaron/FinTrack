#!/bin/bash

alembic upgrade head

# celery -A cron worker --detach

uvicorn main:app --host 0.0.0.0 --port 8000

# celery -A cron worker --detach && uvicorn main:app --host 0.0.0.0 --port 8000

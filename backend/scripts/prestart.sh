#! /usr/bin/env bash

set -e
set -x

# Let the DB start
python app/backend_pre_start.py

# Use SQLModel metadata bootstrap for SQLite.
if [[ "${DATABASE_URL:-}" == sqlite* ]]; then
  python app/create_db.py
else
  # Run migrations
  alembic upgrade head
fi

# Create initial data in DB
python app/initial_data.py

"""
database/db.py — SQLAlchemy instance
Import `db` wherever you need database access.
"""

from flask_sqlalchemy import SQLAlchemy

# Single shared db instance used across all models
db = SQLAlchemy()

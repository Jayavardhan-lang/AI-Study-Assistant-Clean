"""
config.py — App configuration settings
Update DB_PASSWORD if your MySQL has a password set.
"""

import os

class Config:
    # ── Database ──────────────────────────────────────────────────
    import os
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))

    SQLALCHEMY_DATABASE_URI = "sqlite:///" + os.path.join(BASE_DIR, "ai_study_assistant.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # ── AI API Key (Groq) ─────────────────────────────────────────
    GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
    

    # ── JWT ───────────────────────────────────────────────────────
    JWT_SECRET_KEY = "ai_study_assistant_secret_2024"   # change in production!
    JWT_EXPIRY_HOURS = 24

    # ── Flask ─────────────────────────────────────────────────────
    DEBUG = True

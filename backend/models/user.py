"""
models/user.py — User database model
"""

from database.db import db
from datetime import datetime

class User(db.Model):
    __tablename__ = "users"

    id         = db.Column(db.Integer, primary_key=True)
    name       = db.Column(db.String(100), nullable=False)
    email      = db.Column(db.String(150), unique=True, nullable=False)
    password   = db.Column(db.String(255), nullable=False)   # stored as hash
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship helpers
    notes   = db.relationship("Note",  backref="user", lazy=True, cascade="all, delete")
    quizzes = db.relationship("Quiz",  backref="user", lazy=True, cascade="all, delete")

    def to_dict(self):
        """Return a safe dictionary (no password)."""
        return {
            "id":         self.id,
            "name":       self.name,
            "email":      self.email,
            "created_at": self.created_at.strftime("%Y-%m-%d"),
        }

"""
models/quiz.py — Quiz database model
"""

from database.db import db
from datetime import datetime

class Quiz(db.Model):
    __tablename__ = "quizzes"

    id         = db.Column(db.Integer, primary_key=True)
    user_id    = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    topic      = db.Column(db.String(150), nullable=False)
    score      = db.Column(db.Integer, nullable=False)
    total      = db.Column(db.Integer, default=5)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id":         self.id,
            "user_id":    self.user_id,
            "topic":      self.topic,
            "score":      self.score,
            "total":      self.total,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M"),
        }

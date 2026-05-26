"""
routes/quiz.py — Quiz generation and score saving

POST /api/quiz/generate  → generate 5 MCQ questions for a topic
POST /api/quiz/save      → save a completed quiz score
GET  /api/quiz/history   → get all quiz attempts for current user
"""

from flask import Blueprint, request, jsonify
from database.db import db
from models.quiz import Quiz
from ai.quiz_generator import generate_quiz
from routes.auth import get_current_user

quiz_bp = Blueprint("quiz", __name__)


# ── Generate quiz ─────────────────────────────────────────────────────────────
@quiz_bp.route("/generate", methods=["POST"])
def generate():
    data       = request.get_json()
    topic      = data.get("topic", "").strip()
    difficulty = data.get("difficulty", "medium").strip()
    num_q      = int(data.get("num_questions", 5))

    if not topic:
        return jsonify({"error": "Topic is required."}), 400

    if difficulty not in ("easy", "medium", "hard"):
        difficulty = "medium"

    num_q = max(3, min(num_q, 10))   # clamp between 3 and 10

    questions = generate_quiz(topic, num_questions=num_q, difficulty=difficulty)
    return jsonify({"topic": topic, "questions": questions, "difficulty": difficulty}), 200



# ── Save quiz score ───────────────────────────────────────────────────────────
@quiz_bp.route("/save", methods=["POST"])
def save_score():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    data  = request.get_json()
    topic = data.get("topic", "General")
    score = data.get("score", 0)
    total = data.get("total", 5)

    quiz_record = Quiz(user_id=user.id, topic=topic, score=score, total=total)
    db.session.add(quiz_record)
    db.session.commit()

    return jsonify(quiz_record.to_dict()), 201


# ── Quiz history ──────────────────────────────────────────────────────────────
@quiz_bp.route("/history", methods=["GET"])
def quiz_history():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    quizzes = Quiz.query.filter_by(user_id=user.id).order_by(Quiz.created_at.desc()).all()
    return jsonify([q.to_dict() for q in quizzes]), 200

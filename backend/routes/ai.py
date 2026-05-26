"""
routes/ai.py — AI endpoints (summarizer + chatbot)

POST /api/ai/summarize  → summarize long notes text
POST /api/ai/chat       → chatbot response
GET  /api/stats         → user dashboard stats (notes count, quiz count)
"""

from flask import Blueprint, request, jsonify
from ai.summarizer import summarize
from ai.chatbot import get_response
from models.note import Note
from models.quiz import Quiz
from routes.auth import get_current_user

ai_bp = Blueprint("ai", __name__)


# ── Summarize notes ───────────────────────────────────────────────────────────
@ai_bp.route("/summarize", methods=["POST"])
def summarize_notes():
    data = request.get_json()
    text = data.get("text", "").strip()

    if not text:
        return jsonify({"error": "Text is required."}), 400

    result = summarize(text, num_sentences=4)
    return jsonify({"summary": result}), 200


# ── Chatbot ───────────────────────────────────────────────────────────────────
@ai_bp.route("/chat", methods=["POST"])
def chat():
    data    = request.get_json()
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"error": "Message is required."}), 400

    reply = get_response(message)
    return jsonify({"reply": reply}), 200


# ── Dashboard stats ───────────────────────────────────────────────────────────
@ai_bp.route("/stats", methods=["GET"])
def stats():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    note_count  = Note.query.filter_by(user_id=user.id).count()
    quiz_count  = Quiz.query.filter_by(user_id=user.id).count()
    quizzes     = Quiz.query.filter_by(user_id=user.id).all()
    avg_score   = 0
    if quizzes:
        avg_score = round(sum(q.score / max(q.total, 1) * 100 for q in quizzes) / len(quizzes), 1)

    # Recent 7 days activity for chart (notes created per day)
    from models.note import Note as NoteModel
    from datetime import datetime, timedelta
    today = datetime.utcnow().date()
    activity = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        count = NoteModel.query.filter(
            NoteModel.user_id == user.id,
            NoteModel.created_at >= datetime.combine(day, datetime.min.time()),
            NoteModel.created_at <  datetime.combine(day + timedelta(days=1), datetime.min.time()),
        ).count()
        activity.append({"date": day.strftime("%a"), "count": count})

    return jsonify({
        "notes_count":  note_count,
        "quizzes_done": quiz_count,
        "avg_score":    avg_score,
        "activity":     activity,
    }), 200

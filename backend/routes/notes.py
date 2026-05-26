"""
routes/notes.py — Notes CRUD endpoints (protected by JWT)

GET    /api/notes        → list all notes for current user
POST   /api/notes        → create a new note
PUT    /api/notes/<id>   → update a note
DELETE /api/notes/<id>   → delete a note
"""

from flask import Blueprint, request, jsonify
from database.db import db
from models.note import Note
from routes.auth import get_current_user

notes_bp = Blueprint("notes", __name__)


def require_auth():
    """Return (user, None) or (None, error_response)."""
    user = get_current_user()
    if not user:
        return None, (jsonify({"error": "Unauthorized"}), 401)
    return user, None


# ── List notes ────────────────────────────────────────────────────────────────
@notes_bp.route("", methods=["GET"])
def get_notes():
    user, err = require_auth()
    if err:
        return err

    # Optional search query parameter: /api/notes?q=search_term
    query = request.args.get("q", "").strip().lower()

    notes = Note.query.filter_by(user_id=user.id).order_by(Note.created_at.desc()).all()

    if query:
        notes = [n for n in notes if query in n.title.lower() or query in n.subject.lower()]

    return jsonify([n.to_dict() for n in notes]), 200


# ── Create note ───────────────────────────────────────────────────────────────
@notes_bp.route("", methods=["POST"])
def create_note():
    user, err = require_auth()
    if err:
        return err

    data    = request.get_json()
    title   = data.get("title", "").strip()
    subject = data.get("subject", "General").strip()
    content = data.get("content", "").strip()

    if not title or not content:
        return jsonify({"error": "Title and content are required."}), 400

    note = Note(user_id=user.id, title=title, subject=subject, content=content)
    db.session.add(note)
    db.session.commit()

    return jsonify(note.to_dict()), 201


# ── Update note ───────────────────────────────────────────────────────────────
@notes_bp.route("/<int:note_id>", methods=["PUT"])
def update_note(note_id):
    user, err = require_auth()
    if err:
        return err

    note = Note.query.filter_by(id=note_id, user_id=user.id).first()
    if not note:
        return jsonify({"error": "Note not found."}), 404

    data = request.get_json()
    note.title   = data.get("title",   note.title).strip()
    note.subject = data.get("subject", note.subject).strip()
    note.content = data.get("content", note.content).strip()

    db.session.commit()
    return jsonify(note.to_dict()), 200


# ── Delete note ───────────────────────────────────────────────────────────────
@notes_bp.route("/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    user, err = require_auth()
    if err:
        return err

    note = Note.query.filter_by(id=note_id, user_id=user.id).first()
    if not note:
        return jsonify({"error": "Note not found."}), 404

    db.session.delete(note)
    db.session.commit()

    return jsonify({"message": "Note deleted."}), 200

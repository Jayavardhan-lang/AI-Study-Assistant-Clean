"""
routes/auth.py — Login and Signup endpoints

POST /api/signup  → register new user
POST /api/login   → authenticate and return JWT token
GET  /api/me      → return current logged-in user info
"""

from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime

from database.db import db
from models.user import User
from config import Config

auth_bp = Blueprint("auth", __name__)


def create_token(user_id: int) -> str:
    """Create a JWT token valid for JWT_EXPIRY_HOURS."""
    payload = {
        "user_id": user_id,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=Config.JWT_EXPIRY_HOURS)
    }
    return jwt.encode(payload, Config.JWT_SECRET_KEY, algorithm="HS256")


def decode_token(token: str):
    """Decode JWT token and return payload or None on failure."""
    try:
        return jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=["HS256"])
    except Exception:
        return None


def get_current_user():
    """Helper: extract user from Authorization header."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ")[1]
    payload = decode_token(token)
    if not payload:
        return None
    return User.query.get(payload["user_id"])


# ── Signup ────────────────────────────────────────────────────────────────────
@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()

    # Basic validation
    name  = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    pwd   = data.get("password", "")

    if not name or not email or not pwd:
        return jsonify({"error": "All fields are required."}), 400

    if len(pwd) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    # Check duplicate email
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered."}), 409

    # Hash the password before storing
    hashed_pwd = generate_password_hash(pwd)

    new_user = User(name=name, email=email, password=hashed_pwd)
    db.session.add(new_user)
    db.session.commit()

    token = create_token(new_user.id)
    return jsonify({"message": "Account created!", "token": token, "user": new_user.to_dict()}), 201


# ── Login ─────────────────────────────────────────────────────────────────────
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email", "").strip().lower()
    pwd   = data.get("password", "")

    if not email or not pwd:
        return jsonify({"error": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(user.password, pwd):
        return jsonify({"error": "Invalid email or password."}), 401

    token = create_token(user.id)
    return jsonify({"message": "Login successful!", "token": token, "user": user.to_dict()}), 200


# ── Get current user ──────────────────────────────────────────────────────────
@auth_bp.route("/me", methods=["GET"])
def me():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify(user.to_dict()), 200

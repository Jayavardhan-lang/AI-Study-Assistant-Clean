"""
app.py — Main Flask application entry point

Run with:  python app.py
API runs at: http://localhost:5000
"""

from flask import Flask
from flask_cors import CORS

from config import Config
from database.db import db

# Import models so SQLAlchemy knows about all tables
from models.user import User      # noqa: F401
from models.note import Note      # noqa: F401
from models.quiz import Quiz      # noqa: F401

# Import route blueprints
from routes.auth  import auth_bp
from routes.notes import notes_bp
from routes.quiz  import quiz_bp
from routes.ai    import ai_bp


def create_app():
    """Application factory — creates and configures the Flask app."""
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS so our React frontend can call the API
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Initialize the database with this app
    db.init_app(app)

    # Register all route blueprints under /api prefix
    app.register_blueprint(auth_bp,  url_prefix="/api")
    app.register_blueprint(notes_bp, url_prefix="/api/notes")
    app.register_blueprint(quiz_bp,  url_prefix="/api/quiz")
    app.register_blueprint(ai_bp,    url_prefix="/api/ai")

    # Create tables if they don't exist yet
    with app.app_context():
        db.create_all()
        print("Database tables created (if not already existing).")

    return app


if __name__ == "__main__":
    app = create_app()
    print("AI Study Assistant backend running at http://localhost:5000")
    app.run(debug=True, port=5000)

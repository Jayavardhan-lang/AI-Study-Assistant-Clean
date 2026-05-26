"""
Temporary script to create a user account directly in the DB.
Run: python create_user.py
"""
from app import create_app
from database.db import db
from models.user import User
from werkzeug.security import generate_password_hash

app = create_app()

with app.app_context():
    email    = "chandra@gmail.com"
    name     = "Chandra"
    password = "chandra123"   # ← default password; change after login

    existing = User.query.filter_by(email=email).first()
    if existing:
        print(f"User '{email}' already exists (id={existing.id}). No action taken.")
    else:
        user = User(
            name=name,
            email=email,
            password=generate_password_hash(password)
        )
        db.session.add(user)
        db.session.commit()
        print(f"✅ User created!")
        print(f"   Email   : {email}")
        print(f"   Password: {password}")
        print(f"   ID      : {user.id}")

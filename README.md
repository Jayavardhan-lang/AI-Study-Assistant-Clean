# 🎓 AI Study Assistant

> A full-stack AI-powered study platform built with **React + Flask + MySQL**

[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://react.dev)
[![Flask](https://img.shields.io/badge/Flask-3.x-green?logo=flask)](https://flask.palletsprojects.com)
[![MySQL](https://img.shields.io/badge/MySQL-8.x-orange?logo=mysql)](https://mysql.com)
[![License](https://img.shields.io/badge/License-MIT-purple)](LICENSE)

---

## 📸 Features

| Feature | Description |
|---|---|
| 📝 **Smart Notes** | Create, edit, delete, and search notes by subject |
| 🤖 **AI Summarizer** | Paste long notes → get a bullet-point summary instantly |
| 🧩 **Quiz Generator** | Enter any topic → get 5 MCQ questions with score tracking |
| 💬 **AI Chat Assistant** | Ask study doubts and get intelligent responses |
| 📊 **Progress Dashboard** | 7-day activity chart, stat cards, quiz history |
| ⏱️ **Pomodoro Timer** | Built-in 25/5 focus timer on the dashboard |
| 🌙 **Dark/Light Mode** | Toggle between dark and light themes |
| 🔐 **Secure Auth** | JWT-based login/signup with bcrypt password hashing |

---

## 🗂️ Project Structure

```
AI Study Assistant/
├── frontend/                   # React (Vite) frontend
│   └── src/
│       ├── components/         # Reusable UI components
│       │   ├── Navbar.jsx      # Public top navigation
│       │   ├── Sidebar.jsx     # Dashboard sidebar navigation
│       │   ├── DashboardCard.jsx  # Stat cards
│       │   ├── QuizCard.jsx    # MCQ question component
│       │   └── ProtectedRoute.jsx # Auth route guard
│       ├── context/
│       │   └── AuthContext.jsx # Global auth state (JWT)
│       ├── pages/
│       │   ├── Home.jsx        # Landing page
│       │   ├── Login.jsx       # Login page
│       │   ├── Signup.jsx      # Signup page
│       │   ├── Dashboard.jsx   # Main dashboard + Pomodoro
│       │   ├── Notes.jsx       # Notes CRUD + AI Summary
│       │   ├── Quiz.jsx        # Quiz generator + scoring
│       │   ├── Chatbot.jsx     # AI chat interface
│       │   └── Profile.jsx     # User profile + quiz history
│       ├── App.jsx             # Routes + theme toggle
│       ├── main.jsx            # React entry point
│       └── index.css           # Global CSS + CSS variables
│
└── backend/                    # Python Flask API
    ├── app.py                  # Flask app factory
    ├── config.py               # DB + JWT configuration
    ├── requirements.txt        # Python dependencies
    ├── models/
    │   ├── user.py             # User SQLAlchemy model
    │   ├── note.py             # Note model
    │   └── quiz.py             # Quiz model
    ├── routes/
    │   ├── auth.py             # /api/login, /api/signup
    │   ├── notes.py            # /api/notes CRUD
    │   ├── quiz.py             # /api/quiz/generate, /api/quiz/save
    │   └── ai.py               # /api/ai/summarize, /api/ai/chat
    ├── ai/
    │   ├── summarizer.py       # Offline extractive summarizer
    │   ├── chatbot.py          # Keyword-based chatbot
    │   └── quiz_generator.py   # MCQ question bank (7 topics)
    └── database/
        ├── db.py               # SQLAlchemy instance
        └── schema.sql          # MySQL setup script
```

---

## ⚙️ Setup Instructions

### Prerequisites

- **Python 3.8+** — [Download](https://python.org)
- **Node.js 18+** — [Download](https://nodejs.org)
- **MySQL 8.x** — [Download](https://dev.mysql.com/downloads/mysql/)

---

### Step 1 — Set up the MySQL Database

Open MySQL Workbench or the command line and run:

```sql
-- Option A: Run the schema file directly
mysql -u root -p < backend/database/schema.sql

-- Option B: Copy-paste the SQL manually
CREATE DATABASE ai_study_assistant;
USE ai_study_assistant;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    subject VARCHAR(100) DEFAULT 'General',
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    topic VARCHAR(150) NOT NULL,
    score INT NOT NULL,
    total INT DEFAULT 5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

### Step 2 — Configure the Backend

Open `backend/config.py` and update your MySQL credentials:

```python
DB_USER     = "root"
DB_PASSWORD = ""        # ← your MySQL root password
DB_NAME     = "ai_study_assistant"
```

---

### Step 3 — Install & Run the Backend

```bash
# Navigate to the backend folder
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start the Flask server
python app.py
```

The API will run at: **http://localhost:5000**

You should see:
```
✅ Database tables created (if not already existing).
🚀 AI Study Assistant backend running at http://localhost:5000
```

---

### Step 4 — Install & Run the Frontend

Open a **new terminal window**:

```bash
# Navigate to the frontend folder
cd frontend

# Install Node dependencies (first time only)
npm install

# Start the development server
npm run dev
```

The app will open at: **http://localhost:5173**

---

## 🔌 API Reference

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/signup` | Register new user | ❌ |
| POST | `/api/login` | Login, get JWT | ❌ |
| GET  | `/api/me` | Get current user | ✅ |
| GET  | `/api/notes` | List user's notes | ✅ |
| POST | `/api/notes` | Create a note | ✅ |
| PUT  | `/api/notes/<id>` | Update a note | ✅ |
| DELETE | `/api/notes/<id>` | Delete a note | ✅ |
| POST | `/api/quiz/generate` | Generate 5 MCQs | ❌ |
| POST | `/api/quiz/save` | Save quiz score | ✅ |
| GET  | `/api/quiz/history` | Get quiz history | ✅ |
| POST | `/api/ai/summarize` | Summarize text | ❌ |
| POST | `/api/ai/chat` | Chatbot response | ❌ |
| GET  | `/api/ai/stats` | Dashboard stats | ✅ |

> **Auth** = Requires `Authorization: Bearer <token>` header

---

## 🤖 AI Features (Offline — No API Key Needed)

This project uses **offline AI logic** — no OpenAI or Gemini API needed!

| Feature | How it works |
|---|---|
| **Summarizer** | Word-frequency scoring (TextRank-style) — picks top 4 sentences |
| **Chatbot** | Keyword matching against a study knowledge base (10+ topics) |
| **Quiz Generator** | Question bank with 7 subjects × 7 questions each |

> Want to upgrade to ChatGPT? Just replace the functions in `ai/summarizer.py`, `ai/chatbot.py` with OpenAI API calls.

---

## 🎯 Supported Quiz Topics

- Python
- Mathematics
- Physics
- Chemistry
- Biology
- History
- Geography
- *(Generic fallback for any other topic)*

---

## 🛠️ Tech Stack Details

```
Frontend:  React 18 + Vite, React Router v6, Axios, Chart.js
Backend:   Flask 3.x, Flask-CORS, Flask-SQLAlchemy, PyJWT
Database:  MySQL 8.x (via PyMySQL)
Auth:      JWT tokens + bcrypt password hashing (Werkzeug)
Styling:   Vanilla CSS with CSS Variables (dark/light mode)
Fonts:     Inter (Google Fonts)
```

---

## 🚀 Deployment

### Frontend (Vercel / Netlify)

```bash
cd frontend
npm run build
# Upload the dist/ folder to Vercel or Netlify
```

### Backend (Heroku / Railway / Render)

```bash
# Add a Procfile:
echo "web: python app.py" > Procfile

# Update config.py to use environment variables:
# DB_PASSWORD = os.environ.get("DB_PASSWORD", "")
```

---

## 📝 License

MIT License — free to use for personal and educational projects.

---

## 👨‍💻 Author

Built as a portfolio project demonstrating full-stack development with React, Flask, and MySQL.

**Skills demonstrated:**
- React hooks (useState, useEffect, useRef, useContext)
- REST API design with Flask Blueprints
- MySQL database with SQLAlchemy ORM
- JWT authentication
- React Router v6 protected routes
- Chart.js data visualization
- Responsive CSS with CSS Variables
- Offline AI algorithms (NLP)

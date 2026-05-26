# AI Study Assistant — Full-Stack Implementation Plan

A complete beginner-friendly full-stack web application for students to manage notes, generate quizzes, chat with an AI assistant, and track study progress.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router v6, Axios, Chart.js |
| Backend | Python Flask, Flask-CORS, Flask-SQLAlchemy, PyJWT |
| Database | MySQL (via PyMySQL / mysql-connector-python) |
| Styling | Vanilla CSS with CSS variables (dark/light mode) |

---

## User Review Required

> [!IMPORTANT]
> **No real AI API** will be used. The AI Summary, Chatbot, and Quiz Generator will use smart rule-based Python logic (keyword extraction, pattern matching) that works offline. This keeps the project beginner-friendly and cost-free. You can later swap these for OpenAI / Gemini calls.

> [!WARNING]
> **MySQL must be running locally** on your machine. During setup, you will need to create a database named `ai_study_assistant`. Full SQL setup script will be provided.

> [!NOTE]
> Passwords are hashed using `werkzeug.security` (bcrypt-style). JWT tokens are used for session management — stored in `localStorage` on the frontend.

---

## Open Questions

> [!IMPORTANT]
> Please confirm before I begin:
> 1. What MySQL username/password should I use in the config? (default: `root` / empty password — I'll use this unless you specify otherwise)
> 2. Do you want a **Pomodoro Timer** and **Dark/Light mode toggle** included? (I'll include both since you listed them as optional extras)

---

## Proposed Changes

### Frontend — Vite + React

#### [NEW] Project scaffold via `npm create vite@latest`

**Directory:** `c:\Users\yelig\OneDrive\Desktop\AI Study Assistant\frontend\`

#### [NEW] `src/App.jsx`
Main router — wraps all routes with `<BrowserRouter>`, handles protected routes.

#### [NEW] `src/index.css`
Global CSS with CSS variables for dark/light mode, glassmorphism cards, gradient backgrounds, custom fonts (Inter from Google Fonts).

#### [NEW] `src/context/AuthContext.jsx`
Global auth state — provides `user`, `token`, `login()`, `logout()` to all components via React Context.

---

**Components (`src/components/`)**

#### [NEW] `Navbar.jsx`
Top navigation bar with logo, dark/light mode toggle, and user avatar.

#### [NEW] `Sidebar.jsx`
Left sidebar with navigation links (Dashboard, Notes, Quiz, Chat, Profile). Collapsible on mobile.

#### [NEW] `DashboardCard.jsx`
Reusable stat card component (icon + label + count).

#### [NEW] `QuizCard.jsx`
Reusable MCQ card with options, selection highlight, and answer reveal.

#### [NEW] `ProtectedRoute.jsx`
HOC that redirects unauthenticated users to `/login`.

---

**Pages (`src/pages/`)**

#### [NEW] `Home.jsx`
- Hero section with gradient background
- Feature cards (Notes, Quiz, AI Chat, Progress)
- "Get Started" CTA button
- Responsive navbar

#### [NEW] `Login.jsx`
- Email + password form
- Axios POST to `/api/login`
- Stores JWT in `localStorage`
- Redirects to `/dashboard`

#### [NEW] `Signup.jsx`
- Name + email + password form
- Axios POST to `/api/signup`
- Auto-login after registration

#### [NEW] `Dashboard.jsx`
- Welcome message with username
- Stat cards (notes count, quizzes done, streak)
- Line chart (study activity) using Chart.js
- Pomodoro timer widget
- Recent notes preview

#### [NEW] `Notes.jsx`
- Add / Edit / Delete notes (CRUD)
- Search/filter by title or subject
- Each note: title, subject, content, created date
- AI Summarize button per note

#### [NEW] `Quiz.jsx`
- Topic input field
- Backend generates 5 MCQ questions
- Interactive selection + score reveal
- Save score to DB

#### [NEW] `Chatbot.jsx`
- Chat bubble UI (user right, AI left)
- Scrollable message area
- Send on Enter or button click
- AI response from backend

#### [NEW] `Profile.jsx`
- User info (name, email, joined date)
- Stats: total notes, total quizzes
- Edit name functionality

---

### Backend — Flask

**Directory:** `c:\Users\yelig\OneDrive\Desktop\AI Study Assistant\backend\`

#### [NEW] `app.py`
Flask app factory — registers blueprints, configures CORS, DB connection.

#### [NEW] `config.py`
Database URI, JWT secret, debug mode settings.

#### [NEW] `requirements.txt`
```
flask
flask-cors
flask-sqlalchemy
pymysql
pyjwt
werkzeug
```

#### [NEW] `database/db.py`
SQLAlchemy instance and MySQL connection helper.

#### [NEW] `models/user.py`
User model (id, name, email, password_hash, created_at).

#### [NEW] `models/note.py`
Note model (id, user_id, title, subject, content, created_at).

#### [NEW] `models/quiz.py`
Quiz model (id, user_id, topic, score, created_at).

#### [NEW] `routes/auth.py`
- `POST /api/signup` — register user, hash password
- `POST /api/login` — verify password, return JWT

#### [NEW] `routes/notes.py`
- `GET /api/notes` — list user's notes
- `POST /api/notes` — create note
- `PUT /api/notes/<id>` — update note
- `DELETE /api/notes/<id>` — delete note

#### [NEW] `routes/quiz.py`
- `POST /api/quiz/generate` — generate 5 MCQs for a topic
- `POST /api/quiz/save` — save quiz score

#### [NEW] `routes/ai.py`
- `POST /api/ai/summarize` — summarize pasted notes
- `POST /api/ai/chat` — chatbot response

#### [NEW] `ai/summarizer.py`
Rule-based summarizer: extracts key sentences based on word frequency (TextRank-lite logic).

#### [NEW] `ai/chatbot.py`
Keyword-matching chatbot with study-domain responses (math, science, history, etc.)

#### [NEW] `ai/quiz_generator.py`
Topic-based static MCQ bank (20+ topics) with randomized question selection.

---

### Database — MySQL

#### [NEW] `database/schema.sql`
```sql
CREATE DATABASE IF NOT EXISTS ai_study_assistant;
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
    subject VARCHAR(100),
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    topic VARCHAR(150) NOT NULL,
    score INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

### Documentation

#### [NEW] `README.md`
- Project overview + screenshot placeholder
- Full setup instructions (MySQL, backend, frontend)
- All installation commands
- API reference table
- Folder structure
- How to run locally

---

## Verification Plan

### Automated (via Browser)
After building, I will open the browser and verify:
1. Home page loads with hero and features
2. Signup creates a user (check DB)
3. Login returns token and redirects to Dashboard
4. Notes CRUD works end-to-end
5. Quiz generates questions and records score
6. AI Chat returns a response
7. Summarizer produces output
8. Profile page shows correct user stats

### Manual Steps for User
1. Install MySQL and create database using provided schema
2. `pip install -r requirements.txt` in `/backend`
3. `npm install && npm run dev` in `/frontend`
4. Update `config.py` with your MySQL credentials

---

## Build Order

1. ✅ Scaffold Vite React app (frontend)
2. ✅ Create Flask backend structure
3. ✅ Write MySQL schema + models
4. ✅ Build auth APIs + frontend Login/Signup
5. ✅ Build Notes APIs + Notes page
6. ✅ Build AI logic (summarizer, chatbot, quiz gen)
7. ✅ Build Quiz + Chatbot pages
8. ✅ Build Dashboard with charts
9. ✅ Build Profile page
10. ✅ Polish CSS (glassmorphism, dark mode, responsive)
11. ✅ Write README.md
12. ✅ Browser verify all flows

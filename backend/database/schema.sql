-- ============================================================
-- AI Study Assistant — MySQL Database Setup Script
-- Run this in MySQL Workbench or mysql command line:
--   mysql -u root -p < schema.sql
-- ============================================================

-- Create the database
CREATE DATABASE IF NOT EXISTS ai_study_assistant
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ai_study_assistant;

-- ── Users table ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100)  NOT NULL,
    email      VARCHAR(150)  UNIQUE NOT NULL,
    password   VARCHAR(255)  NOT NULL,    -- bcrypt hash
    created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ── Notes table ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notes (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT           NOT NULL,
    title      VARCHAR(200)  NOT NULL,
    subject    VARCHAR(100)  DEFAULT 'General',
    content    TEXT          NOT NULL,
    created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Quizzes table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quizzes (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT           NOT NULL,
    topic      VARCHAR(150)  NOT NULL,
    score      INT           NOT NULL,
    total      INT           DEFAULT 5,
    created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Sample data (optional — for testing) ──────────────────────
-- INSERT INTO users (name, email, password) VALUES
--   ('Test Student', 'test@example.com', 'hashed_password_here');

-- ── Verify tables ─────────────────────────────────────────────
SHOW TABLES;

-- ✅ Done! Start Flask backend: python app.py

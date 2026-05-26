/**
 * pages/Quiz.jsx — Advanced AI Quiz Generator
 *
 * Features:
 * - AI-generated unique questions every time (via Groq/Llama)
 * - Difficulty selector (Easy / Medium / Hard)
 * - Question count selector (5 / 7 / 10)
 * - Countdown timer per quiz
 * - Live progress bar
 * - Per-question explanations after submit
 * - Animated result breakdown with score ring
 * - Quiz history log
 */

import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import QuizCard from "../components/QuizCard";
import { useAuth } from "../context/AuthContext";
import "./Quiz.css";

const SUGGESTED_TOPICS = [
  "Python", "Mathematics", "Physics", "Chemistry",
  "Biology", "History", "Geography", "Machine Learning",
  "World Literature", "Economics",
];

const DIFFICULTY_CONFIG = {
  easy:   { label: "Easy",   emoji: "🟢", color: "#10b981", time: 90  },
  medium: { label: "Medium", emoji: "🟡", color: "#f59e0b", time: 60  },
  hard:   { label: "Hard",   emoji: "🔴", color: "#ef4444", time: 40  },
};

function Quiz() {
  const { API_URL } = useAuth();

  // ── Config state ─────────────────────────────────────────────────────────
  const [topic,       setTopic]       = useState("");
  const [difficulty,  setDifficulty]  = useState("medium");
  const [numQuestions,setNumQuestions]= useState(5);

  // ── Quiz state ────────────────────────────────────────────────────────────
  const [questions,  setQuestions]  = useState([]);
  const [selected,   setSelected]   = useState({});
  const [revealed,   setRevealed]   = useState(false);
  const [score,      setScore]      = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [saved,      setSaved]      = useState(false);
  const [error,      setError]      = useState("");

  // ── Timer ─────────────────────────────────────────────────────────────────
  const [timeLeft,   setTimeLeft]   = useState(0);
  const [timerActive,setTimerActive]= useState(false);
  const timerRef = useRef(null);

  // ── History ───────────────────────────────────────────────────────────────
  const [history,    setHistory]    = useState([]);
  const [showHistory,setShowHistory]= useState(false);

  // Load quiz history on mount
  useEffect(() => {
    axios.get(`${API_URL}/quiz/history`)
      .then(r => setHistory(r.data))
      .catch(() => {});
  }, [API_URL, saved]);

  // ── Timer logic ───────────────────────────────────────────────────────────
  const startTimer = useCallback((seconds) => {
    setTimeLeft(seconds);
    setTimerActive(true);
  }, []);

  useEffect(() => {
    if (!timerActive) return;
    if (timeLeft <= 0) {
      setTimerActive(false);
      if (questions.length > 0 && !revealed) handleAutoSubmit();
      return;
    }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, timerActive]);

  const stopTimer = () => {
    setTimerActive(false);
    clearTimeout(timerRef.current);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const maxTime = DIFFICULTY_CONFIG[difficulty].time * numQuestions;

  // ── Generate quiz ─────────────────────────────────────────────────────────
  const handleGenerate = async (topicOverride, diffOverride) => {
    const t = (topicOverride || topic).trim();
    const d = diffOverride || difficulty;
    if (!t) { setError("Please enter a topic."); return; }

    setError("");
    setLoading(true);
    setQuestions([]);
    setSelected({});
    setRevealed(false);
    setScore(null);
    setSaved(false);
    stopTimer();

    try {
      const res = await axios.post(`${API_URL}/quiz/generate`, {
        topic: t,
        difficulty: d,
        num_questions: numQuestions,
      });
      setQuestions(res.data.questions);
      if (topicOverride) setTopic(topicOverride);
      if (diffOverride)  setDifficulty(diffOverride);

      // Start timer after questions load
      const totalTime = DIFFICULTY_CONFIG[d].time * res.data.questions.length;
      startTimer(totalTime);
    } catch {
      setError("Failed to generate quiz. Please check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // ── Select option ─────────────────────────────────────────────────────────
  const handleSelect = (qIndex, optIndex) => {
    if (revealed) return;
    setSelected(prev => ({ ...prev, [qIndex]: optIndex }));
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const submitQuiz = async (autoFill = false) => {
    stopTimer();
    let finalSelected = selected;

    if (autoFill) {
      // Auto-fill unanswered questions with -1 (wrong)
      const filled = { ...selected };
      questions.forEach((_, i) => { if (filled[i] === undefined) filled[i] = -1; });
      finalSelected = filled;
      setSelected(filled);
    }

    setRevealed(true);
    let correct = 0;
    questions.forEach((q, i) => { if (finalSelected[i] === q.answer) correct++; });
    setScore(correct);

    try {
      await axios.post(`${API_URL}/quiz/save`, {
        topic, score: correct, total: questions.length,
      });
      setSaved(true);
    } catch { /* non-critical */ }
  };

  const handleSubmit = () => {
    if (Object.keys(selected).length < questions.length) {
      setError(`Please answer all ${questions.length} questions before submitting.`);
      return;
    }
    setError("");
    submitQuiz(false);
  };

  const handleAutoSubmit = () => submitQuiz(true);

  // ── Retry ─────────────────────────────────────────────────────────────────
  const handleRetry    = () => handleGenerate(topic, difficulty);
  const handleNewTopic = () => {
    setQuestions([]); setTopic(""); setScore(null);
    setRevealed(false); setSelected({}); stopTimer();
  };

  // ── Derived values ────────────────────────────────────────────────────────
  const answeredCount = Object.keys(selected).length;
  const progressPct   = questions.length ? (answeredCount / questions.length) * 100 : 0;
  const percentage    = score !== null ? Math.round((score / questions.length) * 100) : 0;
  const resultEmoji   = percentage === 100 ? "🏆" : percentage >= 80 ? "🎉" : percentage >= 60 ? "📚" : "💪";
  const timerPct      = maxTime > 0 ? (timeLeft / maxTime) * 100 : 0;
  const timerDanger   = timeLeft <= 30;

  const diffCfg = DIFFICULTY_CONFIG[difficulty];

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <div className="page-header">
          <h1>🧩 AI Quiz Generator</h1>
          <p>AI-powered MCQ quizzes — unique questions every time, on any topic.</p>
        </div>

        {/* ── Config Card ─────────────────────────────────────────────── */}
        {questions.length === 0 && !loading && (
          <div className="quiz-config glass-card">
            {/* Topic Input */}
            <div className="quiz-input-row">
              <input
                type="text"
                placeholder="Enter any topic (e.g. Quantum Physics, React Hooks, World War II...)"
                value={topic}
                onChange={e => { setTopic(e.target.value); setError(""); }}
                onKeyDown={e => e.key === "Enter" && handleGenerate()}
                className="quiz-topic-input"
                id="quiz-topic-input"
              />
              <button
                className="btn btn-primary quiz-gen-btn"
                onClick={() => handleGenerate()}
                id="generate-quiz-btn"
              >
                ⚡ Generate Quiz
              </button>
            </div>

            {/* Difficulty */}
            <div className="quiz-settings-row">
              <div className="quiz-setting-group">
                <span className="quiz-setting-label">Difficulty</span>
                <div className="quiz-difficulty-btns">
                  {Object.entries(DIFFICULTY_CONFIG).map(([key, cfg]) => (
                    <button
                      key={key}
                      className={`diff-btn ${difficulty === key ? "diff-btn--active" : ""}`}
                      style={difficulty === key ? { borderColor: cfg.color, color: cfg.color, background: cfg.color + "20" } : {}}
                      onClick={() => setDifficulty(key)}
                      id={`diff-${key}`}
                    >
                      {cfg.emoji} {cfg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="quiz-setting-group">
                <span className="quiz-setting-label">Questions</span>
                <div className="quiz-count-btns">
                  {[5, 7, 10].map(n => (
                    <button
                      key={n}
                      className={`count-btn ${numQuestions === n ? "count-btn--active" : ""}`}
                      onClick={() => setNumQuestions(n)}
                      id={`count-${n}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Suggested Topics */}
            <div className="quiz-suggestions">
              <span className="quiz-suggestions-label">Quick Start: </span>
              {SUGGESTED_TOPICS.map(t => (
                <button
                  key={t}
                  className="quiz-suggestion-chip"
                  onClick={() => handleGenerate(t)}
                  id={`topic-chip-${t.toLowerCase().replace(/\s+/g,"-")}`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* History toggle */}
            {history.length > 0 && (
              <button
                className="quiz-history-toggle"
                onClick={() => setShowHistory(v => !v)}
              >
                {showHistory ? "▲ Hide History" : `▼ Past Quizzes (${history.length})`}
              </button>
            )}

            {showHistory && (
              <div className="quiz-history">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Topic</th>
                      <th>Score</th>
                      <th>%</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 10).map((h, i) => {
                      const pct = Math.round((h.score / h.total) * 100);
                      return (
                        <tr key={i}>
                          <td>{h.topic}</td>
                          <td>{h.score}/{h.total}</td>
                          <td>
                            <span className={`history-pct ${pct >= 80 ? "good" : pct >= 60 ? "avg" : "poor"}`}>
                              {pct}%
                            </span>
                          </td>
                          <td>{new Date(h.created_at).toLocaleDateString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {/* ── Loading ──────────────────────────────────────────────────── */}
        {loading && (
          <div className="quiz-loading glass-card">
            <div className="quiz-loading-spinner" />
            <p>🤖 AI is generating unique {difficulty} questions on <strong>{topic}</strong>…</p>
          </div>
        )}

        {/* ── Active Quiz ───────────────────────────────────────────────── */}
        {questions.length > 0 && (
          <div className="quiz-active">
            {/* Quiz Header Bar */}
            <div className="quiz-header-bar glass-card">
              <div className="quiz-header-left">
                <h3>📋 {topic}</h3>
                <span className="quiz-diff-badge" style={{ color: diffCfg.color, borderColor: diffCfg.color }}>
                  {diffCfg.emoji} {diffCfg.label}
                </span>
              </div>

              <div className="quiz-header-right">
                {/* Progress */}
                {!revealed && (
                  <div className="quiz-progress-wrap">
                    <span className="quiz-answered-label">{answeredCount}/{questions.length}</span>
                    <div className="quiz-progress-bar">
                      <div className="quiz-progress-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>
                )}

                {/* Timer */}
                {timerActive && !revealed && (
                  <div className={`quiz-timer ${timerDanger ? "quiz-timer--danger" : ""}`}>
                    ⏱ {formatTime(timeLeft)}
                    <div className="quiz-timer-bar">
                      <div
                        className="quiz-timer-fill"
                        style={{
                          width: `${timerPct}%`,
                          background: timerDanger ? "#ef4444" : diffCfg.color,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Questions */}
            <div className="quiz-questions">
              {questions.map((q, i) => (
                <QuizCard
                  key={i}
                  question={q}
                  index={i}
                  selected={selected[i] ?? null}
                  revealed={revealed}
                  onSelect={optIdx => handleSelect(i, optIdx)}
                />
              ))}
            </div>

            {/* Submit button */}
            {!revealed && (
              <div className="quiz-submit-wrap">
                {error && <div className="alert alert-error" style={{marginBottom:"12px"}}>{error}</div>}
                <button
                  className="btn btn-primary quiz-submit-btn"
                  onClick={handleSubmit}
                  id="submit-quiz-btn"
                >
                  Submit Quiz → ({answeredCount}/{questions.length} answered)
                </button>
              </div>
            )}

            {/* Result Card */}
            {revealed && score !== null && (
              <div className="quiz-result glass-card">
                <div className="quiz-result-top">
                  <div className="quiz-result-emoji">{resultEmoji}</div>
                  <div className="quiz-result-ring">
                    <svg viewBox="0 0 120 120" className="result-ring-svg">
                      <circle cx="60" cy="60" r="50" className="ring-bg" />
                      <circle
                        cx="60" cy="60" r="50"
                        className="ring-fill"
                        style={{
                          strokeDasharray: `${2 * Math.PI * 50}`,
                          strokeDashoffset: `${2 * Math.PI * 50 * (1 - percentage / 100)}`,
                          stroke: percentage >= 80 ? "#10b981" : percentage >= 60 ? "#f59e0b" : "#ef4444",
                        }}
                      />
                    </svg>
                    <div className="ring-label">
                      <span className="ring-pct">{percentage}%</span>
                      <span className="ring-score">{score}/{questions.length}</span>
                    </div>
                  </div>
                </div>

                <p className="quiz-result-msg">
                  {percentage === 100 ? "🌟 Perfect score! Absolutely outstanding!" :
                   percentage >= 80   ? "💪 Excellent work! You really know this topic!" :
                   percentage >= 60   ? "👍 Good job! Review the missed questions below." :
                                        "📖 Keep studying! Practice makes perfect."}
                </p>

                {saved && <p className="quiz-saved">✅ Score saved to your profile!</p>}

                <div className="quiz-result-actions">
                  <button className="btn btn-primary" onClick={handleRetry} id="retry-quiz-btn">
                    🔄 Try Again (New Questions)
                  </button>
                  <button className="btn btn-secondary" onClick={handleNewTopic}>
                    🆕 New Topic
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Quiz;

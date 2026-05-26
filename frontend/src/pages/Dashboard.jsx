/**
 * pages/Dashboard.jsx — Advanced Dashboard
 *
 * Features:
 * - Animated count-up stat cards with mini progress rings
 * - 7-day area chart (notes) + bar chart (quizzes) via Chart.js
 * - Advanced Pomodoro with SVG ring progress & custom durations
 * - Quick actions panel
 * - AI Study Tip of the Day (from Groq)
 * - Recent notes + recent quiz results side by side
 * - Motivational streak banner
 */

import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  PointElement, LineElement,
  BarElement,
  Title, Tooltip, Filler, Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

ChartJS.register(
  CategoryScale, LinearScale,
  PointElement, LineElement,
  BarElement,
  Title, Tooltip, Filler, Legend
);

// ── Pomodoro Presets ─────────────────────────────────────────────────────────
const POMO_PRESETS = [
  { label: "25/5",  work: 25 * 60, brk: 5  * 60 },
  { label: "50/10", work: 50 * 60, brk: 10 * 60 },
  { label: "15/3",  work: 15 * 60, brk: 3  * 60 },
];

// ── Study Tips ───────────────────────────────────────────────────────────────
const TIPS = [
  "🧠 Use spaced repetition — review material at increasing intervals for long-term retention.",
  "✍️ The Feynman Technique: explain a concept in simple words to truly understand it.",
  "🍅 Pomodoro method: 25 min focused work + 5 min break = peak productivity.",
  "🌙 Sleep is crucial — your brain consolidates memories during deep sleep.",
  "🎯 Active recall beats re-reading. Quiz yourself instead of highlighting.",
  "📊 Interleaving topics during study helps strengthen long-term memory.",
  "💧 Staying hydrated improves focus by up to 20%. Drink water while studying.",
  "🎵 Ambient or lo-fi music can boost concentration for some learners.",
];

// ── Count-up hook ─────────────────────────────────────────────────────────────
function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!target) return;
    const numTarget = parseFloat(target) || 0;
    const start = performance.now();
    const frame = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(ease * numTarget * 10) / 10);
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, [target, duration]);
  return count;
}

// ── Stat Card with Mini Ring ──────────────────────────────────────────────────
function StatCard({ icon, label, rawValue, displayValue, color, sub, ringPct = 0 }) {
  const animated = useCountUp(
    typeof rawValue === "number" ? rawValue : parseFloat(rawValue) || 0
  );

  const r = 22, circ = 2 * Math.PI * r;
  const dash = circ - (ringPct / 100) * circ;

  const colorMap = {
    purple: { text: "#818cf8", bg: "rgba(99,102,241,0.15)",  ring: "#818cf8" },
    green:  { text: "#34d399", bg: "rgba(16,185,129,0.15)",  ring: "#34d399" },
    orange: { text: "#fbbf24", bg: "rgba(245,158,11,0.15)",  ring: "#fbbf24" },
    pink:   { text: "#f472b6", bg: "rgba(236,72,153,0.15)",  ring: "#f472b6" },
    blue:   { text: "#60a5fa", bg: "rgba(96,165,250,0.15)",  ring: "#60a5fa" },
  };
  const c = colorMap[color] || colorMap.purple;

  return (
    <div className="stat-card glass-card">
      <div className="stat-card-icon" style={{ background: c.bg }}>{icon}</div>
      <div className="stat-card-body">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-value" style={{ color: c.text }}>
          {typeof rawValue === "number"
            ? (displayValue?.includes("%") ? `${animated}%` : animated)
            : displayValue}
        </span>
        {sub && <span className="stat-card-sub">{sub}</span>}
      </div>
      <svg className="stat-ring" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={r} className="stat-ring-bg" />
        <circle
          cx="28" cy="28" r={r}
          className="stat-ring-fill"
          style={{ stroke: c.ring, strokeDasharray: circ, strokeDashoffset: dash }}
        />
      </svg>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
function Dashboard() {
  const { user, API_URL } = useAuth();

  const [stats,   setStats]   = useState(null);
  const [notes,   setNotes]   = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tip]               = useState(TIPS[Math.floor(Math.random() * TIPS.length)]);

  // Pomodoro
  const [presetIdx,    setPresetIdx]    = useState(0);
  const [timeLeft,     setTimeLeft]     = useState(POMO_PRESETS[0].work);
  const [isRunning,    setIsRunning]    = useState(false);
  const [isWorkPhase,  setIsWorkPhase]  = useState(true);
  const [sessions,     setSessions]     = useState(0);
  const timerRef = useRef(null);

  const preset  = POMO_PRESETS[presetIdx];
  const maxTime = isWorkPhase ? preset.work : preset.brk;
  const pomoPct = ((maxTime - timeLeft) / maxTime) * 100;
  const pomoR   = 54, pomoCirc = 2 * Math.PI * pomoR;
  const pomoDash = pomoCirc - (pomoPct / 100) * pomoCirc;

  // ── Fetch data ─────────────────────────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      axios.get(`${API_URL}/ai/stats`),
      axios.get(`${API_URL}/notes`),
      axios.get(`${API_URL}/quiz/history`),
    ])
      .then(([s, n, q]) => {
        setStats(s.data);
        setNotes(n.data.slice(0, 4));
        setHistory(q.data.slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [API_URL]);

  // ── Pomodoro logic ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isRunning) { clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsWorkPhase(w => {
            if (w) setSessions(s => s + 1);
            return !w;
          });
          return isWorkPhase ? preset.brk : preset.work;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [isRunning, isWorkPhase, preset]);

  const toggleTimer = () => setIsRunning(r => !r);
  const resetTimer  = () => {
    setIsRunning(false);
    setIsWorkPhase(true);
    setTimeLeft(preset.work);
  };
  const changePreset = (idx) => {
    setPresetIdx(idx);
    setIsRunning(false);
    setIsWorkPhase(true);
    setTimeLeft(POMO_PRESETS[idx].work);
  };

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2,"0")}:${String(s % 60).padStart(2,"0")}`;

  // ── Chart configs ──────────────────────────────────────────────────────────
  const labels = stats?.activity?.map(d => d.date) || [];
  const noteCounts = stats?.activity?.map(d => d.count) || [];

  const lineData = {
    labels,
    datasets: [{
      label: "Notes Added",
      data: noteCounts,
      fill: true,
      backgroundColor: "rgba(99,102,241,0.12)",
      borderColor: "#818cf8",
      borderWidth: 2.5,
      pointBackgroundColor: "#818cf8",
      pointRadius: 5,
      pointHoverRadius: 7,
      tension: 0.45,
    }],
  };

  const quizScores = history.slice().reverse().map(h => Math.round((h.score / h.total) * 100));
  const quizLabels = history.slice().reverse().map(h => h.topic.slice(0, 8));

  const barData = {
    labels: quizLabels.length ? quizLabels : ["No data"],
    datasets: [{
      label: "Quiz Score %",
      data: quizScores.length ? quizScores : [0],
      backgroundColor: quizScores.map(s =>
        s >= 80 ? "rgba(52,211,153,0.7)" :
        s >= 60 ? "rgba(251,191,36,0.7)" :
                  "rgba(248,113,113,0.7)"
      ),
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const chartOpts = (yMax) => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#64748b", font: { size: 11 } } },
      y: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#64748b", stepSize: 1 }, beginAtZero: true, max: yMax },
    },
  });

  // ── Greeting ───────────────────────────────────────────────────────────────
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const greetEmoji = hour < 12 ? "🌅" : hour < 17 ? "☀️" : "🌙";

  const avgScore = stats?.avg_score ?? 0;

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content dash-main">

        {/* ── Hero Header ──────────────────────────────────────────────────── */}
        <div className="dash-hero glass-card">
          <div className="dash-hero-left">
            <div className="dash-greeting-badge">{greetEmoji} {greeting}</div>
            <h1 className="dash-hero-name">Welcome back, <span>{user?.name?.split(" ")[0] || "Scholar"}</span>! 👋</h1>
            <p className="dash-hero-sub">Ready to level up your studies today? You're doing great!</p>
            <div className="dash-hero-actions">
              <Link to="/notes"  className="btn btn-primary"   id="dash-new-note-btn">📝 New Note</Link>
              <Link to="/quiz"   className="btn btn-secondary" id="dash-take-quiz-btn">🧩 Take Quiz</Link>
              <Link to="/chatbot" className="btn btn-secondary" id="dash-ask-ai-btn">🤖 Ask AI</Link>
            </div>
          </div>
          <div className="dash-hero-right">
            <div className="dash-hero-date">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
            </div>
            <div className="dash-tip">
              <div className="dash-tip-label">💡 Study Tip</div>
              <p className="dash-tip-text">{tip}</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="dash-loading">
            <div className="dash-spinner" />
            <p>Loading your study overview…</p>
          </div>
        ) : (
          <>
            {/* ── Stat Cards ───────────────────────────────────────────────── */}
            <div className="dash-stats-grid">
              <StatCard
                icon="📝" label="Total Notes" color="purple"
                rawValue={stats?.notes_count ?? 0}
                displayValue={String(stats?.notes_count ?? 0)}
                sub="All time"
                ringPct={Math.min((stats?.notes_count ?? 0) * 10, 100)}
              />
              <StatCard
                icon="🧩" label="Quizzes Done" color="green"
                rawValue={stats?.quizzes_done ?? 0}
                displayValue={String(stats?.quizzes_done ?? 0)}
                sub="Completed"
                ringPct={Math.min((stats?.quizzes_done ?? 0) * 10, 100)}
              />
              <StatCard
                icon="🎯" label="Avg Quiz Score" color="orange"
                rawValue={avgScore}
                displayValue={`${avgScore}%`}
                sub={avgScore >= 80 ? "Excellent!" : avgScore >= 60 ? "Good job!" : "Keep going!"}
                ringPct={avgScore}
              />
              <StatCard
                icon="🏆" label="Sessions Today" color="pink"
                rawValue={sessions}
                displayValue={String(sessions)}
                sub="Pomodoros done"
                ringPct={Math.min(sessions * 20, 100)}
              />
              <StatCard
                icon="📈" label="7-Day Notes" color="blue"
                rawValue={noteCounts.reduce((a, b) => a + b, 0)}
                displayValue={String(noteCounts.reduce((a, b) => a + b, 0))}
                sub="This week"
                ringPct={Math.min(noteCounts.reduce((a, b) => a + b, 0) * 10, 100)}
              />
            </div>

            {/* ── Charts Row ───────────────────────────────────────────────── */}
            <div className="dash-charts-row">
              <div className="glass-card dash-chart-card">
                <div className="dash-chart-header">
                  <div>
                    <h3 className="dash-section-title">📈 7-Day Study Activity</h3>
                    <p className="dash-section-sub">Notes created per day this week</p>
                  </div>
                  <div className="dash-chart-total">
                    {noteCounts.reduce((a, b) => a + b, 0)}
                    <span>notes</span>
                  </div>
                </div>
                <div className="chart-wrapper">
                  <Line data={lineData} options={chartOpts(undefined)} />
                </div>
              </div>

              <div className="glass-card dash-chart-card">
                <div className="dash-chart-header">
                  <div>
                    <h3 className="dash-section-title">🧩 Quiz Performance</h3>
                    <p className="dash-section-sub">Last {history.length} quiz scores</p>
                  </div>
                  <div className="dash-chart-total">
                    {avgScore}%
                    <span>avg</span>
                  </div>
                </div>
                <div className="chart-wrapper">
                  <Bar data={barData} options={chartOpts(100)} />
                </div>
              </div>
            </div>

            {/* ── Bottom Row: Pomodoro + Recent Notes + Quiz History ───────── */}
            <div className="dash-bottom-row">

              {/* Pomodoro */}
              <div className="glass-card pomodoro-card">
                <h3 className="dash-section-title">⏱️ Pomodoro Timer</h3>

                {/* Preset buttons */}
                <div className="pomo-presets">
                  {POMO_PRESETS.map((p, i) => (
                    <button
                      key={p.label}
                      className={`pomo-preset-btn ${presetIdx === i ? "active" : ""}`}
                      onClick={() => changePreset(i)}
                      id={`pomo-preset-${i}`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* Ring */}
                <div className="pomo-ring-wrap">
                  <svg viewBox="0 0 128 128" className="pomo-ring-svg">
                    <circle cx="64" cy="64" r={pomoR} className="pomo-ring-bg" />
                    <circle
                      cx="64" cy="64" r={pomoR}
                      className="pomo-ring-fill"
                      style={{
                        strokeDasharray: pomoCirc,
                        strokeDashoffset: pomoDash,
                        stroke: isWorkPhase ? "#818cf8" : "#34d399",
                        transition: "stroke-dashoffset 1s linear, stroke 0.5s",
                      }}
                    />
                  </svg>
                  <div className="pomo-ring-label">
                    <span className="pomo-time">{fmt(timeLeft)}</span>
                    <span className="pomo-phase-label">{isWorkPhase ? "Focus" : "Break"}</span>
                  </div>
                </div>

                <div className="pomo-session-count">
                  {Array.from({ length: Math.min(sessions, 8) }).map((_, i) => (
                    <span key={i} className="pomo-dot pomo-dot--done" />
                  ))}
                  {sessions < 8 && <span className="pomo-dot pomo-dot--empty" />}
                </div>
                <p className="pomo-sessions-text">{sessions} session{sessions !== 1 ? "s" : ""} completed</p>

                <div className="pomo-controls">
                  <button className="btn btn-primary" onClick={toggleTimer} id="pomo-toggle-btn">
                    {isRunning ? "⏸ Pause" : "▶ Start"}
                  </button>
                  <button className="btn btn-secondary" onClick={resetTimer} id="pomo-reset-btn">
                    ↺ Reset
                  </button>
                </div>
              </div>

              {/* Recent Notes */}
              <div className="glass-card dash-recent-card">
                <div className="dash-recent-header">
                  <h3 className="dash-section-title">📝 Recent Notes</h3>
                  <Link to="/notes" className="dash-see-all">See all →</Link>
                </div>
                {notes.length === 0 ? (
                  <div className="dash-empty-state">
                    <span className="dash-empty-icon">📄</span>
                    <p>No notes yet.</p>
                    <Link to="/notes" className="btn btn-primary" style={{marginTop:"12px"}}>Create First Note</Link>
                  </div>
                ) : (
                  <div className="recent-notes-list">
                    {notes.map(note => (
                      <div key={note.id} className="recent-note-item">
                        <div className="recent-note-icon">📄</div>
                        <div className="recent-note-body">
                          <span className="recent-note-title">{note.title}</span>
                          <div className="recent-note-meta">
                            <span className="badge">{note.subject}</span>
                            <span className="recent-note-date">{note.created_at}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Quizzes */}
              <div className="glass-card dash-recent-card">
                <div className="dash-recent-header">
                  <h3 className="dash-section-title">🧩 Recent Quizzes</h3>
                  <Link to="/quiz" className="dash-see-all">Take Quiz →</Link>
                </div>
                {history.length === 0 ? (
                  <div className="dash-empty-state">
                    <span className="dash-empty-icon">🎯</span>
                    <p>No quizzes taken yet.</p>
                    <Link to="/quiz" className="btn btn-primary" style={{marginTop:"12px"}}>Start Quiz</Link>
                  </div>
                ) : (
                  <div className="recent-notes-list">
                    {history.map((q, i) => {
                      const pct = Math.round((q.score / q.total) * 100);
                      return (
                        <div key={i} className="recent-note-item">
                          <div className={`quiz-hist-score-badge ${pct >= 80 ? "badge-great" : pct >= 60 ? "badge-ok" : "badge-low"}`}>
                            {pct}%
                          </div>
                          <div className="recent-note-body">
                            <span className="recent-note-title">{q.topic}</span>
                            <div className="recent-note-meta">
                              <span className="badge">{q.score}/{q.total} correct</span>
                              <span className="recent-note-date">{new Date(q.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;

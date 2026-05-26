/**
 * pages/Home.jsx — Public landing page
 * Hero section, features, CTA, responsive navbar.
 */

import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Home.css";

// Feature cards data
const FEATURES = [
  {
    icon: "📝",
    title: "Smart Notes",
    desc: "Write, edit, and organize your study notes by subject. AI can summarize them instantly.",
  },
  {
    icon: "🧩",
    title: "Quiz Generator",
    desc: "Enter any topic and get 5 MCQ questions to test yourself. Track your scores over time.",
  },
  {
    icon: "🤖",
    title: "AI Chat Assistant",
    desc: "Ask any study doubt and get instant AI-powered explanations across all subjects.",
  },
  {
    icon: "📊",
    title: "Progress Tracker",
    desc: "Visual charts show your weekly study activity. Stay motivated with streaks.",
  },
  {
    icon: "⏱️",
    title: "Pomodoro Timer",
    desc: "Built-in 25/5 Pomodoro timer on your dashboard to keep you focused.",
  },
  {
    icon: "🔒",
    title: "Secure Accounts",
    desc: "All your data is private and protected. Secure login with encrypted passwords.",
  },
];

function Home({ onToggleTheme, isDark }) {
  return (
    <div className="home">
      <Navbar onToggleTheme={onToggleTheme} isDark={isDark} />

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🚀 AI-Powered Learning Platform</div>
          <h1 className="hero-title">
            Study Smarter,<br />
            <span className="hero-title-accent">Not Harder</span>
          </h1>
          <p className="hero-subtitle">
            Your all-in-one AI study companion — take notes, generate quizzes,
            get instant explanations, and track your progress. Built for students who want results.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="btn btn-primary hero-cta" id="hero-get-started">
              Get Started — It's Free ✨
            </Link>
            <Link to="/login" className="btn btn-secondary">
              I have an account →
            </Link>
          </div>

          {/* Stats row */}
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-val">5+</span>
              <span className="hero-stat-label">Study Tools</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <span className="hero-stat-val">AI</span>
              <span className="hero-stat-label">Powered</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <span className="hero-stat-val">100%</span>
              <span className="hero-stat-label">Free & Open</span>
            </div>
          </div>
        </div>

        {/* Decorative floating cards */}
        <div className="hero-visual">
          <div className="floating-card fc1">
            <span>📝</span>
            <div>
              <div className="fc-title">Physics Notes</div>
              <div className="fc-sub">Newton's Laws • 3 pages</div>
            </div>
          </div>
          <div className="floating-card fc2">
            <span>🧩</span>
            <div>
              <div className="fc-title">Quiz Score</div>
              <div className="fc-sub">Math • 4 / 5 correct 🎉</div>
            </div>
          </div>
          <div className="floating-card fc3">
            <span>🤖</span>
            <div>
              <div className="fc-title">AI Assistant</div>
              <div className="fc-sub">Ask any study doubt</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="features" id="features">
        <h2 className="section-title">Everything You Need to Ace Your Studies</h2>
        <p className="section-sub">One platform. All your study tools. Completely free.</p>

        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card glass-card">
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="cta-section">
        <div className="cta-box glass-card">
          <h2>Ready to Transform Your Studies?</h2>
          <p>Join thousands of students using AI to study smarter every day.</p>
          <Link to="/signup" className="btn btn-primary" id="cta-signup-btn">
            Create Free Account →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <p>🎓 AI Study Assistant — Built with React + Flask + MySQL</p>
        <p className="footer-sub">A portfolio project by a passionate developer</p>
      </footer>
    </div>
  );
}

export default Home;

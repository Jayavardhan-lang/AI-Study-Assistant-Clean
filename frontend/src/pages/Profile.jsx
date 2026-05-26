/**
 * pages/Profile.jsx — User profile page
 *
 * Displays:
 * - User info (name, email, joined date)
 * - Study stats (notes, quizzes, avg score)
 * - Quiz history list
 * - Edit name functionality
 */

import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import "./Profile.css";

function Profile() {
  const { user, API_URL, login, token } = useAuth();

  const [stats,   setStats]   = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState(user?.name || "");
  const [saved,   setSaved]   = useState(false);

  // Fetch stats and quiz history
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, historyRes] = await Promise.all([
          axios.get(`${API_URL}/ai/stats`),
          axios.get(`${API_URL}/quiz/history`),
        ]);
        setStats(statsRes.data);
        setHistory(historyRes.data);
      } catch (err) {
        console.error("Profile fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [API_URL]);

  // Score percentage color
  const scoreColor = (score, total) => {
    const pct = (score / total) * 100;
    if (pct === 100) return "#fbbf24";
    if (pct >= 60)   return "#34d399";
    return "#f87171";
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <div className="page-header">
          <h1>👤 My Profile</h1>
          <p>Your account information and study statistics.</p>
        </div>

        <div className="profile-grid">
          {/* ── User Info Card ── */}
          <div className="glass-card profile-info-card">
            {/* Avatar */}
            <div className="profile-avatar-wrap">
              <div className="profile-avatar">
                {user?.name?.charAt(0).toUpperCase() || "S"}
              </div>
              <div className="profile-avatar-ring" />
            </div>

            {editing ? (
              <div className="profile-edit-name">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="profile-name-input"
                  id="profile-name-input"
                  placeholder="Your name"
                />
                <div style={{ display:"flex", gap: 8 }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      // Update local auth user
                      const updatedUser = { ...user, name: newName };
                      login(token, updatedUser);
                      setEditing(false);
                      setSaved(true);
                      setTimeout(() => setSaved(false), 3000);
                    }}
                    id="save-name-btn"
                  >
                    Save
                  </button>
                  <button className="btn btn-secondary" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="profile-name">{user?.name}</h2>
                <button
                  className="profile-edit-btn"
                  onClick={() => setEditing(true)}
                  id="edit-name-btn"
                >
                  ✏️ Edit Name
                </button>
              </>
            )}

            {saved && <div className="alert alert-success" style={{marginTop:12}}>✅ Name updated!</div>}

            <div className="profile-details">
              <div className="profile-detail-row">
                <span className="profile-detail-icon">📧</span>
                <div>
                  <span className="profile-detail-label">Email</span>
                  <span className="profile-detail-value">{user?.email}</span>
                </div>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-icon">📅</span>
                <div>
                  <span className="profile-detail-label">Member Since</span>
                  <span className="profile-detail-value">{user?.created_at || "—"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Stats Card ── */}
          <div className="glass-card profile-stats-card">
            <h3 className="profile-section-title">📊 Study Statistics</h3>

            {loading ? <div className="spinner" /> : (
              <div className="profile-stats-grid">
                <div className="profile-stat-box profile-stat--purple">
                  <span className="profile-stat-val">{stats?.notes_count ?? 0}</span>
                  <span className="profile-stat-label">Notes Saved</span>
                </div>
                <div className="profile-stat-box profile-stat--green">
                  <span className="profile-stat-val">{stats?.quizzes_done ?? 0}</span>
                  <span className="profile-stat-label">Quizzes Done</span>
                </div>
                <div className="profile-stat-box profile-stat--orange">
                  <span className="profile-stat-val">{stats?.avg_score ?? 0}%</span>
                  <span className="profile-stat-label">Avg Score</span>
                </div>
                <div className="profile-stat-box profile-stat--pink">
                  <span className="profile-stat-val">
                    {stats?.notes_count > 0 ? "🔥" : "—"}
                  </span>
                  <span className="profile-stat-label">Study Streak</span>
                </div>
              </div>
            )}
          </div>

          {/* ── Quiz History ── */}
          <div className="glass-card profile-history-card">
            <h3 className="profile-section-title">🧩 Quiz History</h3>

            {loading ? <div className="spinner" /> : history.length === 0 ? (
              <p className="profile-empty">No quizzes attempted yet. <a href="/quiz">Take your first quiz →</a></p>
            ) : (
              <div className="history-list">
                {history.map((q) => {
                  const pct = Math.round((q.score / q.total) * 100);
                  return (
                    <div key={q.id} className="history-item">
                      <div className="history-item-left">
                        <span className="history-topic">{q.topic}</span>
                        <span className="history-date">{q.created_at}</span>
                      </div>
                      <div className="history-item-right">
                        <span className="history-score" style={{ color: scoreColor(q.score, q.total) }}>
                          {q.score}/{q.total}
                        </span>
                        <div className="history-bar">
                          <div
                            className="history-bar-fill"
                            style={{
                              width: `${pct}%`,
                              background: scoreColor(q.score, q.total),
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;

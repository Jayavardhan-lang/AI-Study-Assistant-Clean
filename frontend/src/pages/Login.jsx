/**
 * pages/Login.jsx — Login page
 * Authenticates the user and stores JWT token.
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Login({ onToggleTheme, isDark }) {
  const { login, API_URL } = useAuth();
  const navigate = useNavigate();

  const [form,    setForm]    = useState({ email: "", password: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  // Update field value on change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/login`, form);
      login(res.data.token, res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left panel — decorative */}
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">🎓 StudyAI</div>
          <h2>Welcome back, Scholar!</h2>
          <p>Continue your learning journey with AI-powered tools.</p>
          <div className="auth-features">
            <div className="auth-feature">✅ Smart Notes with AI Summary</div>
            <div className="auth-feature">✅ Topic Quiz Generator</div>
            <div className="auth-feature">✅ 24/7 AI Study Assistant</div>
            <div className="auth-feature">✅ Progress Charts & Streaks</div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="auth-right">
        {/* Theme toggle */}
        <button className="theme-toggle auth-theme-btn" onClick={onToggleTheme}>
          {isDark ? "☀️" : "🌙"}
        </button>

        <div className="auth-form-wrapper">
          <h1 className="auth-title">Sign In</h1>
          <p className="auth-sub">
            Don't have an account?{" "}
            <Link to="/signup">Create one free</Link>
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              id="login-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In →"}
            </button>
          </form>

          <p className="auth-back">
            <Link to="/">← Back to home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;

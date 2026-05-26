/**
 * components/Navbar.jsx
 * Top bar for public pages (Home, Login, Signup).
 * Includes dark/light mode toggle.
 */

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar({ onToggleTheme, isDark }) {
  const { user } = useAuth();

  return (
    <nav className="navbar">
      {/* Logo */}
      <Link to="/" className="navbar-logo">
        <span className="navbar-logo-icon">🎓</span>
        <span className="navbar-logo-text">StudyAI</span>
      </Link>

      {/* Right side */}
      <div className="navbar-right">
        {/* Theme toggle */}
        <button
          className="theme-toggle"
          onClick={onToggleTheme}
          title="Toggle dark/light mode"
          id="theme-toggle-btn"
        >
          {isDark ? "☀️" : "🌙"}
        </button>

        {/* Auth links */}
        {user ? (
          <Link to="/dashboard" className="btn btn-primary">
            Dashboard →
          </Link>
        ) : (
          <>
            <Link to="/login"  className="navbar-link">Login</Link>
            <Link to="/signup" className="btn btn-primary">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;

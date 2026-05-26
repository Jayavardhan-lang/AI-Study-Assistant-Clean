/**
 * components/Sidebar.jsx
 * Left navigation sidebar with active link highlighting.
 * Collapses to icon-only on mobile.
 */

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Sidebar.css";

// Navigation items
const NAV_ITEMS = [
  { path: "/dashboard", icon: "🏠", label: "Dashboard" },
  { path: "/notes",     icon: "📝", label: "Notes"     },
  { path: "/quiz",      icon: "🧩", label: "Quiz"      },
  { path: "/chat",      icon: "🤖", label: "AI Chat"   },
  { path: "/profile",   icon: "👤", label: "Profile"   },
];

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">🎓</span>
        <span className="sidebar-logo-text">StudyAI</span>
      </div>

      {/* User avatar mini */}
      <div className="sidebar-user">
        <div className="sidebar-avatar">
          {user?.name?.charAt(0).toUpperCase() || "S"}
        </div>
        <div className="sidebar-user-info">
          <span className="sidebar-username">{user?.name || "Student"}</span>
          <span className="sidebar-email">{user?.email || ""}</span>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ path, icon, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "sidebar-link--active" : ""}`
            }
          >
            <span className="sidebar-link-icon">{icon}</span>
            <span className="sidebar-link-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button className="sidebar-logout" onClick={handleLogout}>
        <span>🚪</span>
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;

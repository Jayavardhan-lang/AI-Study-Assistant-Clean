/**
 * App.jsx — Root component
 *
 * Handles:
 * - All client-side routes (React Router)
 * - Dark/light mode toggle (stored in localStorage)
 * - Protected route wrapping for authenticated pages
 */

import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Notes from "./pages/Notes";
import Quiz from "./pages/Quiz";
import Chatbot from "./pages/Chatbot";
import Profile from "./pages/Profile";

function App() {
  // Dark mode — default to dark, persisted in localStorage
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("asa_theme") !== "light";
  });

  // Apply dark/light class to body whenever it changes
  useEffect(() => {
    if (isDark) {
      document.body.classList.remove("light-mode");
    } else {
      document.body.classList.add("light-mode");
    }
    localStorage.setItem("asa_theme", isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = () => setIsDark((d) => !d);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home onToggleTheme={toggleTheme} isDark={isDark} />} />
          <Route path="/login" element={<Login onToggleTheme={toggleTheme} isDark={isDark} />} />
          <Route path="/signup" element={<Signup onToggleTheme={toggleTheme} isDark={isDark} />} />

          {/* Protected routes — must be logged in */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/notes" element={<ProtectedRoute><Notes /></ProtectedRoute>} />
          <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Fallback — redirect unknown paths to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

/**
 * context/AuthContext.jsx
 * Provides global authentication state to all components.
 * Wrap your app in <AuthProvider> then use the useAuth() hook anywhere.
 */

import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

// Base URL for all API calls
const API_URL = "http://localhost:5000/api";

// Create the context
const AuthContext = createContext(null);

/**
 * AuthProvider — wraps the entire app.
 * Reads stored token from localStorage on first load.
 */
export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null);   // { id, name, email, created_at }
  const [token, setToken] = useState(null);   // JWT string
  const [loading, setLoading] = useState(true); // still reading localStorage?

  // On mount — restore session from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem("asa_token");
    const storedUser  = localStorage.getItem("asa_user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  /**
   * login — store token + user, set axios default header
   */
  const login = (tokenValue, userData) => {
    setToken(tokenValue);
    setUser(userData);
    localStorage.setItem("asa_token", tokenValue);
    localStorage.setItem("asa_user", JSON.stringify(userData));
    axios.defaults.headers.common["Authorization"] = `Bearer ${tokenValue}`;
  };

  /**
   * logout — clear all auth state
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("asa_token");
    localStorage.removeItem("asa_user");
    delete axios.defaults.headers.common["Authorization"];
  };

  // Set axios auth header whenever token changes
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, API_URL }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth — convenience hook to access auth context
 * Usage: const { user, login, logout } = useAuth();
 */
export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;

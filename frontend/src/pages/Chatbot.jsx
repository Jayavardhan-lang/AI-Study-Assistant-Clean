/**
 * pages/Chatbot.jsx — AI Chat Assistant page
 *
 * Features:
 * - Chat bubble UI (user bubbles right, AI bubbles left)
 * - Send on Enter key or button click
 * - Scrollable message area with auto-scroll
 * - Typing indicator while waiting for AI response
 */

import { useState, useRef, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import "./Chatbot.css";

// Initial greeting from the AI
const WELCOME_MSG = {
  id: 0,
  from: "ai",
  text: "👋 Hi! I'm your AI Study Assistant. Ask me anything about your studies — math, science, history, programming, or study tips!",
  time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
};

function Chatbot() {
  const { API_URL } = useAuth();

  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input,    setInput]    = useState("");
  const [typing,   setTyping]   = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // ── Send message ──────────────────────────────────────────
  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;

    const userMsg = {
      id: Date.now(),
      from: "user",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    try {
      const res = await axios.post(`${API_URL}/ai/chat`, { message: text });
      const aiMsg = {
        id: Date.now() + 1,
        from: "ai",
        text: res.data.reply,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errMsg = {
        id: Date.now() + 1,
        from: "ai",
        text: "⚠️ Sorry, I couldn't connect to the server. Please make sure the backend is running.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Quick question chips
  const QUICK_QUESTIONS = [
    "What is photosynthesis?",
    "Explain Newton's laws",
    "How to study better?",
    "What is the Pythagorean theorem?",
  ];

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content chat-main">
        <div className="page-header">
          <h1>🤖 AI Chat Assistant</h1>
          <p>Ask any study doubt and get an instant AI-powered explanation.</p>
        </div>

        <div className="chat-container glass-card">
          {/* Chat header */}
          <div className="chat-header">
            <div className="chat-ai-avatar">🤖</div>
            <div>
              <div className="chat-ai-name">StudyAI Assistant</div>
              <div className="chat-ai-status">🟢 Online — always ready to help</div>
            </div>
          </div>

          {/* Quick questions */}
          <div className="quick-questions">
            {QUICK_QUESTIONS.map((q, i) => (
              <button
                key={i}
                className="quick-chip"
                onClick={() => { setInput(q); }}
                id={`quick-q-${i}`}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages area */}
          <div className="chat-messages" id="chat-messages-area">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble-wrap ${msg.from === "user" ? "user-side" : "ai-side"}`}>
                {msg.from === "ai" && <div className="bubble-avatar">🤖</div>}
                <div className={`chat-bubble ${msg.from === "user" ? "bubble-user" : "bubble-ai"}`}>
                  {/* Render markdown-style bold (**text**) */}
                  {msg.text.split("\n").map((line, i) => (
                    <span key={i}>
                      {line.split(/\*\*(.*?)\*\*/g).map((part, j) =>
                        j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                      )}
                      <br />
                    </span>
                  ))}
                  <span className="bubble-time">{msg.time}</span>
                </div>
                {msg.from === "user" && <div className="bubble-avatar user-avatar">👤</div>}
              </div>
            ))}

            {/* Typing indicator */}
            {typing && (
              <div className="chat-bubble-wrap ai-side">
                <div className="bubble-avatar">🤖</div>
                <div className="chat-bubble bubble-ai typing-bubble">
                  <span className="dot" /><span className="dot" /><span className="dot" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="chat-input-area">
            <textarea
              className="chat-input"
              placeholder="Type your study question... (Enter to send)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              id="chat-input-field"
            />
            <button
              className="btn btn-primary chat-send-btn"
              onClick={sendMessage}
              disabled={!input.trim() || typing}
              id="chat-send-btn"
            >
              Send ↑
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Chatbot;

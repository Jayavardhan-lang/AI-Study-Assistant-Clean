/**
 * pages/Notes.jsx — Notes management page
 *
 * Features:
 * - Add / Edit / Delete notes (full CRUD)
 * - Search by title or subject
 * - AI Summarize button per note
 * - Notes stored in MySQL via Flask API
 */

import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import "./Notes.css";

// Subject color map for badges
const SUBJECT_COLORS = {
  Math:      "#6366f1",
  Physics:   "#06b6d4",
  Chemistry: "#10b981",
  Biology:   "#84cc16",
  History:   "#f59e0b",
  English:   "#ec4899",
  General:   "#94a3b8",
};

const SUBJECTS = ["General", "Math", "Physics", "Chemistry", "Biology", "History", "English", "Computer Science", "Other"];

// Empty form template
const EMPTY_FORM = { title: "", subject: "General", content: "" };

function Notes() {
  const { API_URL } = useAuth();

  const [notes,       setNotes]       = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading,     setLoading]     = useState(true);
  const [showForm,    setShowForm]    = useState(false);
  const [editingId,   setEditingId]   = useState(null);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [error,       setError]       = useState("");
  const [saving,      setSaving]      = useState(false);

  // Per-note AI summary state: { [noteId]: { loading, text } }
  const [summaries, setSummaries] = useState({});

  // ── Fetch notes ─────────────────────────────────────────
  const fetchNotes = async (q = "") => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/notes`, { params: q ? { q } : {} });
      setNotes(res.data);
    } catch {
      setError("Failed to load notes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotes(); }, []);

  // ── Search ───────────────────────────────────────────────
  const handleSearch = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    fetchNotes(q);
  };

  // ── Form handlers ────────────────────────────────────────
  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  };

  const openEdit = (note) => {
    setEditingId(note.id);
    setForm({ title: note.title, subject: note.subject, content: note.content });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ── Save note (create or update) ─────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      setError("Title and content are required.");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await axios.put(`${API_URL}/notes/${editingId}`, form);
      } else {
        await axios.post(`${API_URL}/notes`, form);
      }
      closeForm();
      fetchNotes(searchQuery);
    } catch (err) {
      setError(err.response?.data?.error || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  // ── Delete note ──────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this note?")) return;
    try {
      await axios.delete(`${API_URL}/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch {
      alert("Delete failed.");
    }
  };

  // ── AI Summarize ─────────────────────────────────────────
  const handleSummarize = async (note) => {
    setSummaries((prev) => ({ ...prev, [note.id]: { loading: true, text: "" } }));
    try {
      const res = await axios.post(`${API_URL}/ai/summarize`, { text: note.content });
      setSummaries((prev) => ({ ...prev, [note.id]: { loading: false, text: res.data.summary } }));
    } catch {
      setSummaries((prev) => ({ ...prev, [note.id]: { loading: false, text: "Summary failed." } }));
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        {/* Header */}
        <div className="page-header notes-header">
          <div>
            <h1>📝 My Notes</h1>
            <p>{notes.length} note{notes.length !== 1 ? "s" : ""} saved</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd} id="add-note-btn">
            + Add Note
          </button>
        </div>

        {/* Search bar */}
        <div className="notes-search">
          <input
            type="text"
            placeholder="🔍 Search by title or subject..."
            value={searchQuery}
            onChange={handleSearch}
            id="notes-search-input"
            className="notes-search-input"
          />
        </div>

        {/* Add / Edit form (slide-in panel) */}
        {showForm && (
          <div className="notes-form-overlay">
            <div className="notes-form-panel glass-card">
              <div className="notes-form-header">
                <h3>{editingId ? "✏️ Edit Note" : "➕ New Note"}</h3>
                <button className="close-btn" onClick={closeForm}>✕</button>
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label>Title</label>
                  <input name="title" value={form.title} onChange={handleFormChange}
                    placeholder="Note title..." id="note-title-input" />
                </div>
                <div className="form-group">
                  <label>Subject</label>
                  <select name="subject" value={form.subject} onChange={handleFormChange} id="note-subject-select">
                    {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Content</label>
                  <textarea name="content" value={form.content} onChange={handleFormChange}
                    placeholder="Write your study notes here..." rows={8} id="note-content-input" />
                </div>
                <div className="notes-form-actions">
                  <button type="button" className="btn btn-secondary" onClick={closeForm}>Cancel</button>
                  <button type="submit" className="btn btn-primary" id="save-note-btn" disabled={saving}>
                    {saving ? "Saving..." : (editingId ? "Update Note" : "Save Note")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Notes grid */}
        {loading ? (
          <div className="spinner" />
        ) : notes.length === 0 ? (
          <div className="notes-empty glass-card">
            <span className="notes-empty-icon">📭</span>
            <h3>No notes yet</h3>
            <p>Click "Add Note" to create your first study note!</p>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map((note) => (
              <div key={note.id} className="note-card glass-card">
                <div className="note-card-header">
                  <h3 className="note-title">{note.title}</h3>
                  <span
                    className="badge note-subject"
                    style={{ background: `${SUBJECT_COLORS[note.subject] || "#94a3b8"}22`,
                             color: SUBJECT_COLORS[note.subject] || "#94a3b8" }}
                  >
                    {note.subject}
                  </span>
                </div>

                <p className="note-content-preview">{note.content}</p>

                <div className="note-card-footer">
                  <span className="note-date">🕐 {note.created_at}</span>
                  <div className="note-actions">
                    <button className="btn btn-secondary note-btn"
                      onClick={() => handleSummarize(note)} id={`summarize-${note.id}`}>
                      🤖 Summarize
                    </button>
                    <button className="btn btn-secondary note-btn"
                      onClick={() => openEdit(note)} id={`edit-${note.id}`}>
                      ✏️
                    </button>
                    <button className="btn btn-danger note-btn"
                      onClick={() => handleDelete(note.id)} id={`delete-${note.id}`}>
                      🗑️
                    </button>
                  </div>
                </div>

                {/* AI Summary result */}
                {summaries[note.id] && (
                  <div className="note-summary">
                    {summaries[note.id].loading ? (
                      <p className="summary-loading">⏳ Summarizing...</p>
                    ) : (
                      <div className="summary-text">
                        {summaries[note.id].text.split("\n").map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Notes;

"use client";

import { useState, useEffect, useCallback } from "react";

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: string;
  createdAt: string;
  updatedAt: string;
}

const MOODS = [
  { emoji: "😊", label: "Happy" },
  { emoji: "😌", label: "Calm" },
  { emoji: "🤔", label: "Thoughtful" },
  { emoji: "😢", label: "Sad" },
  { emoji: "😤", label: "Frustrated" },
  { emoji: "🥰", label: "Grateful" },
  { emoji: "😴", label: "Tired" },
  { emoji: "⚡", label: "Energized" },
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Home() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [view, setView] = useState<"list" | "editor" | "detail">("list");
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("😊");
  const [searchQuery, setSearchQuery] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("journal-entries");
    if (saved) {
      setEntries(JSON.parse(saved));
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("journal-entries", JSON.stringify(entries));
    }
  }, [entries, loaded]);

  const openNewEntry = useCallback(() => {
    setEditingEntry(null);
    setTitle("");
    setContent("");
    setMood("😊");
    setView("editor");
  }, []);

  const openEditEntry = useCallback((entry: JournalEntry) => {
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood);
    setView("editor");
  }, []);

  const saveEntry = useCallback(() => {
    if (!title.trim() || !content.trim()) return;

    if (editingEntry) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === editingEntry.id
            ? { ...e, title, content, mood, updatedAt: new Date().toISOString() }
            : e
        )
      );
    } else {
      const newEntry: JournalEntry = {
        id: crypto.randomUUID(),
        title,
        content,
        mood,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setEntries((prev) => [newEntry, ...prev]);
    }
    setView("list");
  }, [title, content, mood, editingEntry]);

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setView("list");
  }, []);

  const filteredEntries = entries.filter(
    (e) =>
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group entries by date
  const groupedEntries: Record<string, JournalEntry[]> = {};
  filteredEntries.forEach((entry) => {
    const dateKey = formatDate(entry.createdAt);
    if (!groupedEntries[dateKey]) groupedEntries[dateKey] = [];
    groupedEntries[dateKey].push(entry);
  });

  if (!loaded) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-muted">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 max-w-2xl mx-auto w-full px-4 py-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => { setView("list"); setSelectedEntry(null); }}
        >
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Journal</h1>
        </div>
        {view === "list" && (
          <button
            onClick={openNewEntry}
            className="flex items-center gap-2 bg-accent text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Entry
          </button>
        )}
        {view !== "list" && (
          <button
            onClick={() => { setView("list"); setSelectedEntry(null); }}
            className="text-muted hover:text-foreground transition-colors text-sm font-medium"
          >
            Back
          </button>
        )}
      </header>

      {/* List View */}
      {view === "list" && (
        <div className="flex flex-col gap-6">
          {/* Search */}
          {entries.length > 0 && (
            <div className="relative">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search entries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-card border border-card-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition"
              />
            </div>
          )}

          {/* Empty State */}
          {entries.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-accent-light flex items-center justify-center mb-4">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-accent">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold mb-1">Your journal is empty</h2>
              <p className="text-muted text-sm mb-6 max-w-xs">
                Start capturing your thoughts, feelings, and daily reflections.
              </p>
              <button
                onClick={openNewEntry}
                className="bg-accent text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Write your first entry
              </button>
            </div>
          )}

          {/* Entries grouped by date */}
          {Object.keys(groupedEntries).length > 0 &&
            Object.entries(groupedEntries).map(([date, dateEntries]) => (
              <div key={date}>
                <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">
                  {date}
                </h3>
                <div className="flex flex-col gap-3">
                  {dateEntries.map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => { setSelectedEntry(entry); setView("detail"); }}
                      className="bg-card border border-card-border rounded-xl p-4 text-left hover:border-accent/40 hover:shadow-sm transition-all group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg" title={MOODS.find(m => m.emoji === entry.mood)?.label}>{entry.mood}</span>
                            <h4 className="font-medium truncate">{entry.title}</h4>
                          </div>
                          <p className="text-sm text-muted line-clamp-2 leading-relaxed">
                            {entry.content}
                          </p>
                        </div>
                        <span className="text-xs text-muted whitespace-nowrap mt-1">
                          {formatTime(entry.createdAt)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}

          {entries.length > 0 && filteredEntries.length === 0 && searchQuery && (
            <p className="text-center text-muted text-sm py-8">
              No entries match &quot;{searchQuery}&quot;
            </p>
          )}
        </div>
      )}

      {/* Detail View */}
      {view === "detail" && selectedEntry && (
        <div className="flex flex-col gap-6">
          <div className="bg-card border border-card-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">{selectedEntry.mood}</span>
              <span className="text-xs text-muted">
                {MOODS.find((m) => m.emoji === selectedEntry.mood)?.label}
              </span>
            </div>
            <h2 className="text-xl font-semibold mt-2 mb-1">{selectedEntry.title}</h2>
            <p className="text-xs text-muted mb-6">
              {formatDate(selectedEntry.createdAt)} at {formatTime(selectedEntry.createdAt)}
              {selectedEntry.updatedAt !== selectedEntry.createdAt && (
                <> &middot; edited {formatDate(selectedEntry.updatedAt)}</>
              )}
            </p>
            <div className="journal-entry-content text-[15px] leading-relaxed whitespace-pre-wrap">
              {selectedEntry.content}
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => openEditEntry(selectedEntry)}
              className="flex-1 bg-accent text-white py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Edit
            </button>
            <button
              onClick={() => {
                if (confirm("Delete this entry?")) deleteEntry(selectedEntry.id);
              }}
              className="px-5 py-2.5 rounded-xl text-sm font-medium border border-danger/30 text-danger hover:bg-danger/5 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Editor View */}
      {view === "editor" && (
        <div className="flex flex-col gap-5">
          <div>
            <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
              How are you feeling?
            </label>
            <div className="flex gap-2 flex-wrap">
              {MOODS.map((m) => (
                <button
                  key={m.emoji}
                  onClick={() => setMood(m.emoji)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-all ${
                    mood === m.emoji
                      ? "border-accent bg-accent-light font-medium"
                      : "border-card-border bg-card hover:border-accent/40"
                  }`}
                >
                  <span className="text-lg">{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
              Title
            </label>
            <input
              type="text"
              placeholder="Give your entry a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 bg-card border border-card-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition"
              autoFocus
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
              What&apos;s on your mind?
            </label>
            <textarea
              placeholder="Write your thoughts here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="w-full px-4 py-3 bg-card border border-card-border rounded-xl text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={saveEntry}
              disabled={!title.trim() || !content.trim()}
              className="flex-1 bg-accent text-white py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {editingEntry ? "Save Changes" : "Save Entry"}
            </button>
            <button
              onClick={() => setView("list")}
              className="px-5 py-2.5 rounded-xl text-sm font-medium border border-card-border hover:bg-card transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

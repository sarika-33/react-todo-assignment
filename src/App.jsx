import React, { useEffect, useState, useRef } from "react";

const STORAGE_KEY = "todo_app_tasks_v1";

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to read tasks", e);
      return [];
    }
  });

  const [filter, setFilter] = useState("all");
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const inputRef = useRef(null);


  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks", e);
    }
  }, [tasks]);


  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, [editingId]);

  function addTask(e) {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;

    setTasks([{ id: uid(), title, completed: false }, ...tasks]);
    setText("");
  }

  function startEdit(task) {
    setEditingId(task.id);
    setText(task.title);
  }

  function saveEdit(e) {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;

    setTasks((prev) =>
      prev.map((t) => (t.id === editingId ? { ...t, title } : t))
    );
    setEditingId(null);
    setText("");
  }

  function toggleComplete(id) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  }

  function removeTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  return (
    <div className="app-root">
      <header className="top">
        <h1 className="title">To-Do List</h1>
      </header>

      <main className="card">
        <form onSubmit={editingId ? saveEdit : addTask} className="task-form">
          <input
            ref={inputRef}
            className="input"
            placeholder={editingId ? "Edit task..." : "Add a new task..."}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <button type="submit" className="btn primary">
            {editingId ? "Save" : "Add"}
          </button>

          {!editingId && (
            <button type="button" className="btn danger" onClick={() => setTasks([])}>
              Clear
            </button>
          )}

          {editingId && (
            <button type="button" className="btn" onClick={() => setEditingId(null)}>
              Cancel
            </button>
          )}
        </form>

        <div className="toolbar">
          <div className="filters">
            <button
              className={`filter-btn ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            <button
              className={`filter-btn ${filter === "active" ? "active" : ""}`}
              onClick={() => setFilter("active")}
            >
              Active
            </button>
            <button
              className={`filter-btn ${filter === "completed" ? "active" : ""}`}
              onClick={() => setFilter("completed")}
            >
              Completed
            </button>
          </div>

          <div className="toolbar-actions">
            <span className="count">
              {tasks.filter((t) => !t.completed).length} items left
            </span>
          </div>
        </div>

        <section className="list">
          {filtered.length === 0 ? (
            <div className="empty">
              <p>No Tasks</p>
              <small>Add your first task above.</small>
            </div>
          ) : (
            <ul>
              {filtered.map((task) => (
                <li key={task.id} className={`task ${task.completed ? "done" : ""}`}>
                  <label className="task-main">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleComplete(task.id)}
                    />
                    <span>{task.title}</span>
                  </label>

                  <div className="task-actions">
                    <button className="btn small" onClick={() => startEdit(task)}>
                      Edit
                    </button>
                    <button className="btn small danger" onClick={() => removeTask(task.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="footer">
        <small>Built with React</small>
      </footer>
    </div>
  );
}

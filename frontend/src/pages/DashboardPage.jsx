import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import toast from "react-hot-toast";

const PRIORITY_COLORS = { high: "#ef4444", medium: "#f59e0b", low: "#22c55e" };
const PRIORITY_LABELS = { high: "High", medium: "Medium", low: "Low" };

function TaskModal({ task, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    priority: task?.priority || "medium",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setLoading(true);
    try {
      if (task) {
        const { data } = await api.put(`/api/tasks/${task.id}`, form);
        onSaved(data, "updated");
      } else {
        const { data } = await api.post("/api/tasks/", form);
        onSaved(data, "created");
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{task ? "Edit Task" : "New Task"}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="task-title">Title *</label>
            <input
              id="task-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="What needs to be done?"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="task-desc">Description</label>
            <textarea
              id="task-desc"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Add more details (optional)"
              rows={3}
            />
          </div>
          <div className="form-group">
            <label htmlFor="task-priority">Priority</label>
            <select id="task-priority" name="priority" value={form.priority} onChange={handleChange}>
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : task ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onToggle }) {
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setDeleting(true);
    try {
      await api.delete(`/api/tasks/${task.id}`);
      onDelete(task.id);
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    } finally {
      setDeleting(false);
    }
  };

  const handleToggle = async () => {
    setToggling(true);
    try {
      const { data } = await api.put(`/api/tasks/${task.id}`, {
        completed: !task.completed,
      });
      onToggle(data);
    } catch {
      toast.error("Failed to update task");
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className={`task-card ${task.completed ? "completed" : ""}`}>
      <div className="task-card-left">
        <button
          className={`task-check ${task.completed ? "checked" : ""} ${toggling ? "toggling" : ""}`}
          onClick={handleToggle}
          aria-label="Toggle task completion"
        >
          {task.completed && "✓"}
        </button>
        <div className="task-info">
          <h4 className="task-title">{task.title}</h4>
          {task.description && (
            <p className="task-desc">{task.description}</p>
          )}
          <div className="task-meta">
            <span
              className="priority-badge"
              style={{ "--clr": PRIORITY_COLORS[task.priority] }}
            >
              {PRIORITY_LABELS[task.priority]}
            </span>
            <span className="task-date">
              {new Date(task.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
      <div className="task-actions">
        <button
          className="btn-icon btn-edit"
          onClick={() => onEdit(task)}
          aria-label="Edit task"
        >
          ✏️
        </button>
        <button
          className="btn-icon btn-delete"
          onClick={handleDelete}
          disabled={deleting}
          aria-label="Delete task"
        >
          {deleting ? <span className="spinner sm" /> : "🗑️"}
        </button>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState("all"); // all | active | completed

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get("/api/tasks/");
      setTasks(data);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleSaved = (savedTask, action) => {
    setTasks((prev) => {
      if (action === "created") return [savedTask, ...prev];
      return prev.map((t) => (t.id === savedTask.id ? savedTask : t));
    });
    toast.success(`Task ${action}!`);
  };

  const handleDelete = (id) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

  const handleToggle = (updated) =>
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));

  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditTask(null);
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.completed).length,
    active: tasks.filter((t) => !t.completed).length,
  };

  return (
    <div className="dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="brand-icon-sm">✓</span>
          TaskFlow
        </div>
        <div className="navbar-right">
          <span className="user-greeting">👋 {user?.username}</span>
          <button className="btn-logout" onClick={logout}>
            Sign Out
          </button>
        </div>
      </nav>

      <main className="dashboard-main">
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
          <div className="stat-card stat-active">
            <span className="stat-number">{stats.active}</span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-card stat-done">
            <span className="stat-number">{stats.completed}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        {/* Header row */}
        <div className="tasks-header">
          <div className="filter-tabs">
            {["all", "active", "completed"].map((f) => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <button
            className="btn-primary btn-add"
            id="add-task-btn"
            onClick={() => { setEditTask(null); setShowModal(true); }}
          >
            + Add Task
          </button>
        </div>

        {/* Task list */}
        <div className="tasks-list">
          {loading ? (
            <div className="empty-state">
              <div className="spinner lg" />
              <p>Loading tasks…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No tasks here</h3>
              <p>
                {filter === "all"
                  ? "Click the Add Task button to get started!"
                  : `No ${filter} tasks found.`}
              </p>
            </div>
          ) : (
            filtered.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggle={handleToggle}
              />
            ))
          )}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <TaskModal
          task={editTask}
          onClose={handleCloseModal}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

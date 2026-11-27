import { useState, useEffect, useMemo } from 'react'

// ── Helpers ──────────────────────────────────────────────────
const LOCAL_KEY = 'taskify-todos'
const FILTERS   = ['All', 'Active', 'Completed']
const PRIORITIES = ['high', 'medium', 'low']
const CATEGORIES = ['Personal', 'Work', 'Health', 'Learning', 'Shopping']

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric',
  })
}

// ── Sub-components ────────────────────────────────────────────

function StatCard({ value, label, type }) {
  return (
    <div className="stat-card">
      <div className={`stat-number ${type}`}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

function ProgressBar({ completed, total }) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100)
  return (
    <div className="progress-section">
      <div className="progress-label">
        <span>🎯 Overall Progress</span>
        <span>{pct}% Done</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)

  function handleSave(e) {
    if (e.key === 'Enter' || e.type === 'blur') {
      if (editText.trim()) onEdit(todo.id, editText.trim())
      setEditing(false)
    }
    if (e.key === 'Escape') {
      setEditText(todo.text)
      setEditing(false)
    }
  }

  return (
    <div className={`todo-item priority-${todo.priority} ${todo.completed ? 'completed' : ''}`}>
      {/* Checkbox */}
      <div className="checkbox-wrap" onClick={() => onToggle(todo.id)}>
        <div className={`custom-checkbox ${todo.completed ? 'checked' : ''}`}>
          <span className="check-icon">✓</span>
        </div>
      </div>

      {/* Content */}
      <div className="todo-content">
        {editing ? (
          <input
            className="edit-input"
            value={editText}
            autoFocus
            onChange={e => setEditText(e.target.value)}
            onKeyDown={handleSave}
            onBlur={handleSave}
          />
        ) : (
          <div className="todo-text">{todo.text}</div>
        )}

        <div className="todo-meta">
          <span className={`badge badge-priority-${todo.priority}`}>
            {todo.priority === 'high' ? '🔥' : todo.priority === 'medium' ? '⚡' : '🌿'} {todo.priority}
          </span>
          <span className="badge badge-category">📁 {todo.category}</span>
          <span className="todo-date">{formatDate(todo.createdAt)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="todo-actions">
        <button
          id={`edit-btn-${todo.id}`}
          className="btn-icon edit"
          title="Edit"
          onClick={() => { setEditing(!editing); setEditText(todo.text) }}
        >✏️</button>
        <button
          id={`delete-btn-${todo.id}`}
          className="btn-icon delete"
          title="Delete"
          onClick={() => onDelete(todo.id)}
        >🗑️</button>
      </div>
    </div>
  )
}

// ── Main App ──────────────────────────────────────────────────
export default function App() {
  const [todos, setTodos]         = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY)) || [] } catch { return [] }
  })
  const [inputText, setInputText] = useState('')
  const [priority, setPriority]   = useState('medium')
  const [category, setCategory]   = useState('Personal')
  const [filter, setFilter]       = useState('All')
  const [search, setSearch]       = useState('')

  // Persist on every change
  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(todos))
  }, [todos])

  // Computed stats
  const total     = todos.length
  const completed = todos.filter(t => t.completed).length
  const pending   = total - completed

  // Filtered list
  const filtered = useMemo(() => {
    return todos
      .filter(t => {
        if (filter === 'Active')    return !t.completed
        if (filter === 'Completed') return  t.completed
        return true
      })
      .filter(t =>
        t.text.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => {
        // Sort by priority then date
        const pOrd = { high: 0, medium: 1, low: 2 }
        const pDiff = pOrd[a.priority] - pOrd[b.priority]
        return pDiff !== 0 ? pDiff : b.createdAt - a.createdAt
      })
  }, [todos, filter, search])

  // ── CRUD ──
  function addTodo() {
    if (!inputText.trim()) return
    setTodos(prev => [
      {
        id:        Date.now(),
        text:      inputText.trim(),
        completed: false,
        priority,
        category,
        createdAt: Date.now(),
      },
      ...prev,
    ])
    setInputText('')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') addTodo()
  }

  function toggleTodo(id) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  function editTodo(id, text) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, text } : t))
  }

  function clearCompleted() {
    setTodos(prev => prev.filter(t => !t.completed))
  }

  // ── Render ──
  return (
    <div className="app-wrapper">

      {/* ── Header ── */}
      <header className="app-header">
        <div className="app-logo">
          <div className="logo-icon">✅</div>
          <h1 className="app-title">Taskify</h1>
        </div>
        <p className="app-subtitle">Stay organized. Stay productive. 🚀</p>
      </header>

      {/* ── Stats ── */}
      <div className="stats-bar">
        <StatCard value={total}     label="Total"     type="total" />
        <StatCard value={completed} label="Completed" type="done" />
        <StatCard value={pending}   label="Pending"   type="pending" />
      </div>

      {/* ── Progress ── */}
      <ProgressBar completed={completed} total={total} />

      {/* ── Add Form ── */}
      <div className="add-form-card">
        <div className="form-row">
          <input
            id="todo-input"
            className="todo-input"
            type="text"
            placeholder="What do you need to do today? ✨"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button id="add-todo-btn" className="btn-add" onClick={addTodo}>
            <span>＋</span> Add Task
          </button>
        </div>
        <div className="meta-row">
          <select
            id="priority-select"
            className="meta-select"
            value={priority}
            onChange={e => setPriority(e.target.value)}
          >
            {PRIORITIES.map(p => (
              <option key={p} value={p}>
                {p === 'high' ? '🔥' : p === 'medium' ? '⚡' : '🌿'} {p.charAt(0).toUpperCase() + p.slice(1)} Priority
              </option>
            ))}
          </select>
          <select
            id="category-select"
            className="meta-select"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>📁 {c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Filter / Search ── */}
      <div className="filter-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            id="search-input"
            className="search-input"
            type="text"
            placeholder="Search tasks or categories…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {FILTERS.map(f => (
            <button
              key={f}
              id={`filter-${f.toLowerCase()}`}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
              {f === 'All' && total > 0 && ` (${total})`}
              {f === 'Active' && pending > 0 && ` (${pending})`}
              {f === 'Completed' && completed > 0 && ` (${completed})`}
            </button>
          ))}
        </div>
      </div>

      {/* ── Todo List ── */}
      <div className="todo-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              {search ? '🔍' : filter === 'Completed' ? '🏆' : '🎯'}
            </span>
            <h3>
              {search
                ? 'No tasks match your search'
                : filter === 'Completed'
                ? 'No completed tasks yet'
                : 'No tasks here!'}
            </h3>
            <p>
              {search
                ? 'Try a different keyword'
                : filter === 'All'
                ? 'Add your first task above to get started.'
                : 'Keep working, you\'re doing great!'}
            </p>
          </div>
        ) : (
          filtered.map(todo => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
              onEdit={editTodo}
            />
          ))
        )}
      </div>

      {/* ── Footer ── */}
      {total > 0 && (
        <div className="footer-actions">
          <p className="remaining-text">
            <span>{pending}</span> task{pending !== 1 ? 's' : ''} remaining
          </p>
          {completed > 0 && (
            <button id="clear-completed-btn" className="btn-clear" onClick={clearCompleted}>
              🧹 Clear Completed
            </button>
          )}
        </div>
      )}

    </div>
  )
}

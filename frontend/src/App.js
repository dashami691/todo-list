import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000'

function SvgDefs() {
  return (
    <svg viewBox="0 0 0 0" style={{ position: 'absolute', zIndex: -1, opacity: 0 }}>
      <defs>
        <linearGradient id="boxGradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="25" y2="25">
          <stop offset="0%" stopColor="#27FDC7" />
          <stop offset="100%" stopColor="#0FC0F5" />
        </linearGradient>
        <linearGradient id="lineGradient">
          <stop offset="0%" stopColor="#0FC0F5" />
          <stop offset="100%" stopColor="#27FDC7" />
        </linearGradient>
        <path id="todo__line" stroke="url(#lineGradient)" d="M21 12.3h140v0.1z"></path>
        <path id="todo__box" stroke="url(#boxGradient)" d="M21 12.7v5c0 1.3-1 2.3-2.3 2.3H8.3C7 20 6 19 6 17.7V7.3C6 6 7 5 8.3 5h10.4C20 5 21 6 21 7.3v5.4"></path>
        <path id="todo__check" stroke="url(#boxGradient)" d="M10 13l2 2 5-5"></path>
        <circle id="todo__circle" cx="13.5" cy="12.5" r="10"></circle>
      </defs>
    </svg>
  )
}

function TodoItem({ task, onToggle, onDelete, onStartEdit, isEditing, editText, onChangeEdit, onSaveEdit, onCancelEdit }) {
  return (
    <label className="todo">
      <input
        className="todo__state"
        type="checkbox"
        checked={task.done}
        onChange={(e) => onToggle(task.id, e.target.checked)}
      />
      <svg viewBox="0 0 200 25" className="todo__icon">
        <use xlinkHref="#todo__line" className="todo__line" />
        <use xlinkHref="#todo__box" className="todo__box" />
        <use xlinkHref="#todo__check" className="todo__check" />
        <use xlinkHref="#todo__circle" className="todo__circle" />
      </svg>

      {!isEditing ? (
        <div className="todo__text" onDoubleClick={() => onStartEdit(task)}>{task.text}</div>
      ) : (
        <input
          className="edit-input"
          value={editText}
          onChange={(e) => onChangeEdit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSaveEdit(task.id)
            if (e.key === 'Escape') onCancelEdit()
          }}
          onBlur={() => onSaveEdit(task.id)}
          autoFocus
        />
      )}

      <button className="edit-btn" onClick={() => onStartEdit(task)} aria-label="Edit">✏️</button>
      <button className="delete-btn" onClick={() => onDelete(task.id)} aria-label="Delete">×</button>
    </label>
  )
}

export default function App() {
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')

  useEffect(() => {
    fetchTasks()
  }, [])

  async function fetchTasks() {
    try {
      const res = await axios.get(`${API}/api/tasks`)
      setTasks(res.data)
    } catch (err) {
      console.error('fetchTasks error', err)
    }
  }

  async function addTask(e) {
    e && e.preventDefault()
    const t = text.trim()
    if (!t) return
    try {
      const res = await axios.post(`${API}/api/tasks`, { text: t })
      setTasks((s) => [...s, res.data])
      setText('')
    } catch (err) {
      console.error('addTask error', err)
    }
  }

  async function toggleTask(id, done) {
    try {
      await axios.put(`${API}/api/tasks/${id}`, { done })
      setTasks((s) => s.map((t) => (t.id === id ? { ...t, done } : t)))
    } catch (err) {
      console.error('toggleTask error', err)
    }
  }

  async function deleteTask(id) {
    try {
      await axios.delete(`${API}/api/tasks/${id}`)
      setTasks((s) => s.filter((t) => t.id !== id))
    } catch (err) {
      console.error('deleteTask error', err)
    }
  }

  async function editTask(id, newText) {
    try {
      await axios.put(`${API}/api/tasks/${id}`, { text: newText })
      setTasks((s) => s.map((t) => (t.id === id ? { ...t, text: newText } : t)))
    } catch (err) {
      console.error('editTask error', err)
    }
    setEditingId(null)
    setEditingText('')
  }

  function startEdit(task) {
    setEditingId(task.id)
    setEditingText(task.text)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditingText('')
  }

  async function clearCompleted() {
    const completed = tasks.filter((t) => t.done)
    try {
      await Promise.all(completed.map((t) => axios.delete(`${API}/api/tasks/${t.id}`)))
      setTasks((s) => s.filter((t) => !t.done))
    } catch (err) {
      console.error('clearCompleted error', err)
    }
  }

  const activeCount = tasks.filter((t) => !t.done).length
  const filtered = tasks.filter((t) => (filter === 'all' ? true : filter === 'active' ? !t.done : t.done))

  return (
    <div className="app-container">
      <SvgDefs />
      <div className="todo-list">
        <div className="header">
          <h1>To Do List</h1>
          <div className="controls">
            <div className="count">{activeCount} item{activeCount !== 1 ? 's' : ''} left</div>
            <div className="filters">
              <button className={filter === 'all' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('all')}>All</button>
              <button className={filter === 'active' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('active')}>Active</button>
              <button className={filter === 'completed' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('completed')}>Completed</button>
            </div>
            <button className="clear-btn" onClick={clearCompleted}>Clear completed</button>
          </div>
        </div>

        <div className="tasks-container">
          {filtered.map((task) => (
            <TodoItem
              key={task.id}
              task={task}
              onToggle={toggleTask}
              onDelete={deleteTask}
              onStartEdit={startEdit}
              isEditing={editingId === task.id}
              editText={editingText}
              onChangeEdit={setEditingText}
              onSaveEdit={(id) => editTask(id, editingText.trim())}
              onCancelEdit={cancelEdit}
            />
          ))}
        </div>

        <div className="add-task">
          <form onSubmit={addTask}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              type="text"
              id="new-task-input"
              placeholder="What needs to be done?"
            />
            <button id="add-task-btn" type="submit" aria-label="Add task">+</button>
          </form>
        </div>
      </div>
    </div>
  )
}
import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import StatsBar from '../components/StatsBar'
import TaskCard from '../components/TaskCard'
import TaskForm from '../components/TaskForm'
import { createTask, deleteTask, getErrorMessage, getTasks, getTaskStats, updateTask } from '../services/taskService'

const initialStats = { total: 0, pending: 0, inProgress: 0, completed: 0 }
const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
export default function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [stats, setStats] = useState(initialStats)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [priority, setPriority] = useState('All')
  const [sort, setSort] = useState('newest')
  const [loadedKey, setLoadedKey] = useState('')
  const [loadError, setLoadError] = useState(null)
  const [formTask, setFormTask] = useState(undefined)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])
  const requestKey = JSON.stringify([search, status, priority, sort, refresh])
  const loading = loadedKey !== requestKey
  useEffect(() => {
    let active = true
    Promise.all([getTasks({ search, status, priority, sort }), getTaskStats()])
      .then(([taskData, statData]) => { if (active) { setTasks(taskData); setStats(statData) } })
      .catch((error) => { if (active) setLoadError({ key: requestKey, message: getErrorMessage(error) }) })
      .finally(() => { if (active) setLoadedKey(requestKey) })
    return () => { active = false }
  }, [search, status, priority, sort, refresh, requestKey])

  const saveTask = async (data) => {
    setSubmitting(true); setFormError('')
    try {
      if (formTask) { await updateTask(formTask._id, data); setToast({ kind: 'success', text: 'Task updated successfully.' }) }
      else { await createTask(data); setToast({ kind: 'success', text: 'Task created successfully.' }) }
      setFormTask(undefined); setRefresh((value) => value + 1)
    } catch (error) { setFormError(getErrorMessage(error)) }
    finally { setSubmitting(false) }
  }
  const removeTask = async (task) => {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return
    try { await deleteTask(task._id); setToast({ kind: 'success', text: 'Task deleted.' }); setRefresh((value) => value + 1) }
    catch (error) { setToast({ kind: 'error', text: getErrorMessage(error) }) }
  }
  const changeStatus = async (task, nextStatus) => {
    try { await updateTask(task._id, { status: nextStatus }); setToast({ kind: 'success', text: 'Task status updated.' }); setRefresh((value) => value + 1) }
    catch (error) { setToast({ kind: 'error', text: getErrorMessage(error) }) }
  }
  const clearFilters = () => { setSearchInput(''); setSearch(''); setStatus('All'); setPriority('All'); setSort('newest') }
  const filtered = Boolean(search || status !== 'All' || priority !== 'All' || sort !== 'newest')

  return <div className="app-shell"><Navbar onNewTask={() => { setFormError(''); setFormTask(null) }} /><main className="dashboard"><section className="welcome"><div><span className="eyebrow">YOUR WORKSPACE</span><h1>Tasks, in focus.</h1><p>A clear view of what’s moving and what’s next.</p></div><div className="today-chip">◷ <span>{today}</span></div></section><StatsBar stats={stats} /><section className="tasks-section"><div className="section-heading"><div><h2>Your tasks</h2><p>Keep the important things moving.</p></div><span className="task-count">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span></div><div className="filters"><label className="search-box"><span>⌕</span><input aria-label="Search tasks" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search tasks…" /></label><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="All">All statuses</option><option>Pending</option><option>In Progress</option><option>Completed</option></select><select aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option value="All">All priorities</option><option>Low</option><option>Medium</option><option>High</option></select><select aria-label="Sort tasks" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest</option><option value="dueDate">Due date</option><option value="priority">Priority</option></select>{filtered && <button className="clear-button" onClick={clearFilters}>Clear filters</button>}</div>{loading ? <div className="loading-state"><span className="spinner" />Loading your tasks…</div> : loadError?.key === requestKey ? <div className="state-card error-state"><span className="state-icon">!</span><h3>We couldn’t load your tasks</h3><p>{loadError.message}</p><button className="button button-primary" onClick={() => setRefresh((value) => value + 1)}>Retry</button></div> : tasks.length ? <div className="task-grid">{tasks.map((task) => <TaskCard key={task._id} task={task} onEdit={(value) => { setFormError(''); setFormTask(value) }} onDelete={removeTask} onStatus={changeStatus} />)}</div> : <div className="state-card"><span className="state-icon">{filtered ? '⌕' : '✦'}</span><h3>{filtered ? 'No tasks match these filters' : 'A fresh start.'}</h3><p>{filtered ? 'Try adjusting your search or filters.' : 'Create your first task and give your day some direction.'}</p>{filtered ? <button className="button button-quiet" onClick={clearFilters}>Clear filters</button> : <button className="button button-primary" onClick={() => { setFormError(''); setFormTask(null) }}>＋ Create your first task</button>}</div>}</section></main>{formTask !== undefined && <TaskForm key={formTask?._id || 'new-task'} task={formTask} onClose={() => setFormTask(undefined)} onSubmit={saveTask} submitting={submitting} error={formError} />}{toast && <div className={`toast toast-${toast.kind}`} role="status">{toast.kind === 'success' ? '✓' : '!'} {toast.text}<button onClick={() => setToast(null)} aria-label="Dismiss notification">×</button></div>}</div>
}


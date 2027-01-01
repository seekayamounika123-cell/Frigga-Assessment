import { useEffect, useState } from 'react'

const blank = { title: '', description: '', status: 'Pending', priority: 'Medium', dueDate: '' }
const initialForm = (task) => task ? { title: task.title || '', description: task.description || '', status: task.status || 'Pending', priority: task.priority || 'Medium', dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '' } : blank
export default function TaskForm({ task, onClose, onSubmit, submitting, error }) {
  const [form, setForm] = useState(() => initialForm(task))
  const [validation, setValidation] = useState('')
  useEffect(() => {
    const handleKey = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  const submit = async (event) => {
    event.preventDefault()
    const title = form.title.trim()
    if (title.length < 3 || title.length > 100) { setValidation('Title must be between 3 and 100 characters.'); return }
    if (form.description.length > 500) { setValidation('Description cannot exceed 500 characters.'); return }
    setValidation('')
    await onSubmit({ ...form, title, dueDate: form.dueDate || null })
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="form-panel" role="dialog" aria-modal="true" aria-labelledby="form-title"><div className="panel-heading"><div><span className="eyebrow">TASK DETAILS</span><h2 id="form-title">{task ? 'Edit task' : 'Create a task'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close">×</button></div><form onSubmit={submit}><label>Title <span className="required">*</span><input autoFocus name="title" value={form.title} onChange={change} minLength="3" maxLength="100" required placeholder="What needs to get done?" /></label><label>Description <span className="optional">Optional</span><textarea name="description" value={form.description} onChange={change} maxLength="500" rows="4" placeholder="Add a few details…" /><small className="counter">{form.description.length}/500</small></label><div className="form-row"><label>Status<select name="status" value={form.status} onChange={change}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label><label>Priority<select name="priority" value={form.priority} onChange={change}><option>Low</option><option>Medium</option><option>High</option></select></label></div><label>Due date <span className="optional">Optional</span><input type="date" name="dueDate" value={form.dueDate} onChange={change} /></label>{(validation || error) && <p className="form-error" role="alert">{validation || error}</p>}<div className="form-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={submitting}>{submitting ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button></div></form></section></div>
}

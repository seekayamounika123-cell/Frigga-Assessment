const todayStart = new Date().setHours(0, 0, 0, 0)
function dateLabel(value) { return value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date' }
export default function TaskCard({ task, onEdit, onDelete, onStatus }) {
  const due = task.dueDate && new Date(task.dueDate)
  const overdue = due && due.getTime() < todayStart && task.status !== 'Completed'
  return <article className="task-card"><div className="task-top"><div className="badges"><span className={`badge status-${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span><span className={`badge priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span></div><div className="task-actions"><button className="icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>✎</button><button className="icon-button danger-hover" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>⌫</button></div></div><h3>{task.title}</h3><p className="task-description">{task.description || 'No description added.'}</p><div className="task-meta"><span className={overdue ? 'overdue' : ''}>◷ {overdue ? 'Overdue · ' : ''}{dateLabel(task.dueDate)}</span><span>Updated {dateLabel(task.updatedAt)}</span></div><div className="task-footer"><span>Update status</span><select aria-label={`Status for ${task.title}`} value={task.status} onChange={(event) => onStatus(task, event.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></div></article>
}


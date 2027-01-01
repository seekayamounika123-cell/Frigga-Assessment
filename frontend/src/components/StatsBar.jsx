const items = [['total', 'Total Tasks', '◫'], ['pending', 'Pending', '◷'], ['inProgress', 'In Progress', '↗'], ['completed', 'Completed', '✓']]
export default function StatsBar({ stats }) {
  return <section className="stats-grid" aria-label="Task summary">{items.map(([key, label, icon]) => <article className={`stat-card stat-${key}`} key={key}><span className="stat-icon">{icon}</span><div><p>{label}</p><strong>{stats[key] ?? 0}</strong></div></article>)}</section>
}

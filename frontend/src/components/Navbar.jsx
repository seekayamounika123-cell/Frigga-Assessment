export default function Navbar({ onNewTask }) {
  return <header className="navbar"><a className="brand" href="/" aria-label="Taskflow home"><span className="brand-mark">T</span><span><strong>Taskflow</strong><small>Make work flow.</small></span></a><button className="button button-primary" onClick={onNewTask}>＋ New Task</button></header>
}

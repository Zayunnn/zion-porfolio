import { navLinks, profile, status } from '../data.js'
import Icon from './Icons.jsx'
import './Sidebar.css'

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <a href="#top" className="sidebar-logo" aria-label={`${profile.firstName} ${profile.lastName}, back to top`}>
        {profile.firstName[0]}
        <span>.</span>
        {profile.lastName}
      </a>

      <div className="panel status-panel">
        <div className="status-row">
          <span>Status</span>
          <span className="status-label">{status.label}</span>
        </div>
        <div className="status-role">{profile.role}</div>
        <div
          className="status-bar"
          role="progressbar"
          aria-label="BSIT progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={status.progress}
        >
          <div className="status-bar-fill" style={{ width: `${status.progress}%` }} />
        </div>
        <div className="status-caption">{status.caption}</div>
      </div>

      <nav aria-label="Main">
        <ul className="sidebar-links">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>
                <Icon name={link.icon} />
                <span>{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <a href="#contact" className="sidebar-cta">
        Hire me
      </a>
    </aside>
  )
}

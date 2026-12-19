
import { useEffect, useState } from 'react'
import { navLinks, profile, status } from '../data.js'
import Icon from './Icons.jsx'
import './Sidebar.css'

export default function Sidebar() {
  const [activeHref, setActiveHref] = useState('')

  // Detect the section currently visible on screen
  useEffect(() => {
    const sections = navLinks
      .map((link) => ({
        href: link.href,
        element: link.href.startsWith('#')
          ? document.getElementById(link.href.slice(1))
          : null,
      }))
      .filter((item) => item.element)

    if (!sections.length) return

    const visibleSections = new Map()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.set(entry.target.id, entry.intersectionRatio)
          } else {
            visibleSections.delete(entry.target.id)
          }
        })

        const mostVisible = [...visibleSections.entries()]
          .sort((a, b) => b[1] - a[1])[0]

        if (mostVisible) {
          setActiveHref(`#${mostVisible[0]}`)
        }
      },
      {
        rootMargin: '-18% 0px -58% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75],
      }
    )

    sections.forEach(({ element }) => observer.observe(element))

    return () => observer.disconnect()
  }, [])

  return (
    <aside className="sidebar">

      {/* Personal identity */}
      <div className="sidebar-brand">
        <a
          href="#top"
          className="sidebar-logo"
          aria-label={`${profile.firstName} ${profile.lastName}, back to top`}
        >
          {profile.firstName[0]}
          <span>.</span>
          {profile.lastName}
        </a>
      </div>

      {/* Character / academic status */}
      <div className="status-panel">

        <div className="status-row">
          <span className="status-heading">CURRENT STATUS</span>
          <span className="status-label">{status.label}</span>
        </div>

        <div className="status-role">{profile.role}</div>

        <div className="status-progress-info">
          <span>ACADEMIC PROGRESS</span>
          <span>{status.progress}%</span>
        </div>

        <div
          className="status-bar"
          role="progressbar"
          aria-label="BSIT progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={status.progress}
        >
          <div
            className="status-bar-fill"
            style={{ width: `${status.progress}%` }}
          />
        </div>

        <div className="status-caption">{status.caption}</div>

      </div>

      {/* Main navigation */}
      <nav className="sidebar-nav" aria-label="Main navigation">

        <div className="sidebar-nav-heading">
          <span>EXPLORE</span>
          <span className="sidebar-nav-line" />
        </div>

        <ul className="sidebar-links">
          {navLinks.map((link, index) => {
            const isActive = activeHref === link.href

            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={isActive ? 'is-active' : ''}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setActiveHref(link.href)}
                >
                  <span className="sidebar-link-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <Icon name={link.icon} />

                  <span className="sidebar-link-text">
                    {link.label}
                  </span>

                  <span className="sidebar-link-indicator" />
                </a>
              </li>
            )
          })}
        </ul>

      </nav>

      {/* Contact link */}
      <a href="#contact" className="sidebar-cta">
        <span className="sidebar-cta-kicker">
          HAVE A PROJECT IN MIND?
        </span>

        <span className="sidebar-cta-main">
          Hire me <span aria-hidden="true">↗</span>
        </span>
      </a>

      {/* Decorative system footer */}
      <div className="sidebar-footer">
        <span>SYS.NAV // 001</span>
        <span>ONLINE</span>
      </div>

    </aside>
  )
}

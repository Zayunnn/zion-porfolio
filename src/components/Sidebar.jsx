import { useEffect, useState } from 'react'
import { navLinks, profile } from '../data.js'
import Icon from './Icons.jsx'
import './Sidebar.css'

export default function Sidebar({ theme, onToggleTheme }) {
  const [collapsed, setCollapsed] = useState(false)
  const [activeHref, setActiveHref] = useState('#top')
  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'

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

    // Track a narrow strip below the top 30% left by the final 70vh section.
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find(entry => entry.isIntersecting)
        if (current) setActiveHref(`#${current.target.id}`)
      },
      { rootMargin: '-39% 0px -60% 0px' }
    )

    sections.forEach(({ element }) => observer.observe(element))

    return () => observer.disconnect()
  }, [])

  return (
    <aside className={collapsed ? 'sidebar is-collapsed' : 'sidebar'}>
      <div className="sidebar-hardware" aria-hidden="true" />
      <div className="sidebar-brand">
        <a
          className="sidebar-logo"
          href="#top"
          aria-label={`${profile.firstName} ${profile.lastName}, back to top`}
        >
          {profile.firstName[0]}<span>.</span>
          <span className="sidebar-label">{profile.lastName}</span>
        </a>

        <button
          type="button"
          className="theme-toggle"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={onToggleTheme}
        >
          <Icon key={theme} name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>

        <button
          type="button"
          className="sidebar-toggle"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          aria-controls="sidebar-nav"
          onClick={() => setCollapsed(value => !value)}
        >
          <Icon name="chevron" size={18} />
        </button>
      </div>

      <nav id="sidebar-nav" aria-label="Main navigation">
        {navLinks.map((link, index) => (
          <a
            key={link.href}
            href={link.href}
            aria-label={link.label}
            title={collapsed ? link.label : undefined}
            aria-current={activeHref === link.href ? 'location' : undefined}
            onClick={() => setActiveHref(link.href)}
          >
            <Icon name={link.icon} size={20} />
            <span className="sidebar-label" style={{ '--order': index }}>
              {link.label}
            </span>
          </a>
        ))}
      </nav>
    </aside>
  )
}

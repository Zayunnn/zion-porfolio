import { useState } from 'react'
import { flushSync } from 'react-dom'
import './App.css'
import SystemIntro from './components/SystemIntro.jsx'
import Sidebar from './components/Sidebar.jsx'
import Hero from './components/Hero.jsx'
import Projects from './components/Projects.jsx'
import Experience from './components/Experience.jsx'
import Skills from './components/Skills.jsx'
import { navLinks } from './data.js'

// Sections that are finished (the rest still show placeholders)
const builtSections = ['#top', '#projects', '#experience', '#skills']

function App() {
  const [accepted, setAccepted] = useState(false)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme)

  function toggleTheme(event) {
    const root = document.documentElement
    const next = theme === 'dark' ? 'light' : 'dark'
    function applyTheme() {
      root.dataset.theme = next
      document.querySelector('meta[name="theme-color"]').content =
        getComputedStyle(root).getPropertyValue('--bg').trim()
      setTheme(next)
      try {
        localStorage.setItem('zion-theme', next)
      } catch {
        // The switch still works for this visit without browser storage.
      }
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyTheme()
      return
    }
    if (!document.startViewTransition) {
      applyTheme()
      root.animate?.([{ opacity: 0.75 }, { opacity: 1 }], 220)
      return
    }

    // Start at the button even for keyboard activation. Reach the farthest corner.
    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    root.style.setProperty('--theme-origin', `${x}px ${y}px`)
    root.style.setProperty('--theme-radius', `${Math.ceil(radius) + 4}px`)
    // Include React's new icon in the browser's second snapshot.
    document.startViewTransition(() => flushSync(applyTheme))
  }

  if (!accepted) {
    return <SystemIntro onAccept={() => setAccepted(true)} />
  }

  return (
    <>
      <div className="site">
        <Sidebar theme={theme} onToggleTheme={toggleTheme} />
        <main className="site-main">
          <Hero />
          <Projects />
          <Experience />
          <Skills />
          {/* Temporary: one empty section per nav link we haven't built yet */}
          {navLinks
            .filter((link) => !builtSections.includes(link.href))
            .map((link) => (
              <section key={link.href} id={link.href.slice(1)} className="placeholder">
                <div className="section">
                  <h2>{link.label}</h2>
                  <p>Coming in a later step.</p>
                </div>
              </section>
            ))}
        </main>
      </div>

      {/* The "System window" opening that reveals the site (decoration only) */}
      <div className="site-opening" aria-hidden="true">
        <div className="site-opening-half site-opening-half--top" />
        <div className="site-opening-half site-opening-half--bottom" />
      </div>
    </>
  )
}

export default App

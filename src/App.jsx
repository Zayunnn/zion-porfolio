import { useState } from 'react'
import './App.css'
import SystemIntro from './components/SystemIntro.jsx'
import Sidebar from './components/Sidebar.jsx'
import Hero from './components/Hero.jsx'
import { navLinks } from './data.js'

function App() {
  const [accepted, setAccepted] = useState(false)

  if (!accepted) {
    return <SystemIntro onAccept={() => setAccepted(true)} />
  }

  return (
    <>
      <div className="site">
        <Sidebar />
        <main className="site-main">
          <Hero />
          {/* Temporary: one empty section per nav link (except Home, which is the hero now) */}
          {navLinks
            .filter((link) => link.href !== '#top')
            .map((link) => (
              <section key={link.href} id={link.href.slice(1)} className="section placeholder">
                <h2>{link.label}</h2>
                <p>Coming in a later step.</p>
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

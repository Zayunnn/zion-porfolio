import { useState } from 'react'
import './App.css'
import SystemIntro from './components/SystemIntro.jsx'
import Sidebar from './components/Sidebar.jsx'
import { navLinks } from './data.js'

function App() {
  const [accepted, setAccepted] = useState(false)

  if (!accepted) {
    return <SystemIntro onAccept={() => setAccepted(true)} />
  }

  return (
    <div className="site">
      <Sidebar />
      <main className="site-main">
        {/* Temporary: one empty section per nav link, replaced one by one in the next steps */}
        {navLinks.map((link) => (
          <section key={link.href} id={link.href.slice(1)} className="section placeholder">
            <h2>{link.label}</h2>
            <p>Coming in a later step.</p>
          </section>
        ))}
      </main>
    </div>
  )
}

export default App

import { useState } from 'react'
import './App.css'
import SystemIntro from './components/SystemIntro.jsx'

function App() {
  const [accepted, setAccepted] = useState(false)

  if (!accepted) {
    return <SystemIntro onAccept={() => setAccepted(true)} />
  }

  return (
    <main className="site">
      <h1>Access granted</h1>
      <p>The main website will be built here.</p>
    </main>
  )
}

export default App

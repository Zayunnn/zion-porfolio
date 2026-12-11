import { useState } from 'react'
import './App.css'
import SystemIntro from './components/SystemIntro.jsx'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <SystemIntro />
      
    </>
  )
}

export default App

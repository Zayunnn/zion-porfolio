import { useEffect, useState } from 'react'
import './SystemIntro.css'

// The message, split into parts so "Player" stays bold while it types out
const MESSAGE = [
  { text: 'You have met the requirements to become a ' },
  { br: true },
  { text: 'Software Developer', strong: true },
  { text: '.' },
  { br: true },
  { br: true },
  { text: 'Will you accept?' },
]
const FULL_TEXT = MESSAGE.map((part) => (part.br ? ' ' : part.text)).join('')
const TOTAL_LETTERS = MESSAGE.reduce((sum, part) => sum + (part.text?.length ?? 0), 0)

const TYPE_START_MS = 1900 // wait for the panel to open before typing
const TYPE_SPEED_MS = 15 // time between letters

// Shows the first `count` letters; the rest stay in place but invisible
function TypedMessage({ count }) {
  let start = 0
  return MESSAGE.map((part, i) => {
    if (part.br) return <br key={i} />
    const shown = part.text.slice(0, Math.max(0, count - start))
    const rest = part.text.slice(shown.length)
    start += part.text.length
    const Tag = part.strong ? 'strong' : 'span'
    return (
      <Tag key={i}>
        {shown}
        <span className="system-untyped">{rest}</span>
      </Tag>
    )
  })
}

export default function SystemIntro() {
  const [count, setCount] = useState(0)
  const typingDone = count >= TOTAL_LETTERS

  // Every time `count` changes, schedule the next letter. Stop when all are shown.
  useEffect(() => {
    if (typingDone) return
    const delay = count === 0 ? TYPE_START_MS : TYPE_SPEED_MS
    const timer = setTimeout(() => setCount(count + 1), delay)
    return () => clearTimeout(timer)
  }, [count, typingDone])

  return (
    <div className="system-intro">
      <div className="system-frame">
        <div className="system-bar system-bar--top" aria-hidden="true" />

        <section
          className="system-window"
          role="dialog"
          aria-modal="true"
          aria-labelledby="system-title"
          aria-describedby="system-message"
        >
          <header className="system-header">
            <span className="system-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v6M12 16.5v.5" />
              </svg>
            </span>
            <h2 id="system-title" className="system-title">Notification</h2>
          </header>

          <p id="system-message" className="system-message">
            <span className="sr-only">{FULL_TEXT}</span>
            <span aria-hidden="true">
              <TypedMessage count={count} />
            </span>
          </p>

          <button
            type="button"
            className={`system-button${typingDone ? ' is-ready' : ''}`}
            disabled={!typingDone}
          >
            Accept
          </button>
        </section>

        <div className="system-bar system-bar--bottom" aria-hidden="true" />
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import './SystemIntro.css'

const ROLE = 'Software Developer'

// The message, split into parts so the role stays bold while it types out
const MESSAGE = [
  { text: 'You have met the requirements to become a ' },
  { br: true },
  { text: ROLE, strong: true },
  { text: '.' },
  { br: true },
  { br: true },
  { text: 'Will you accept?' },
]
const FULL_TEXT = MESSAGE.map((part) => (part.br ? ' ' : part.text)).join('')
const TOTAL_LETTERS = MESSAGE.reduce((sum, part) => sum + (part.text?.length ?? 0), 0)

// true when the visitor's device is set to "reduce motion" (an accessibility setting)
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const TYPE_START_MS = 1900 // wait for the panel to open before typing
const TYPE_SPEED_MS = 15 // time between letters
const PROGRESS_STEP_MS = 25 // +2% per tick, so 0 → 100% takes about 1.2s
const PAUSE_AT_100_MS = 400 // hold at 100% for a moment before closing
const CLOSE_MS = REDUCED_MOTION ? 300 : 1000 // must match the closing animations in SystemIntro.css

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

export default function SystemIntro({ onAccept }) {
  const [count, setCount] = useState(REDUCED_MOTION ? TOTAL_LETTERS : 0)
  const [phase, setPhase] = useState('intro') // 'intro' → 'registering' → 'closing'
  const [progress, setProgress] = useState(0)
  const typingDone = count >= TOTAL_LETTERS
  const accepted = phase !== 'intro'
  const buttonRef = useRef(null)

  // Typing: every time `count` changes, schedule the next letter
  useEffect(() => {
    if (typingDone) return
    const delay = count === 0 ? TYPE_START_MS : TYPE_SPEED_MS
    const timer = setTimeout(() => setCount(count + 1), delay)
    return () => clearTimeout(timer)
  }, [count, typingDone])

  // When ACCEPT becomes clickable, move keyboard focus to it
  useEffect(() => {
    if (typingDone) buttonRef.current?.focus()
  }, [typingDone])

  // Registering: fill the bar, pause at 100%, then start closing
  useEffect(() => {
    if (phase !== 'registering') return
    let timer
    if (progress < 100) {
      timer = setTimeout(() => setProgress(progress + 2), PROGRESS_STEP_MS)
    } else {
      timer = setTimeout(() => setPhase('closing'), PAUSE_AT_100_MS)
    }
    return () => clearTimeout(timer)
  }, [phase, progress])

  // Closing: let the collapse animation play, then tell App to show the site
  useEffect(() => {
    if (phase !== 'closing') return
    const timer = setTimeout(onAccept, CLOSE_MS)
    return () => clearTimeout(timer)
  }, [phase, onAccept])

  return (
    <div className={`system-intro${phase === 'closing' ? ' is-closing' : ''}`}>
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

          <div className="system-body">
            <p id="system-message" className={`system-message${accepted ? ' is-hidden' : ''}`}>
              <span className="sr-only">{FULL_TEXT}</span>
              <span aria-hidden="true">
                <TypedMessage count={count} />
              </span>
            </p>

            <div className={`system-progress${accepted ? ' is-visible' : ''}`} aria-hidden={!accepted}>
              <p className="system-progress-label">
                <span>Registering {ROLE}…</span>
                <span>{progress}%</span>
              </p>
              <div
                className="system-progress-track"
                role="progressbar"
                aria-label={`Registering ${ROLE}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <div className="system-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

          <button
            ref={buttonRef}
            type="button"
            className={`system-button${typingDone ? ' is-ready' : ''}${accepted ? ' is-accepted' : ''}`}
            disabled={!typingDone || accepted}
            onClick={() => setPhase('registering')}
          >
            {accepted ? 'Accepted' : 'Accept'}
          </button>
        </section>

        <div className="system-bar system-bar--bottom" aria-hidden="true" />
      </div>

      {!accepted && (
        <button type="button" className="system-skip" onClick={onAccept}>
          Skip intro
        </button>
      )}
    </div>
  )
}

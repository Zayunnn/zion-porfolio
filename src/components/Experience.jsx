import { useCallback, useEffect, useRef, useState } from 'react'
import { experience, nextQuest, profile } from '../data.js'
import './Experience.css'

const RUN_MS = 850

// Pixel icons share an 18 by 16 grid. An entry without an icon gets a briefcase.
const pixelIcons = {
  folder: 'M1 1H7V2H8V4H17V5H18V14H17V15H1V14H0V2H1Z M2 3V13H16V6H6V3Z',
  paw: 'M1 4h3v5H1zM5 1h3v5H5zM10 1h3v5h-3zM14 4h3v5h-3zM6 8h6v2h2v2h1v3h-4v-1H7v1H3v-3h1v-2h2z',
  briefcase: 'M5 4V1H6V0H12V1H13V4H17V5H18V9H11V8H7V9H0V5H1V4Z M7 2H11V4H7Z M8 9H10V11H8Z M0 10H7V12H11V10H18V15H17V16H1V15H0Z',
  lock: 'M4 6V2H5V1H6V0H12V1H13V2H14V6H15V7H16V15H15V16H3V15H2V7H3V6Z M6 6H12V3H11V2H7V3H6Z M7 8H11V11H10V14H8V11H7Z',
}

function Checkpoint({ entry }) {
  return (
    <article className="quest-card">
      <h3>
        <svg aria-hidden="true" viewBox="0 0 18 16" fill="currentColor">
          <path fillRule="evenodd" d={pixelIcons[entry.icon] ?? pixelIcons.briefcase} />
        </svg>
        {entry.title}
      </h3>
      {entry.description && <p>{entry.description}</p>}
      {entry.role && <p>{entry.role}</p>}
      {entry.place && <p>{entry.place}</p>}
      {entry.points?.length > 0 && (
        <details>
          <summary>
            {entry.period === 'Completed' && (
              <svg aria-hidden="true" viewBox="0 0 12 10" fill="currentColor">
                <path d="M0 4h2v2h2V4h2V2h2V0h3v3H9v2H7v2H5v2H3V8H2V7H0Z" />
              </svg>
            )}
            {entry.period}<span>Details</span>
          </summary>
          <ul>
            {entry.points.map(point => <li key={point}>{point}</li>)}
          </ul>
        </details>
      )}
    </article>
  )
}

export default function Experience() {
  const screen = useRef(null)
  const [checkpoint, setCheckpoint] = useState(0)
  const [direction, setDirection] = useState(0)
  const last = checkpoint === experience.length
  const running = direction !== 0
  // Leave room for cards on the right. The final card opens on the left.
  const progress = checkpoint / Math.max(1, experience.length - 1)
  const playerX = last ? 70 : 18 + progress * 12

  const travelTo = useCallback((next) => {
    if (running || next === checkpoint) return
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDirection(Math.sign(next - checkpoint))
    }
    setCheckpoint(next)
  }, [checkpoint, running])

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setDirection(0), RUN_MS)
    return () => clearTimeout(timer)
  }, [running])

  useEffect(() => {
    const display = screen.current

    function handleWheel(event) {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return

      // Let visitors read a long, expanded card before leaving the stop.
      const card = event.target.closest('.quest-card')
      if (card && card.scrollHeight > card.clientHeight) {
        const remaining = card.scrollHeight - card.clientHeight - card.scrollTop
        if (event.deltaY > 0 ? remaining > 1 : card.scrollTop > 1) return
      }

      const next = checkpoint + Math.sign(event.deltaY)
      // At either end, the next outward scroll continues through the page.
      if (!running && (next < 0 || next > experience.length)) return

      event.preventDefault()
      if (!running) travelTo(next)
    }

    // Only the actual display owns the wheel. The bezel and page scroll normally.
    display.addEventListener('wheel', handleWheel, { passive: false })
    return () => display.removeEventListener('wheel', handleWheel)
  }, [checkpoint, running, travelTo])

  return (
    <section id="experience" className="journey band" aria-labelledby="experience-title">
      <div className="section monitor">
        <div className="monitor-heading">
          <h2 className="section-title" id="experience-title">Experience</h2>
          <span className="monitor-hint">
            <svg width="16" height="21" viewBox="0 0 16 21" fill="none" aria-hidden="true">
              <rect x="1" y="1" width="14" height="19" rx="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 5v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Scroll inside the screen
          </span>
        </div>

        <div className="monitor-frame">
          <div
            ref={screen}
            className={`journey-scene${running ? ' is-running' : ''}${direction < 0 ? ' go-left' : ''}`}
            style={{
              '--progress': checkpoint / Math.max(1, experience.length),
              '--player-x': `${playerX}%`,
              '--run-time': `${RUN_MS}ms`,
            }}
          >
            <div className="journey-landscape" aria-hidden="true" />
            <div className="journey-path" aria-hidden="true" />
            <div className="journey-player" aria-hidden="true" />
            <div className="journey-stop" aria-live="polite">
              {!running && (
                <div className={last ? 'is-last' : undefined} key={checkpoint}>
                  <svg className="quest-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path className="wire-wide" d={last
                      ? 'M100 100H72V4H66V0H0'
                      : 'M8 100H0V5H4V0H72V5H76V22H100'} />
                    <path className="wire-narrow" d="M100 100H0V0" />
                  </svg>
                  <Checkpoint entry={last ? nextQuest : experience[checkpoint]} />
                </div>
              )}
            </div>
            {experience.length > 0 && (
              <button type="button" className="quest-nav" aria-disabled={running}
                onClick={() => travelTo(last ? 0 : checkpoint + 1)}>
                {last ? '↶ Restart' : 'Next checkpoint →'}
              </button>
            )}
          </div>
          <div className="monitor-chin" aria-hidden="true">{profile.firstName[0]}.{profile.lastName}</div>
        </div>
        <div className="monitor-stand" aria-hidden="true" />
      </div>
    </section>
  )
}

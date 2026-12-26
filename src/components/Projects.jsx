import { useCallback, useEffect, useRef, useState } from 'react'
import { projects } from '../data.js'
import Icon from './Icons.jsx'
import './Projects.css'

// How often the ring turns by itself, in milliseconds. Use 0 to turn this off.
const AUTO_ROTATE_MS = 0
// Minimum time between two mouse-wheel turns, so one flick doesn't spin past everything.
const WHEEL_COOLDOWN_MS = 500

export default function Projects() {
  // Keep the future slots from the original portfolio as carousel entries.
  const lockedProjectSlots = 1

  const carouselItems = [
    ...projects.map((project, index) => ({
      id: `project-${index}`,
      type: 'project',
      project,
      number: index + 1,
    })),
    ...Array.from({ length: lockedProjectSlots }, (_, index) => ({
      id: `locked-${index}`,
      type: 'locked',
      number: projects.length + index + 1,
    })),
  ]

  const itemCount = carouselItems.length

  // `step` is where the ring should end up. It keeps counting up or down forever.
  // `spin` is where the ring is right now, and glides toward `step`.
  const [step, setStep] = useState(0)
  const [spin, setSpin] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const spinRef = useRef(0)

  const stageRef = useRef(null)
  const wheelTurns = useRef(0)
  const lastWheelTurn = useRef(0)
  const pointerStartX = useRef(null)
  const didSwipe = useRef(false)

  const activeIndex = ((step % itemCount) + itemCount) % itemCount
  const activeItem = carouselItems[activeIndex]
  const activeProject = activeItem?.type === 'project' ? activeItem.project : null

  const navigate = useCallback((direction) => {
    setStep((current) => current + direction)
  }, [])

  // Turn the ring the shortest way to the card that was clicked.
  const goTo = (index) => {
    let difference = index - activeIndex
    if (difference > itemCount / 2) difference -= itemCount
    if (difference < -itemCount / 2) difference += itemCount
    navigate(difference)
  }

  // Animate the ring, one frame at a time, so cards travel along the circle.
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame

    const tick = () => {
      const gap = step - spinRef.current
      const arrived = reduceMotion || Math.abs(gap) < 0.002
      spinRef.current = arrived ? step : spinRef.current + gap * 0.09
      setSpin(spinRef.current)
      if (!arrived) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [step])

  // Auto-rotate. The timer restarts after every turn.
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!AUTO_ROTATE_MS || isPaused || reduceMotion) return

    const timer = setTimeout(() => navigate(1), AUTO_ROTATE_MS)
    return () => clearTimeout(timer)
  }, [step, isPaused, navigate])

  // Mouse wheel. React's onWheel can't block page scrolling, so we add the listener ourselves.
  useEffect(() => {
    const stage = stageRef.current

    const handleWheel = (event) => {
      if (event.ctrlKey) return // leave pinch / ctrl zoom alone

      const delta =
        Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      if (delta === 0) return

      // Only take over the wheel once the whole carousel is on screen.
      const box = stage.getBoundingClientRect()
      if (box.top < 0 || box.bottom > window.innerHeight) return

      const now = performance.now()
      if (now - lastWheelTurn.current < WHEEL_COOLDOWN_MS) {
        event.preventDefault()
        return
      }

      // The pointer has to be on a picture, not on the empty space around it.
      if (!event.target.closest('.project-stage-card')) return

      const direction = Math.sign(delta)

      // After one full lap, let the page scroll again so visitors aren't stuck.
      if (Math.abs(wheelTurns.current + direction) > itemCount - 1) return

      event.preventDefault()
      lastWheelTurn.current = now
      wheelTurns.current += direction
      navigate(direction)
    }

    const resetTurns = () => {
      wheelTurns.current = 0
    }

    stage.addEventListener('wheel', handleWheel, { passive: false })
    stage.addEventListener('mouseleave', resetTurns)

    return () => {
      stage.removeEventListener('wheel', handleWheel)
      stage.removeEventListener('mouseleave', resetTurns)
    }
  }, [itemCount, navigate])

  const handlePointerDown = (event) => {
    pointerStartX.current = event.clientX
    didSwipe.current = false
  }

  const handlePointerUp = (event) => {
    if (pointerStartX.current === null) return

    const distance = event.clientX - pointerStartX.current
    pointerStartX.current = null

    if (Math.abs(distance) > 55) {
      didSwipe.current = true
      navigate(distance < 0 ? 1 : -1)
    }
  }

  const handlePointerCancel = () => {
    pointerStartX.current = null
    didSwipe.current = false
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      navigate(1)
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      navigate(-1)
    }
  }

  return (
    <section id="projects" className="band">
      <div className="section projects-section">
        <div className="projects-heading">
          <div>
            <h2 className="section-title">Featured projects</h2>
          </div>

          <div className="system-heading-label">[ PROJECTS ARCHIVE ]</div>
        </div>

        <div className="project-carousel-progress" aria-label={`Project ${activeIndex + 1} of ${itemCount}`}>
          <span className="project-carousel-count">
            {String(activeIndex + 1).padStart(2, '0')}
            <span> / {String(itemCount).padStart(2, '0')}</span>
          </span>
          <div className="project-progress-track" aria-hidden="true">
            <span style={{ width: `${((activeIndex + 1) / itemCount) * 100}%` }} />
          </div>
        </div>

        <div className="project-carousel">
          <button
            type="button"
            className="project-carousel-button is-prev"
            onClick={() => navigate(-1)}
            aria-label="Previous project"
          >
            <span aria-hidden="true">←</span>
          </button>

          <div
            ref={stageRef}
            className="project-stage"
            role="region"
            aria-roledescription="carousel"
            aria-label="Selected developer projects"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
          >
            <div className="project-stage-glow" aria-hidden="true" />
            <div className="project-stage-floor" aria-hidden="true" />

            {carouselItems.map((item, index) => {
              // Every card gets its own spot on the circle.
              const angle = ((index - spin) / itemCount) * Math.PI * 2
              const depth = (Math.cos(angle) + 1) / 2 // 1 = front, 0 = back

              const cardStyle = {
                '--card-x': `${Math.sin(angle) * 50}%`,
                '--card-y': `${(depth - 1) * 36}%`,
                '--card-rotation': `${-Math.sin(angle) * 34}deg`,
                '--card-scale': 0.55 + depth * 0.45,
                '--card-opacity': 0.45 + depth * 0.55,
                '--card-blur': `${(1 - depth) * 1.2}px`,
                zIndex: Math.round(depth * 100),
              }

              const isActive = index === activeIndex
              const stepsAway = Math.abs(index - activeIndex)
              const isNeighbor = Math.min(stepsAway, itemCount - stepsAway) <= 1

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`project-stage-card ${isActive ? 'is-active' : ''} ${item.type === 'locked' ? 'is-locked' : ''}`}
                  style={cardStyle}
                  onClick={() => {
                    if (didSwipe.current) {
                      didSwipe.current = false
                      return
                    }
                    goTo(index)
                  }}
                  aria-label={
                    item.type === 'project'
                      ? `Show project ${item.project.title}`
                      : `Show locked project slot ${item.number}`
                  }
                  aria-pressed={isActive}
                  tabIndex={isNeighbor ? 0 : -1}
                >
                  {item.type === 'project' ? (
                    <>
                      <div className="project-stage-image-wrap">
                        {item.project.image ? (
                          <img
                            className="project-stage-image"
                            src={item.project.image}
                            alt={`Preview of ${item.project.title}`}
                            draggable="false"
                          />
                        ) : (
                          <div className="project-stage-empty">
                            <Icon name="image" size={38} />
                            <span>VISUAL DATA UNAVAILABLE</span>
                          </div>
                        )}
                      </div>

                      <div className="project-stage-topline">
                        <span>NO. {String(item.number).padStart(3, '0')}</span>
                        <span>
                          <i className="project-status-dot" />
                          PROJECT RECORD
                        </span>
                      </div>

                      <div className="project-stage-overlay">
                        <span>VISUAL PREVIEW</span>
                        <span>SYS_{String(item.number).padStart(3, '0')}</span>
                      </div>
                      <div className="project-stage-scanline" aria-hidden="true" />
                      <div className="project-stage-corners" aria-hidden="true" />
                    </>
                  ) : (
                    <div className="project-stage-locked-content">
                      <span className="project-stage-locked-number">
                        NO. {String(item.number).padStart(3, '0')} // RESTRICTED
                      </span>
                      <span className="project-stage-lock-icon">
                        <Icon name="lock" size={36} />
                      </span>
                      <strong>PROJECT SLOT LOCKED</strong>
                      <span>LEVEL UP TO UNLOCK</span>
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            className="project-carousel-button is-next"
            onClick={() => navigate(1)}
            aria-label="Next project"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <div className="project-featured-info" key={activeItem?.id} aria-live="polite">
            {activeProject ? (
              <>
                <h3 className="project-featured-title">{activeProject.title}</h3>
                <p className="project-featured-description">
                  {activeProject.description}
                </p>

                {activeProject.tags?.length > 0 && (
                  <div className="project-featured-tech">
                    <ul className="project-tags" aria-label="Project technologies">
                      {activeProject.tags.map((tag) => (
                        <li key={tag} className="chip">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="project-featured-links">
                  {activeProject.demoUrl ? (
                    <a href={activeProject.demoUrl} target="_blank" rel="noreferrer">
                      <span>LIVE DEMO</span>
                      <Icon name="external-link" size={14} />
                    </a>
                  ) : (
                    <span className="project-link-disabled">LIVE DEMO UNAVAILABLE</span>
                  )}

                  {activeProject.codeUrl ? (
                    <a href={activeProject.codeUrl} target="_blank" rel="noreferrer">
                      <span>SOURCE CODE</span>
                      <Icon name="github" size={14} />
                    </a>
                  ) : (
                    <span className="project-link-disabled">SOURCE UNAVAILABLE</span>
                  )}
                </div>
              </>
            ) : (
              <div className="project-featured-locked">
                <h3 className="project-featured-title">PROJECT SLOT LOCKED</h3>
                <p className="project-featured-description">
                  Level up to unlock another project record. More work will appear here as the archive grows.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
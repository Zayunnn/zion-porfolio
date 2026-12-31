import { useEffect, useRef, useState } from 'react'
import { drawChibi } from './drawChibi.js'

const motionQuery = '(prefers-reduced-motion: reduce)'

export default function Chibi() {
  const canvas = useRef(null)
  const angle = useRef(0.32)
  const speed = useRef(0)
  const drag = useRef(null)
  const [paused, setPaused] = useState(() => matchMedia(motionQuery).matches)

  function turn(radians) {
    angle.current += radians
    drawChibi(canvas.current, angle.current)
  }

  useEffect(() => {
    const motion = matchMedia(motionQuery)
    function updateMotion() {
      setPaused(motion.matches)
    }
    motion.addEventListener('change', updateMotion)
    return () => motion.removeEventListener('change', updateMotion)
  }, [])

  // Only run the rotation loop while the avatar is visible.
  useEffect(() => {
    const element = canvas.current
    let frame
    let last
    speed.current = 0
    function tick(now) {
      frame = requestAnimationFrame(tick)
      const dt = Math.min((now - last) / 1000, 0.05)
      if (dt < 1 / 40) return
      last = now
      if (drag.current) return
      // Linger on the face and turn slightly faster through the back.
      const autoSpeed = 0.54 - 0.32 * Math.cos(angle.current)
      speed.current += (autoSpeed - speed.current) * (1 - Math.exp(-3 * dt))
      turn(speed.current * dt)
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting) return
      turn(0)
      if (!paused) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [paused])

  function grab(event) {
    if (event.button !== 0 || drag.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      id: event.pointerId, x: event.clientX, time: event.timeStamp,
      scale: Math.PI * 2 / event.currentTarget.clientWidth,
    }
    speed.current = 0
  }

  function spin(event) {
    const pointer = drag.current
    if (pointer?.id !== event.pointerId) return
    const delta = (event.clientX - pointer.x) * pointer.scale
    const dt = Math.max(8, event.timeStamp - pointer.time)
    speed.current = Math.max(-9, Math.min(9, delta * 1000 / dt))
    pointer.x = event.clientX
    pointer.time = event.timeStamp
    turn(delta)
  }

  function release(event) {
    if (drag.current?.id !== event.pointerId) return
    if (event.timeStamp - drag.current.time > 90 || event.type === 'pointercancel') {
      speed.current = 0
    }
    drag.current = null
  }

  const label = paused ? 'Start rotation' : 'Pause rotation'
  return (
    <div className="chibi">
      <div className="chibi-stage">
        <canvas ref={canvas} width="640" height="1040" role="img"
          aria-label="Zion in a blue uniform and glasses. Drag sideways to rotate."
          onPointerDown={grab} onPointerMove={spin} onPointerUp={release}
          onPointerCancel={release} onLostPointerCapture={release} />
      </div>
      <div className="chibi-controls">
        <button type="button" aria-label="Rotate left" onClick={() => turn(-Math.PI / 6)}>
          <svg viewBox="0 0 32 20" aria-hidden="true"><path d="M30 14Q10 14 3 6m1 8L3 6l9-1"/></svg>
        </button>
        <button type="button" title={label} aria-label={label} onClick={() => setPaused(!paused)}>
          <svg viewBox="0 0 32 20" aria-hidden="true">
            <path d={paused ? 'M12 4v12l10-6Z' : 'M13 5v10m6-10v10'} />
          </svg>
        </button>
        <button type="button" aria-label="Rotate right" onClick={() => turn(Math.PI / 6)}>
          <svg viewBox="0 0 32 20" aria-hidden="true"><path d="M2 14Q22 14 29 6m-1 8 1-8-9-1"/></svg>
        </button>
      </div>
    </div>
  )
}

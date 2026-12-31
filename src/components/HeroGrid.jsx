import { useEffect, useRef } from 'react'

const SPACING = 26
const RADIUS = 200
const FOLLOW_MS = 75

// Size a large Z to the hero and centre it.
function measureZ(width, height) {
  const tall = Math.min(height * .76, width)
  const wide = Math.min(width * .8, tall * .9)
  const stroke = Math.max(SPACING * 1.5, Math.min(SPACING * 3, tall * .14))
  return { left: (width - wide) / 2, top: (height - tall) / 2, wide, tall, stroke }
}

// Two horizontal bars joined by a diagonal from top right to bottom left.
function isInZ(x, y, { left, top, wide, tall, stroke }) {
  const u = x - left
  const v = y - top
  if (u < 0 || u > wide || v < 0 || v > tall) return false
  const diagonal = wide * (1 - v / tall)
  return v <= stroke || v >= tall - stroke || Math.abs(u - diagonal) <= stroke * .7
}

export default function HeroGrid() {
  const gridRef = useRef(null)

  useEffect(() => {
    const canvas = gridRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const hero = canvas.parentElement
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width, height, focus, target, letter
    let frame = 0
    let lastTime = 0

    // Park a faint highlight between the heading and the ID when idle.
    function restingSpot() {
      return { x: width * .59, y: height * .33, strength: width > 740 ? .38 : 0, z: 0 }
    }

    function letterSpot() {
      return { x: width / 2, y: height / 2, strength: 0, z: 1 }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height)
      for (let y = SPACING / 2; y < height; y += SPACING) {
        for (let x = SPACING / 2; x < width; x += SPACING) {
          const dx = focus.x - x
          const dy = focus.y - y
          const distanceSquared = dx * dx + dy * dy
          const falloff = Math.max(0, 1 - distanceSquared / (RADIUS * RADIUS))
          const light = falloff * falloff * focus.strength
          // Pull nearby squares a few pixels toward the pointer.
          const px = x + dx * light * .1
          const py = y + dy * light * .1
          let size = 2 + light * 3.5
          let alpha = .09 + light * .68

          // Grow and brighten the squares that make up the Z.
          if (focus.z > 0 && isInZ(x, y, letter)) {
            size += (SPACING * .42 - size) * focus.z
            alpha += (.34 - alpha) * focus.z
          }
          ctx.globalAlpha = alpha
          ctx.fillRect(px - size / 2, py - size / 2, size, size)
        }
      }
    }

    // Ease toward the pointer and stop requesting frames once settled.
    function tick(now) {
      const step = 1 - Math.exp(-Math.max(0, now - lastTime) / FOLLOW_MS)
      lastTime = now
      focus.x += (target.x - focus.x) * step
      focus.y += (target.y - focus.y) * step
      focus.strength += (target.strength - focus.strength) * step
      focus.z += (target.z - focus.z) * step
      const settled = Math.hypot(target.x - focus.x, target.y - focus.y) < .25
        && Math.abs(target.strength - focus.strength) < .005
        && Math.abs(target.z - focus.z) < .005
      if (settled) focus = target
      draw()
      frame = settled ? 0 : requestAnimationFrame(tick)
    }

    function follow(point) {
      if (!focus) return
      target = point
      if (motion.matches) {
        focus = target
        draw()
        return
      }
      if (frame) return
      lastTime = performance.now()
      frame = requestAnimationFrame(tick)
    }

    function move(event) {
      if (event.pointerType === 'touch') return
      if (event.target.closest('.hero-name, .id-card')) {
        if (!target?.z) follow(letterSpot())
        return
      }
      if (motion.matches) {
        if (target?.z) follow(restingSpot())
        return
      }
      const bounds = canvas.getBoundingClientRect()
      // Keep small lettering legible when the pointer crosses the text.
      const overText = event.target.closest('.hero-tagline, .hero-role, .btn-ghost')
      follow({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
        strength: overText ? .28 : 1,
        z: 0,
      })
    }

    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      width = canvas.clientWidth
      height = canvas.clientHeight
      const scale = Math.min(window.devicePixelRatio, 2)
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.fillStyle = getComputedStyle(canvas).color
      letter = measureZ(width, height)
      focus = target?.z ? letterSpot() : restingSpot()
      target = focus
      draw()
    }

    const dimensions = new ResizeObserver(reset)
    dimensions.observe(canvas)
    const theme = new MutationObserver(reset)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })

    const events = new AbortController()
    const options = { signal: events.signal }
    const rest = () => follow(restingSpot())
    // The swinging card can move under a stationary cursor.
    hero.addEventListener('pointerover', move, options)
    hero.addEventListener('pointermove', move, options)
    hero.addEventListener('pointerleave', rest, options)
    hero.addEventListener('pointercancel', rest, options)
    window.addEventListener('blur', rest, options)
    motion.addEventListener('change', reset, options)

    return () => {
      events.abort()
      dimensions.disconnect()
      theme.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas className="hero-grid" ref={gridRef} aria-hidden="true" />
}
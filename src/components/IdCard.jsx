import { useEffect, useId, useRef } from 'react'
import { idCard, profile } from '../data.js'
import { createCardAura } from './cardAura.js'
import photo from '../assets/zion.png'
import './IdCard.css'

// ---------- Physics settings (try changing these!) ----------
const STRAP_POINTS = 11 // the strap is a chain of 11 invisible points: the hook (0) ... the clip (10)
const CLIP = STRAP_POINTS - 1 // the last strap point holds the card's clip
const MIDDLE = STRAP_POINTS // one extra point: the middle of the card
const SEGMENT = 20 // gap between strap points: 10 gaps x 20px = a 200px strap
const CARD_MIDDLE = 210 // distance from the clip to the middle of the card
const CARD_LIGHTNESS = 0.1 // the card is 10x heavier than the strap, so it gets pushed less
const GRAVITY = 0.5 // downward pull on every point, every step
const DAMPING = 0.98 // smooths the movement
const SWING_FORCE = 0.045 // strength of the continuous side-to-side sway
const SWING_SPEED = 0.0012 // lower = slower swing; higher = faster swing
const STIFFNESS = 12 // how many times per step the gaps get fixed (more = less stretchy)
const STEP_MS = 1000 / 60 // 60 physics steps per second, on any screen

// Both ribbons follow the chain and meet at the gold swivel ring.
const STRAP_SPREAD = 56
const RING_OFFSET = 40 // pixels above the rotation pivot

function ribbonPath(points, down, side) {
  const clip = points[CLIP]
  const mid = points[CLIP / 2]
  const startX = side * STRAP_SPREAD
  const endX = clip.x - down.x * RING_OFFSET + side * 4 * down.y
  const endY = clip.y - down.y * RING_OFFSET - side * 4 * down.x
  // Follow the chain's bend without copying the sharp folds of individual links.
  const controlX = (startX + endX) / 2 + (mid.x - clip.x / 2)
  const controlY = endY / 2 + (mid.y - clip.y / 2)
  const start = startX + ' 0'
  const end = endX.toFixed(1) + ' ' + endY.toFixed(1)
  const bend = ' Q ' + controlX.toFixed(1) + ' ' + controlY.toFixed(1) + ' '
  // The print reads down one side and up the other.
  return side < 0 ? 'M ' + start + bend + end : 'M ' + end + bend + start
}

// Each point knows where it is (x, y), where it was one step ago (px, py),
// and how easily it gets pushed around (lightness: 0 = never, 1 = strap, 0.1 = card).
// sideways = true: the strap starts sticking out to the side, so the card swings in.
function createPoints(sideways) {
  const points = []
  for (let i = 0; i < STRAP_POINTS; i++) {
    const x = sideways ? i * SEGMENT * 0.95 : 0
    const y = sideways ? 0 : i * SEGMENT
    const lightness = i === 0 ? 0 : i === CLIP ? CARD_LIGHTNESS : 1
    points.push({ x, y, px: x, py: y, lightness })
  }
  // The card's middle, hanging straight below the clip
  const clip = points[CLIP]
  const y = clip.y + CARD_MIDDLE
  points.push({ x: clip.x, y, px: clip.x, py: y, lightness: CARD_LIGHTNESS })
  return points
}

function Ribbon({ pathRef }) {
  const id = useId()
  return (
    <g>
      <defs><path id={id} ref={pathRef} /></defs>
      <use href={'#' + id} className="lanyard-edge" />
      <use href={'#' + id} className="lanyard-strap" />
      <text className="lanyard-text" dy="3.5" textAnchor="middle">
        <textPath href={'#' + id} startOffset="50%">{idCard.strap}</textPath>
      </text>
    </g>
  )
}

export default function IdCard({ trailRef }) {
  // Refs give us the real elements on the page, so the loop can move them directly
  const boxRef = useRef(null)
  const leftRef = useRef(null)
  const rightRef = useRef(null)
  const cardRef = useRef(null)

  useEffect(() => {
    const box = boxRef.current
    const left = leftRef.current
    const right = rightRef.current
    const card = cardRef.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const background = trailRef?.current
    const aura = background && createCardAura(background, box, card)
    let reduced = motion.matches
    let points = createPoints(!reduced)
    let cardHalfWidth = card.offsetWidth / 2
    let visible = true
    let hovered = false

    let pointer = null // while dragging: where the pointer is (measured from the hook)
    let grabSpot = null // where on the card you grabbed it, in the card's own directions
    let frameId = 0 // the next animation frame (0 = the loop is asleep)
    let lastTime = 0
    let timeBank = 0 // time waiting to be turned into physics steps
    let swingTime = 0 // elapsed physics time used by the continuous sway

    // The card's "down" direction: from the clip toward its middle (length 1)
    function cardDown() {
      const clip = points[CLIP]
      const middle = points[MIDDLE]
      const length = Math.hypot(middle.x - clip.x, middle.y - clip.y) || 0.001
      return { x: (middle.x - clip.x) / length, y: (middle.y - clip.y) / length }
    }

    // While dragging: slide the card so the spot you grabbed stays under the pointer
    function holdCard() {
      const clip = points[CLIP]
      const middle = points[MIDDLE]
      const down = cardDown()
      const spotX = clip.x + grabSpot.down * down.x + grabSpot.across * down.y
      const spotY = clip.y + grabSpot.down * down.y - grabSpot.across * down.x
      const moveX = pointer.x - spotX
      const moveY = pointer.y - spotY
      clip.x += moveX
      clip.y += moveY
      middle.x += moveX
      middle.y += moveY
    }

    // One physics step. A gentle repeating force keeps the lanyard swaying.
    function step() {
      swingTime += STEP_MS
      const swing = reduced
        ? 0
        : Math.sin(swingTime * SWING_SPEED) * SWING_FORCE

      // 1. Each point keeps going the way it was going, plus gravity and sway
      for (const p of points) {
        if (p.lightness === 0) continue // the hook never moves
        const vx = (p.x - p.px) * DAMPING
        const vy = (p.y - p.py) * DAMPING
        p.px = p.x
        p.py = p.y
        p.x += vx + swing
        p.y += vy + GRAVITY
      }

      // 2. Pull neighbors back to the right distance; lighter points get pushed more.
      //    Repeating it makes the strap less stretchy.
      for (let k = 0; k < STIFFNESS; k++) {
        for (let i = 0; i < points.length - 1; i++) {
          const a = points[i]
          const b = points[i + 1]
          const gap = i + 1 === MIDDLE ? CARD_MIDDLE : SEGMENT
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.hypot(dx, dy) || 0.001
          const fix = (dist - gap) / dist
          const total = a.lightness + b.lightness
          a.x += dx * fix * (a.lightness / total)
          a.y += dy * fix * (a.lightness / total)
          b.x -= dx * fix * (b.lightness / total)
          b.y -= dy * fix * (b.lightness / total)
        }
        // 3. While dragging, the pointer holds the card
        if (pointer) holdCard()
      }
    }

    // Copy the points onto the page: the strap's shape, and the card's position + tilt
    function draw(now = performance.now()) {
      const clip = points[CLIP]
      const down = cardDown()
      left.setAttribute('d', ribbonPath(points, down, -1))
      right.setAttribute('d', ribbonPath(points, down, 1))
      const angle = (Math.atan2(down.y, down.x) * 180) / Math.PI - 90
      card.style.transform =
        `translate(${(clip.x - cardHalfWidth).toFixed(1)}px, ${(clip.y - 6).toFixed(1)}px) ` +
        `rotate(${angle.toFixed(2)}deg)`
      aura?.draw(now, clip, down, Boolean(pointer), hovered, reduced)
    }

    // The animation loop: runs before each screen refresh
    function tick(now) {
      timeBank += Math.min(now - lastTime, 100) // capped, e.g. after switching tabs
      lastTime = now
      while (timeBank >= STEP_MS) {
        step()
        timeBank -= STEP_MS
      }
      draw(now)
      frameId = reduced && !pointer ? 0 : requestAnimationFrame(tick)
    }

    function wake() {
      if (visible && !frameId && (!reduced || pointer)) {
        lastTime = performance.now()
        frameId = requestAnimationFrame(tick)
      }
    }

    // Pointer position, measured from the hook (the SVG's 0,0 point)
    function pointerToStrap(e) {
      const r = box.getBoundingClientRect()
      return { id: e.pointerId, x: e.clientX - (r.left + r.width / 2), y: e.clientY - r.top }
    }

    function onPointerDown(e) {
      if (e.button !== 0 || !e.isPrimary || pointer) return
      e.preventDefault()
      card.setPointerCapture(e.pointerId)
      pointer = pointerToStrap(e)
      // Remember the grabbed spot as "how far down the card" and "how far across it"
      const clip = points[CLIP]
      const down = cardDown()
      const dx = pointer.x - clip.x
      const dy = pointer.y - clip.y
      grabSpot = { down: dx * down.x + dy * down.y, across: dx * down.y - dy * down.x }
      card.classList.add('is-dragging')
      wake()
    }

    function onPointerMove(e) {
      if (pointer?.id === e.pointerId) pointer = pointerToStrap(e)
    }

    function onPointerUp(e) {
      if (pointer?.id !== e.pointerId) return
      pointer = null
      card.classList.remove('is-dragging')
      if (reduced) settle()
    }

    function settle() {
      points = createPoints(false)
      for (let i = 0; i < 400; i++) step()
      draw()
    }

    function resize() {
      cardHalfWidth = card.offsetWidth / 2
      aura?.resize()
      draw()
    }

    const events = new AbortController()
    const options = { signal: events.signal }
    card.addEventListener('pointerdown', onPointerDown, options)
    card.addEventListener('pointermove', onPointerMove, options)
    card.addEventListener('lostpointercapture', onPointerUp, options)
    card.addEventListener('pointerenter', e => { hovered = e.pointerType !== 'touch' }, options)
    card.addEventListener('pointerleave', () => { hovered = false }, options)
    motion.addEventListener('change', () => {
      reduced = motion.matches
      if (reduced && !pointer) settle()
      resize()
      wake()
    }, options)

    const dimensions = new ResizeObserver(resize)
    dimensions.observe(card)
    dimensions.observe(box)
    if (background) dimensions.observe(background)

    // A theme change doesn't resize the canvas. Redraw even when motion is off.
    const palette = new MutationObserver(() => {
      aura.updatePalette()
      draw()
    })
    if (aura) palette.observe(document.documentElement, { attributeFilter: ['data-theme'] })

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        wake()
      } else {
        cancelAnimationFrame(frameId)
        frameId = 0
      }
    })
    visibility.observe(background || box)
    if (reduced) settle()

    return () => {
      cancelAnimationFrame(frameId)
      dimensions.disconnect()
      palette.disconnect()
      visibility.disconnect()
      events.abort()
    }
  }, [trailRef])

  return (
    <div className="lanyard" ref={boxRef}>
      {/* The strap: drawn with SVG so the text follows its curve */}
      <svg className="lanyard-svg" aria-hidden="true">
        <Ribbon pathRef={leftRef} />
        <Ribbon pathRef={rightRef} />
      </svg>

      <div className="id-card" ref={cardRef}>
        <div className="id-card-clip" aria-hidden="true" />
        <div className="panel id-card-body">
          <div className="id-card-slot" aria-hidden="true" />
          <p className="id-card-row">
            <span>Developer ID</span>
            <span className="id-card-rank">{idCard.rank}</span>
          </p>
          <img
            className="id-card-photo"
            src={photo}
            alt={`Photo of ${profile.firstName} ${profile.lastName}`}
            width="600"
            height="600"
            draggable={false}
          />
          <p className="id-card-name">{profile.firstName} {profile.lastName}</p>
          <p className="id-card-role">{profile.role}</p>
          <p className="id-card-row id-card-footer">
            <span>{idCard.footer}</span>
            <span aria-hidden="true">Drag me</span>
          </p>
          <div className="id-card-barcode" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}

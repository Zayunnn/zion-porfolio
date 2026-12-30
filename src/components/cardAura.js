// Trail coordinates belong to the hero, so released pixels stay behind the card.
const ECHO_DELAYS = [1300, 270] // milliseconds behind the swing
const MAX_PIXELS = 72

export function createCardAura(canvas, box, card) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const body = card.querySelector('.id-card-body')
  const history = []
  const pixels = []
  let hookX, hookY, width, height, centerOffset, colors
  let previous, emission = 0

  function updatePalette() {
    colors = getComputedStyle(canvas).colorScheme === 'light'
      ? ['#00699a', '#007cbb', '#1353a1']
      : ['#42efff', '#25b9ff', '#247fe5']
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect()
    const anchor = box.getBoundingClientRect()
    const scale = Math.min(window.devicePixelRatio, 2)
    canvas.width = Math.round(bounds.width * scale)
    canvas.height = Math.round(bounds.height * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    hookX = anchor.left + anchor.width / 2 - bounds.left
    hookY = anchor.top - bounds.top
    width = body.offsetWidth
    height = body.offsetHeight
    centerOffset = body.offsetTop + height / 2 - 6
    updatePalette()
    reset()
  }

  function reset() {
    history.length = pixels.length = 0
    emission = 0
    previous = null
  }

  function drawEcho(pose, current, index) {
    const distance = Math.hypot(current.x - pose.x, current.y - pose.y)
    // The outlines vanish as the ID comes to rest or moves far away.
    const strength = Math.min(1, distance / 18, width / Math.max(1, distance))
    ctx.save()
    ctx.translate(pose.x, pose.y)
    ctx.rotate(pose.angle)
    ctx.globalAlpha = strength * (index ? .38 : .66)
    ctx.strokeStyle = colors[index + 1]
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(-width / 2, -height / 2, width, height, 5)
    ctx.stroke()
    ctx.restore()
  }

  function emit(pose, down, vx, vy, energy) {
    // Pick the trailing edge in the ID's own rotated coordinate system.
    const sideways = vx * down.y - vy * down.x
    const side = Math.abs(sideways) < 12 ? (Math.random() < .5 ? -1 : 1) : -Math.sign(sideways)
    const across = side * (width / 2 + 3)
    const along = (Math.random() - .5) * height
    const spread = 20 + energy * 76
    pixels.push({
      x: pose.x + down.y * across + down.x * along,
      y: pose.y - down.x * across + down.y * along,
      vx: side * (14 + Math.random() * spread) + vx * .06,
      vy: (Math.random() - .65) * spread - 8 + vy * .06,
      size: 3 + Math.floor(Math.random() * (4 + 4 * energy)),
      shade: Math.floor(Math.random() * colors.length),
      life: 1,
      duration: .55 + Math.random() * .75,
    })
  }

  function draw(now, clip, down, dragging, hovered, reduced) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (reduced || !width) return
    if (previous && now - previous.time > 180) reset()

    const pose = {
      time: now,
      x: hookX + clip.x + down.x * centerOffset,
      y: hookY + clip.y + down.y * centerOffset,
      angle: Math.atan2(-down.x, down.y),
    }
    const dt = previous ? (now - previous.time) / 1000 : 0
    history.push(pose)
    while (history[1]?.time <= now - ECHO_DELAYS[1]) history.shift()
    ECHO_DELAYS.forEach((delay, index) => {
      const past = history.findLast(sample => sample.time <= now - delay)
      if (past) drawEcho(past, pose, index)
    })

    if (dt > 0) {
      const vx = (pose.x - previous.x) / dt
      const vy = (pose.y - previous.y) / dt
      const energy = Math.min(1, Math.hypot(vx, vy) / (dragging ? 430 : 700))
      emission += dt * ((hovered ? 19 : 11) + energy * 60)
      while (emission >= 1 && pixels.length < MAX_PIXELS) {
        emit(pose, down, vx, vy, energy)
        emission--
      }
      emission = Math.min(emission, 1)
    }
    previous = pose

    for (let i = pixels.length - 1; i >= 0; i--) {
      const p = pixels[i]
      p.life -= dt / p.duration
      if (p.life <= 0) {
        pixels.splice(i, 1)
        continue
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
      ctx.fillStyle = colors[p.shade]
      ctx.globalAlpha = p.life * .95
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size)
    }
    ctx.globalAlpha = 1
  }

  return { resize, updatePalette, draw }
}

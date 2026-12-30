// Mist follows the ID at its edges. Released clouds keep moving in hero coordinates.
const INTENSITY = 0.30
const { sin, min, max, exp, floor } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
const ease = x => x * x * (3 - 2 * x)
const mix = (a, b, x) => a + (b - a) * x

export function createCardAura(background, fringe, box, card) {
  const hero = background.parentElement
  const atmo = document.createElement('canvas')
  const sky = background.getContext('2d')
  const rim = fringe.getContext('2d')
  const clouds = atmo.getContext('2d')
  if (!sky || !rim || !clouds) return null

  let w, h, cw, ch, hookX, hookY, field, outline, backdrop, isLight
  let last = 0, clock = 0, pull = 0, age = 0
  let cols = 0, rows = 0, density, nextDensity, eddies, nextEddies
  let seed = 123
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }

  // Make one seamless table of warped, layered noise. Both effects scroll
  // through this texture, so individual wisps stay coherent between frames.
  const size = 256
  const base = Float32Array.from({ length: size * size }, () => random() - 0.5)

  function noise(x, y, mask, table = base) {
    const i = floor(x), j = floor(y), u = ease(x - i), v = ease(y - j)
    const a = i & mask, b = (i + 1) & mask, c = (j & mask) * size, d = ((j + 1) & mask) * size
    return mix(mix(table[a + c], table[b + c], u), mix(table[a + d], table[b + d], u), v)
  }
  const texture = new Float32Array(size * size)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {; const dx = x + 24 * noise(x / 64, y / 64, 3), dy = y + 24 * noise(x / 64 + 1, y / 64 + 2, 3)
    let f = 0, a = 0.85
    for (let s = 32; s >= 1; s /= 2) {
      f += a * noise(dx / s, dy / s, 256 / s - 1)
      a *= 0.59
    }
    texture[y * size + x] = f
  }
  const smoke = (u, v) => noise(u, v, 255, texture)
  const motes = Array.from({ length: 56 }, () => [random(), random(), random(), random()])

  // The simulation is coarser than the visible smoke texture. Keep it in
  // normalized hero coordinates so a browser resize doesn't erase the mist.
  function read(grid, x, y) {
    const fx = clamp(x * cols - 0.5, 0, cols - 1.001), fy = clamp(y * rows - 0.5, 0, rows - 1.001)
    const i = floor(fx), j = floor(fy), k = j * cols + i
    return mix(mix(grid[k], grid[k + 1], fx - i), mix(grid[k + cols], grid[k + cols + 1], fx - i), fy - j)
  }

  function resizeMist() {
    const nx = clamp(Math.round(w / 10), 48, 200), ny = clamp(Math.round(h / 10), 48, 160)
    if (nx === cols && ny === rows) return
    const fog = new Float32Array(nx * ny), curl = new Float32Array(nx * ny)
    if (density) {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {; const x = (i + 0.5) / nx, y = (j + 0.5) / ny
        fog[j * nx + i] = read(density, x, y)
        curl[j * nx + i] = read(eddies, x, y)
      }
    }
    cols = nx
    rows = ny
    density = fog
    eddies = curl
    nextDensity = new Float32Array(nx * ny)
    nextEddies = new Float32Array(nx * ny)
  }

  function spread(dt, ax, ay, down, reduced) {
    // Light the actual rotating card outline, excluding its metal clip.
    const c = down.y, s = -down.x, halfX = cw / 2, halfY = (ch - 14) / 2
    const cx = ax - 7 * s, cy = ay + 7 * c
    if (reduced) {
      density.fill(0.78)
      eddies.fill(0.48)
      return
    }
    if (!dt) return
    age += dt
    const speed = clamp(max(w, h) / 11, 72, 230)
    const decay = exp(-dt * 0.046), fade = exp(-dt * 0.38)
    const ramp = ease(clamp(age / 0.85))
    const emit = 1 - exp(-dt * 6.5)
    for (let j = 0, k = 0; j < rows; j++) {
      const y = (j + 0.5) / rows, dy = y * h - cy
      for (let i = 0; i < cols; i++, k++) {
        const x = (i + 0.5) / cols, dx = x * w - cx
        const localX = dx * c + dy * s, localY = dy * c - dx * s
        const edgeX = localX - clamp(localX, -halfX, halfX)
        const edgeY = localY - clamp(localY, -halfY, halfY)
        const d = Math.sqrt(edgeX * edgeX + edgeY * edgeY)
        // Backtrace through a gently curling outward current. No density
        // enters from the page boundary or from a global opacity animation.
        const u = dx * 0.16 + edgeX * c - edgeY * s, v = dy * 0.16 + edgeX * s + edgeY * c
        const len = Math.sqrt(u * u + v * v + 80)
        const a = smoke(x * w * 0.091 + clock * 4, y * h * 0.117 + clock * 2)
        const b = smoke(x * w * 0.115 - clock * 3 + 58, y * h * 0.075 + clock * 4)
        const travel = speed * dt * (0.94 + 0.58 * b)
        const fromX = x - travel * (u / len + 0.83 * a) / w
        const fromY = y - travel * (v / len + 0.88 * b - 0.11) / h
        let fog = read(density, fromX, fromY) * decay
        let curl = read(eddies, fromX, fromY) * fade
        if (d < 34) {
          const source = ramp * emit * ease(clamp(1 - d / 34))
          const plume = clamp(0.52 + smoke(localX * 0.29 + clock * 10, localY * 0.36 + clock * 12) * 1.35)
          fog = mix(fog, 0.8 + 0.2 * plume, source)
          curl = mix(curl, plume, source)
        }
        nextDensity[k] = fog
        nextEddies[k] = curl
      }
    }
    const oldDensity = density, oldEddies = eddies
    density = nextDensity
    nextDensity = oldDensity
    eddies = nextEddies
    nextEddies = oldEddies
  }

  // Repaint the canvas colors without resetting the mist or the card's swing.
  function updatePalette() {
    if (!w || !h) return
    const styles = getComputedStyle(hero)
    isLight = styles.colorScheme === 'light'
    backdrop = sky.createLinearGradient(0, 0, w, h)
    backdrop.addColorStop(0, styles.getPropertyValue('--bg').trim())
    backdrop.addColorStop(1, styles.getPropertyValue('--hero-end').trim())
    last = 0
  }

  function resize() {
    w = hero.clientWidth
    h = hero.clientHeight
    cw = card.offsetWidth
    ch = card.offsetHeight
    if (!w || !h || !cw || !ch) return
    const scale = min(1, 1440 / w, 1080 / h)
    background.width = Math.round(w * scale)
    background.height = Math.round(h * scale)
    updatePalette()
    fringe.width = Math.round((cw + 260) / 2)
    fringe.height = Math.round((ch + 259) / 2)
    outline = rim.createImageData(fringe.width, fringe.height)
    atmo.width = max(100, Math.round(w * scale * 0.25))
    atmo.height = max(100, Math.round(h * scale * 0.25))
    field = clouds.createImageData(atmo.width, atmo.height)
    resizeMist()
    const scene = hero.getBoundingClientRect()
    const anchor = box.getBoundingClientRect()
    hookX = anchor.left + anchor.width / 2 - scene.left
    hookY = anchor.top - scene.top
  }

  function drawRoom(t, strength) {
    const px = field.data, cols = field.width, rows = field.height
    // Pigments follow the reference: cool upper shadows, a muted plum middle,
    // and a small amount of warm bounce light along the bottom.
    for (let j = 0, k = 0; j < rows; j++) {
      const y = j / rows
      const band = clamp((y - 0.38) * 1.55)
      const warmth = ease(band)
      for (let i = 0; i < cols; i++) {
        const x = i / cols, xx = i * 1.48, yy = j * 1.72
        const a = smoke(xx * 0.38 + t * 2.7, yy * 0.56 + t * 1.8)
        const u = x + 22 * a / w, v = y + 32 * a / h
        const volume = read(density, u, v)
        const current = read(eddies, u, v)
        const b = smoke(xx + t * 4.1 + 18 * a, yy + t * 2.2 + 31 * a)
        const cloud = clamp(0.5 + a * 0.8 + b * 0.58)
        const light = (volume * 0.83 + current * 0.52) * strength
        const fog = light * (0.44 + 0.93 * cloud)
        const rose = warmth * (0.28 + 0.72 * cloud) * light
        const violet = (0.32 + current) * cloud * light
        // Light glass needs blue shadows. Dark glass needs emitted light.
        px[k++] = isLight ? 255 - fog * 64 - violet * 22 : fog * 30 + rose * 40 + violet * 22
        px[k++] = isLight ? 255 - fog * 27 - rose * 18 : fog * 25 + rose * 12 + violet * 5
        px[k++] = isLight ? 255 - fog * 4 : fog * 55 + rose * 8 + violet * 25
        px[k++] = 255
      }
    }
    clouds.putImageData(field, 0, 0)
    sky.setTransform(background.width / w, 0, 0, background.height / h, 0, 0)
    sky.globalAlpha = 1
    sky.fillStyle = backdrop
    sky.fillRect(0, 0, w, h)
    sky.globalCompositeOperation = isLight ? 'multiply' : 'screen'
    sky.drawImage(atmo, 0, 0, w, h)
    sky.globalCompositeOperation = 'source-over'
    // Sparse dust instead of fast sparks or a release flash.
    for (const [x, y, r, s] of motes) {
      const py = ((y + 1 - (t * (2 + r * 4) / h) % 1) % 1) * h
      const px = x * w + sin(t * 0.21 + s * 61) * 10
      const alpha = (0.16 + 0.29 * r) * (0.64 + 0.36 * sin(s * 125 + t * 0.65)) * strength * read(density, px / w, py / h)
      sky.globalAlpha = clamp(alpha * min(1, py / 40, (h - py) / 40))
      sky.fillStyle = isLight ? '#17558b' : py > h * 0.7 ? '#efa082' : '#c2c3ed'
      sky.beginPath()
      sky.ellipse(px, py, 0.38 + r * 0.65, 0.56 + r * 1.12, s * 4, 0, Math.PI * 2)
      sky.fill()
    }
  }

  function drawCard(t, strength) {
    const pixels = outline.data, cols = outline.width, rows = outline.height
    // Distance from the actual card body (including its rounded corners).
    // Smoke breaks away from the silhouette in short, upward strokes.
    for (let j = 0, k = 0; j < rows; j++) {
      const y = j * 2 - 155
      const dy = max(0, 21 - y, y - ch + 7)
      const rise = clamp((15 - y) / 92)
      const tint = clamp((y / ch - 0.35) * 1.6)
      for (let i = 0; i < cols; i++, k += 4) {
        const x = i * 2 - 130
        const dx = max(0, 7 - x, x - cw + 7)
        const dist = Math.sqrt(dx * dx + dy * dy) - 7
        if (dist < -3 || dist > 126) {
          pixels[k + 3] = 0
          continue
        }
        const a = smoke(x * 0.64 + 20, y * 0.34 + t * 7.5)
        const b = smoke(x * 1.15 + 24 * a + t * 2, y * 0.52 + t * 13 + 9 * a)
        const f = clamp(0.48 + 0.72 * a + 0.5 * b)
        const d = max(0, dist)
        const fine = exp(-d / 8.5) * (0.52 + f * 0.48)
        const curl = exp(-d / (10 + f * 16 + rise * 19)) * (0.05 + f * f)
        const halo = exp(-d / 25) * 0.25
        const amount = clamp((fine * 0.43 + curl * 0.97 + halo) * strength * clamp((118 - d) / 43))
        pixels[k] = isLight ? 25 + 25 * tint : 105 + 55 * tint + 16 * a
        pixels[k + 1] = isLight ? 125 + 40 * fine : 76 + 76 * fine + 37 * curl - 6 * tint
        pixels[k + 2] = 208 + 42 * fine - 45 * tint
        pixels[k + 3] = amount * 255
      }
    }
    rim.putImageData(outline, 0, 0)
  }

  function draw(now, clip, down, dragging, hovered, reduced) {
    if (!outline || (last && (reduced || now - last < 1000 / 28))) return
    const dt = last ? clamp((now - last) / 1000, 0, 0.08) : 0
    last = now
    clock += dt
    const target = reduced ? 0 : dragging ? 0.06 : hovered ? 0.065 : 0
    pull = mix(pull, target, 1 - exp(-dt * 3))
    drawCard(clock, (0.14 + INTENSITY * 1.02 + pull) * (0.96 + 0.04 * sin(clock * 1.3)))

    // The rotation pivot is 6px below the top of the card.
    const distance = ch / 2 - 6
    const x = hookX + clip.x + down.x * distance
    const y = hookY + clip.y + down.y * distance
    spread(dt, x, y, down, reduced)
    drawRoom(clock, 0.10 + INTENSITY * 1.13 + pull * 0.6)
  }

  return { resize, updatePalette, draw }
}

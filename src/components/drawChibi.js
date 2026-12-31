// Coordinates are in a 320 x 520 portrait. Project each part around the
// vertical axis, drawing distant limbs and curls before the closer ones.
export function drawChibi(canvas, angle) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const ink = '#091124'
  const hair = '#15192b'
  const shine = '#34394f'
  const skin = '#ffcb96'
  const blue = '#96c5ee'
  const navy = '#20365a'
  const sides = [-1, 1]
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  const x = (across, depth) => across * cos + depth * sin
  const z = (across, depth) => depth * cos - across * sin

  ctx.setTransform(2, 0, 0, 2, 320, 0)
  ctx.clearRect(-160, 0, 320, 520)
  ctx.lineJoin = ctx.lineCap = 'round'

  function paint(shape, fill, stroke, width) {
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill(shape)
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = width
      ctx.stroke(shape)
    }
  }

  function path(d, fill, stroke = ink, width = 3) {
    paint(new Path2D(d), fill, stroke, width)
  }

  function oval(cx, cy, rx, ry, fill, stroke, width = 3) {
    const shape = new Path2D()
    shape.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    paint(shape, fill, stroke, width)
  }

  function leg(side) {
    ctx.save()
    ctx.translate(x(side * 24, 0), 0)
    const foot = x(side * 12, 15)
    const knee = x(side * 6, 4)
    path(`M-23 322 L23 322 L${knee+16} 427 l3 10 -3 30 h-36 l-3-29 3-7Z`, navy)
    path(`M-21 336 L-9 354 L${knee-8} 420 l20-17 -20 33 23-4 -23 12 5 19 h-16 l-2-26 3-7Z`, '#101e37', null)
    oval(foot, 480, 24 + Math.abs(sin)*7, 14, '#687b98', ink)
    path(`M${knee-21} 458 h41 Q${foot+32} 469 ${foot+24} 484 q-25 7-49 0 Q${foot-27} 470 ${knee-21} 458Z`, '#121829')
    oval(foot + 6, 476, 10, 3, '#39445b')
    ctx.restore()
  }

  function arm(side) {
    ctx.save()
    ctx.translate(x(side * 50, 0), 0)
    const hand = x(side * 6, 14)
    path(`M-14 276 L16 276 L${hand+10} 348 q5 27 -11 25 q-16-1 -12-28Z`, skin)
    path(`M${hand+3} 348 q-6 10 -1 14`, null, '#c7734b', 2)
    ctx.scale(side * cos < 0 ? -1 : 1, 1)
    path('M-19 225 Q10 218 15 247 L23 286 L-13 294Z', blue)
    path('M-12 290 L-6 251 L2 283 21 280 22 285Z', '#527fad', null)
    path('M-12 285 L20 279', null, navy, 2)
    ctx.restore()
  }

  function body() {
    const order = [...sides].sort((a, b) => z(a*24, 0) - z(b*24, 0))
    order.forEach(leg)
    arm(order[0])
    const w = Math.hypot(52*cos, 37*sin)
    ctx.save()
    ctx.scale(w/52, 1)
    const shirt = new Path2D('M-50 229 Q0 201 50 229 L46 312 52 340 Q0 358 -52 340 L-46 309Z')
    paint(shirt, blue, ink, 3)
    path('M-48 231 Q-36 246 -36 302 L-16 312 -38 309 -42 336 48 338 Q0 356 -50 339 L-44 309Z', '#628ebf', null)
    path('M-44 311 l19 9 M46 299 l-11 8', null, navy, 1.5)
    ctx.restore()

    if (cos > 0) {
      ctx.save()
      ctx.scale(w/52, 1)
      ctx.clip(shirt)
      ctx.scale(52/w, 1)
      ctx.translate(sin*34, 0)
      ctx.scale(cos, 1)
      path('M0 240 V346', null, navy, 2)
      path('M-20 211 L0 243 20 211Z', skin)
      path('M-23 214 L-29 249 -14 237 0 244Z M23 214 L29 249 14 237 0 244Z', '#d8f0ff', ink, 2)
      path('M21 260 h20 v23 l-10 5 -10-5Z M21 266h20', null, navy, 2)
      path('M-19 226 L1 296 18 227', null, ink, 6)
      path('M-19 226 L1 296 18 227', null, '#184790', 3)
      path('M1 296v9 M-10 305h22v29h-22Z', '#be7649')
      path('M-4 311h10', null, '#ffcf85', 2)
      ctx.restore()
    }
    arm(order[1])
  }

  function eye(side) {
    const yaw = angle + side*0.39
    const depth = Math.cos(yaw)
    if (depth <= 0) return
    ctx.save()
    ctx.translate(96*Math.sin(yaw), 151)
    ctx.scale(side * depth, 1)
    oval(0, 0, 20, 21, '#fffaf1')
    oval(-3, -1, 14, 20, '#241a20')
    oval(-3, 7, 10, 9, '#985433')
    oval(-3, -4, 9, 16, ink)
    oval(-8, -10, 5, 5, 'white')
    oval(3, 6, 2, 2, 'white')
    path('M-21-12 Q-8-28 23-18 L19-11 Q0-20 -21-8Z', ink)
    path('M-21-31 Q-5-40 18-33', null, '#38212a', 5)
    oval(6, 30, 14, 4, '#f69b75')
    path('M-32-21 Q-7-26 32-24 Q36-24 34-14 L31 13 Q30 23 20 24 H-20 Q-31 24 -32 14 L-35-12Z', null, '#101523', 6)
    path('M-27-18h21', null, '#657083', 2)
    ctx.restore()
  }

  function face() {
    const center = sin*13
    oval(center, 140, 91, 80, '#e69a6f', ink, 4)
    oval(center+sin*3, 142, 87, 74, skin)
    for (const side of sides) {
      if (z(side*85, 0) > -8) {
        const ear = x(side*86, 0)
        oval(ear, 166, 16, 19, skin, ink)
        oval(ear, 167, 8, 10, '#e8946a')
        path(`M${ear} 149 L${x(side*65, 71)} 136`, null, ink, 6)
      }
    }
    if (cos > 0) {
      const mid = x(0, 92)
      path(`M${mid-10*cos} 144 q${10*cos} -7 ${20*cos} 0`, null, ink, 5)
      ctx.save()
      ctx.translate(mid, 0)
      ctx.scale(cos, 1)
      path('M-13 188 Q1 196 15 185', null, '#54262a', 3)
      path('M2 166 l3 3 -5 1', null, '#c47248', 2)
      ctx.restore()
    }
    sides.forEach(eye)
  }

  // A ring of long locks leaves an opening around the face. The crown
  // and parted fringe sit above them, even when viewed from the back.
  function curls() {
    const locks = []
    for (let i = 0; i <= 12; i++) {
      const longitude = 1.18 + (Math.PI*2 - 2.36)*i/12
      const yaw = angle + longitude
      locks.push({ yaw, depth: Math.cos(yaw), i })
    }
    locks.sort((a,b) => a.depth - b.depth)
    for (const {yaw, depth, i} of locks) {
      if (depth < -0.25) continue
      ctx.save()
      ctx.translate(103*Math.sin(yaw), 52 + 6*Math.cos(i*2))
      const width = (0.68 + 0.36*depth) * Math.min(1, (depth+0.25)*4)
      ctx.scale((i < 6 ? 1 : -1) * width, 1)
      path('M-17 4 C14 7 29 39 21 67 C15 95 51 102 36 133 Q31 145 43 141 Q39 159 17 156 Q14 181 -17 179 Q-7 168 -19 152 C-49 122 -26 100 -32 76Z', hair, ink, 4)
      path('M2 36 C32 70 1 73 27 111 Q37 133 19 139 C33 110 -4 109 2 83Z', shine, null)
      path('M-16 119 Q-21 135 3 149 L-4 139 Q11 151 -2 168 Q28 150 7 139Z', '#0b1020', null)
      ctx.restore()
    }
    oval(-2, 65, 96, 47, hair)
    for (let i = -2; i <= 2; i++) {
      ctx.save()
      ctx.translate(32*i, 30+5*i*i)
      ctx.rotate(-0.32*i)
      path('M-12 40 Q-6 2 6 1 L1 11 Q15-2 17 6 Q6 7 -12 40Z', shine, null)
      ctx.restore()
    }
    for (const side of sides) {
      ctx.save()
      ctx.translate(74*sin, 0)
      if (cos > -0.1) {
        ctx.scale(side*(0.4 + 0.6*Math.abs(cos))*Math.min(1, (cos+0.1)*4), 1)
        path('M-1 44 C-3 10 63 4 83 48 C95 72 91 94 123 100 Q114 116 97 113 C100 132 85 148 61 142 Q80 138 74 116 C67 90 37 109 20 78 Q17 92 27 97 Q-5 92 -1 44Z', hair, ink, 4)
        path('M6 53 C16 19 61 15 76 53 Q48 27 32 50 L45 41 Q32 57 56 78 Q18 60 22 46Z', shine, null)
        path('M68 67 Q86 109 108 105 Q86 116 76 98 L89 123 Q84 98 54 88Z', shine, null)
        path('M15 39 Q28 25 46 29', null, '#646581', 2)
      }
      ctx.restore()
    }
  }

  body()
  oval(0, 120, 119, 104, hair, ink, 4)
  if (cos > -0.25) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, (cos+0.25)*5)
    face()
    ctx.restore()
  }
  curls()
}

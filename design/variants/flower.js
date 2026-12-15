// A thin branch with four lilies, one per direction. Petals are real curved surfaces with
// light, so opening is a true 3D motion. Far from the cursor a flower hangs closed and
// falls apart into letters, near the cursor it lifts, opens and becomes whole.

export const FLOWERS = [
  { cat: 'web', tag: 'web', base: [196, 190], mid: [160, 130], head: [78, 150], face: [-0.5, -0.35] },
  { cat: '3d', tag: '3d', base: [196, 190], mid: [186, 135], head: [214, 84], face: [0.12, -0.55] },
  { cat: 'game', tag: 'games', base: [252, 312], mid: [190, 262], head: [92, 306], face: [-0.55, -0.1] },
  { cat: 'other', tag: 'ml', base: [276, 372], mid: [335, 320], head: [354, 216], face: [0.4, -0.45] },
]
const W = 430, H = 440, CW = 6, CH = 9, R = 76
const STEM = [286, 452, 278, 350, 252, 300, 196, 190]
// closed buds along the stems: position, direction, size, stalk origin
const BUDS = [
  [146, 108, -2.2, 17, 168, 140], [246, 142, -0.9, 15, 206, 168], [196, 236, -2.7, 14, 224, 244], [262, 238, -0.8, 18, 234, 262],
  [172, 290, 2.5, 13, 200, 278], [312, 262, -1.9, 15, 338, 296], [388, 282, -0.6, 14, 346, 302], [300, 318, -1.2, 12, 306, 346],
]
const LETTERS = 'NXOPKMIEYLHBSZARDTUwuqbcyj'
const LIGHT = [-0.42, -0.66, 0.62]

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x) }
const mix = (a, b, k) => a + (b - a) * k
const hash = (x, y, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) }
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j)
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k))
const rgb = (c) => `rgb(${c.map(Math.round).join(',')})`
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
const bez = (p, t) => {
  const s = 1 - t, a = s * s * s, b = 3 * s * s * t, c = 3 * s * t * t, d = t * t * t
  return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]]
}

const NU = 10, NV = 4
// quads of one lily: screen polygon, depth, light 0..1, position along the petal
function lily(x, y, axis, size, b, seed, time) {
  const A = norm(axis), U = norm(cross(Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], A)), V = cross(A, U), quads = []
  for (let p = 0; p < 6; p++) {
    const inner = p % 2, phi = (p * Math.PI) / 3 + seed * 1.3, rnd = hash(p, seed)
    const D = U.map((u, i) => u * Math.cos(phi) + V[i] * Math.sin(phi)), T = U.map((u, i) => -u * Math.sin(phi) + V[i] * Math.cos(phi))
    const len = size * mix(0.82 + 0.1 * rnd, 1.08 + 0.1 * rnd, b), wid = size * mix(0.15, inner ? 0.36 : 0.27, b)
    let r = size * 0.04, h = 0
    const grid = []
    for (let i = 0; i <= NU; i++) {
      const u = i / NU
      // angle from the axis: a closed bud bulges and converges, an open petal bends back
      const th = mix(0.42 - 0.86 * u, 0.3 + (1.35 + 0.35 * rnd) * u * u + 0.45 * u, b) + (1 - b) * 0.16 * Math.sin(u * 7 + rnd * 9)
      r += (Math.sin(th) * len) / NU; h += (Math.cos(th) * len) / NU
      const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * Math.pow(u, 0.8))), 0.75), row = []
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1, ruffle = Math.sin(u * 11 + rnd * 20 + v * 2 + time * 0.6) * v * v * size * 0.045 * u
        const cup = -v * v * w * mix(0.5, 0.2, b), rr = Math.max(r, size * 0.02) + cup
        row.push([0, 1, 2].map((k) => D[k] * rr + T[k] * w * v + A[k] * (h + ruffle + v * v * w * 0.25 * b)))
      }
      grid.push(row)
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = grid[i][j], c = grid[i][j + 1], d = grid[i + 1][j + 1], e = grid[i + 1][j]
      const n = norm(cross([0, 1, 2].map((k) => d[k] - a[k]), [0, 1, 2].map((k) => c[k] - e[k])))
      const u = (i + 0.5) / NU, v = Math.abs(((j + 0.5) / NV) * 2 - 1)
      let L = 0.2 + 0.85 * Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])
      L *= (0.55 + 0.45 * smooth(u * 2.2)) * (v > 0.8 ? 0.72 : 1) * (v < 0.2 ? 0.86 : 1)
      quads.push({ q: [a, c, d, e], z: (a[2] + d[2]) / 2 + inner * size * 0.02, L, u })
    }
  }
  quads.sort((m, n) => m.z - n.z)
  return { quads, x, y, A, U, V, size, b }
}

function drawLily(c, f, col) {
  const { b } = f, dark = mix3(col.witherDark, col.throat, b), light = mix3(col.wither, col.fg, b)
  const ramp = Array.from({ length: 80 }, (_, i) => { // 5 tints from throat to tip, 16 light steps
    const tint = Math.floor(i / 16) / 4, l = (i % 16) / 15
    return rgb(mix3(dark, mix3(mix3(dark, col.acc, b * 0.9), light, mix(1, tint, b)), l))
  })
  c.lineWidth = 0.9
  for (const { q, L, u } of f.quads) {
    c.fillStyle = c.strokeStyle = ramp[Math.min(4, Math.floor(smooth(u * 2.4) * 4.99)) * 16 + Math.round(clamp01(L) * 15)]
    c.beginPath(); q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](f.x + p[0], f.y + p[1])); c.closePath(); c.fill(); c.stroke()
  }
  if (b > 0.3) for (let i = 0; i < 6; i++) { // stamens
    const a = i * 1.047 + 0.5, s = f.size * 0.2 * b, l = f.size * 0.62 * b, d = [0, 1].map((k) => f.U[k] * Math.cos(a) + f.V[k] * Math.sin(a))
    const x = f.x + f.A[0] * l + d[0] * s, y = f.y + f.A[1] * l + d[1] * s
    c.strokeStyle = rgb(col.fg); c.lineWidth = 1.6; c.beginPath(); c.moveTo(f.x, f.y); c.quadraticCurveTo(f.x + f.A[0] * l * 0.7, f.y + f.A[1] * l * 0.7, x, y); c.stroke()
    c.fillStyle = rgb(col.acc); c.beginPath(); c.ellipse(x, y, 4.4 * b, 2.1 * b, a, 0, 7); c.fill()
  }
}

function drawStem(c, p, w0, w1, col) {
  const N = 22, L = [], Q = [], M = []
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y] = bez(p, t), [x2, y2] = bez(p, t + 0.01), l = Math.hypot(x2 - x, y2 - y) || 1
    const w = mix(w0, w1, Math.pow(t, 0.8)) * 0.5 * (1 + 0.14 * Math.sin(t * 17 + p[0])), nx = -(y2 - y) / l, ny = (x2 - x) / l
    L.push([x + nx * w, y + ny * w]); Q.unshift([x - nx * w, y - ny * w]); M.push([x - Math.abs(nx) * w * 0.35, y])
  }
  c.fillStyle = rgb(col.stemDark); c.beginPath(); [...L, ...Q].forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...v)); c.closePath(); c.fill()
  c.strokeStyle = rgb(col.stem); c.lineWidth = (w0 + w1) * 0.24; c.beginPath(); M.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...v)); c.stroke()
}

export function createFlower(canvas, buttons, garden = false) {
  const cpu = { willReadFrequently: true } // the mask is read back every draw, a GPU canvas would stall
  const ctx = canvas.getContext('2d', cpu)
  const mask = document.createElement('canvas'), mctx = mask.getContext('2d', cpu)
  const bloom = FLOWERS.map(() => 0)
  const still = document.createElement('canvas'), sctx = still.getContext('2d', cpu) // trunk and buds, drawn once
  const halo = document.createElement('canvas'), hctx = halo.getContext('2d', cpu)
  let w = 0, h = 0, k = 1, ox = 0, oy = 0, last = -1, dpr = 1, stillKey = ''

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1)
    w = canvas.clientWidth; h = canvas.clientHeight
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    mask.width = Math.ceil(w / CW) * 3; mask.height = Math.ceil(h / CH) * 3
    k = Math.min(w / W, h / H); ox = (w - W * k) / 2; oy = h - H * k
    FLOWERS.forEach((f, i) => Object.assign(buttons[i]?.style ?? {}, {
      left: `${canvas.offsetLeft + ox + f.head[0] * k}px`, top: `${canvas.offsetTop + oy + f.head[1] * k}px`, width: `${R * 2 * k}px`, height: `${R * 2 * k}px`,
    }))
    still.width = halo.width = canvas.width; still.height = halo.height = canvas.height
    last = -1; stillKey = ''
  }

  // geometry of the whole branch for this moment
  function pose(time, sway) {
    return FLOWERS.map((f, i) => {
      const b = smooth(bloom[i]), [bx, by] = f.base, [mx, my] = f.mid, [hx, hy] = f.head, side = Math.sign(hx - bx)
      const s = sway * (0.6 + 0.4 * Math.sin(i * 2.1)), ex = hx - side * 12 * (1 - b) + s, ey = hy + 18 * (1 - b)
      const ax = mix(hx - side * 8, hx - f.face[0] * 34, b) + s * 0.6, ay = mix(hy - 34, hy - f.face[1] * 34, b)
      const axis = [mix(side * 0.22, f.face[0], b), mix(1, f.face[1], b), mix(0.18, 0.8, b)]
      return { neck: [bx, by, mx, my, ax, ay, ex, ey], lily: lily(ex, ey, axis, mix(68, R + 6, b), b, i + 1, time) }
    })
  }
  const buds = BUDS.map(([x, y, a, s], i) => lily(x, y, [Math.cos(a), Math.sin(a), 0.25], s * 1.5, 0.04, i + 7, 0))

  function drawStill(c, col) {
    c.lineCap = c.lineJoin = 'round'
    BUDS.forEach(([x, y, , , sx, sy], i) => { drawStem(c, [sx, sy, mix(sx, x, 0.3), sy, mix(sx, x, 0.8), mix(sy, y, 0.6), x, y], 5, 3, col); drawLily(c, buds[i], col) })
    drawStem(c, STEM, 14, 7, col)
  }
  function drawMoving(c, col, parts) {
    c.lineCap = c.lineJoin = 'round'
    for (const p of parts) drawStem(c, p.neck, 7.5, 4, col)
    for (const p of parts) {
      const red = smooth((p.lily.b - .88) / .12)
      drawLily(c, p.lily, { ...col, fg: mix3(col.fg, [255, 64, 87], red) })
    }
  }

  // pointer in viewport pixels or null; fall 0..1 crumbles the branch with the scroll
  function draw({ time, dt, pointer, fall, colors, reduced }) {
    const box = canvas.getBoundingClientRect(), touch = !matchMedia('(hover: hover)').matches
    let moving = fall > 0
    FLOWERS.forEach((f, i) => {
      let to = 0
      if (pointer) to = 1 - smooth((Math.hypot(pointer.x - box.left - ox - f.head[0] * k, pointer.y - box.top - oy - f.head[1] * k) - 45 * k) / (170 * k))
      else if (touch) to = reduced ? 1 : smooth(1.6 - Math.abs(((time * 0.35 + 4 - i) % 4) - 1.6)) // one after another on phones
      to = Math.max(to, i === 1 ? 0.78 : 0.39)
      if (garden || buttons[i]?.matches(':focus-visible, :hover')) to = 1
      bloom[i] = reduced ? to : bloom[i] + (to - bloom[i]) * (1 - Math.exp(-dt * (to > bloom[i] ? 4 : 1.6))) // withers slower than it opens
      if (Math.abs(to - bloom[i]) > 0.02) moving = true
      buttons[i]?.classList.toggle('on', bloom[i] > 0.5)
    })
    if (!reduced && time - last < (moving ? 0.03 : 0.12) && last >= 0 && time >= last) return
    last = time
    const bg = hex(colors.bg), fg = hex(colors.fg), dim = hex(colors.dim), acc = hex(colors.acc)
    const col = { fg, acc, stem: mix3(dim, fg, 0.55), stemDark: mix3(dim, bg, 0.35), wither: mix3(dim, fg, 0.3), witherDark: mix3(dim, bg, 0.7), throat: mix3(acc, bg, 0.72) }
    const parts = pose(reduced ? 0 : time, reduced ? 0 : 4 * Math.sin(time * 0.7))
    ctx.clearRect(0, 0, w, h)
    if (stillKey !== colors.fg + colors.bg) {
      stillKey = colors.fg + colors.bg
      for (const c of [sctx, hctx]) {
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, still.width, still.height)
        c.setTransform(dpr * k, 0, 0, dpr * k, ox * dpr, oy * dpr)
      }
      drawStill(sctx, col); drawHalo(hctx, colors.bg)
    }
    ctx.drawImage(still, 0, 0, w, h)
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k); drawMoving(ctx, col, parts); ctx.restore()

    mctx.clearRect(0, 0, mask.width, mask.height)
    mctx.drawImage(canvas, 0, 0, (w * 3) / CW, (h * 3) / CH)
    const px = mctx.getImageData(0, 0, mask.width, mask.height).data, cols = mask.width / 3
    ctx.font = '700 9px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    for (let y = 0; y < mask.height / 3; y++) for (let x = 0; x < cols; x++) {
      let a = 0, r = 0, g = 0, b = 0
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const o = ((y * 3 + j) * mask.width + x * 3 + i) * 4, v = px[o + 3]
        a += v; r += px[o] * v; g += px[o + 1] * v; b += px[o + 2] * v
      }
      const cov = a / 2295, X = x * CW, Y = y * CH
      if (cov < 0.06) continue
      const h0 = hash(x, y)
      if (h0 < fall) { ctx.clearRect(X, Y, CW, CH); continue }
      // letters come in patches; an open flower keeps almost none
      let whole = 0.45
      parts.forEach((p, i) => { const d = Math.hypot((X - ox) / k - p.lily.x, (Y - oy) / k - p.lily.y); if (d < 92) whole = Math.max(whole, bloom[i] * smooth((108 - d) / 30)) })
      const patch = smooth((noise(x * 0.22, y * 0.2 + 5) - 0.18) * 1.7), glitch = patch * (1 - 0.86 * whole) + (cov < 0.5 ? 0.12 : 0)
      const q = hash(x, y, 1 + (reduced ? 0 : Math.floor(time * 0.25 + h0 * 9)))
      if (q > glitch * 0.32) continue
      const own = mix3([r / a, g / a, b / a], fg, 0.3)
      if (h0 > 0.93) { ctx.fillStyle = rgb(mix3(dim, bg, 0.45)); ctx.fillRect(X, Y, CW, CH); continue }
      const dark = cov > 0.8 && h0 > 0.55 // dark letter on a solid block, otherwise a letter knocked out of the shape
      if (dark) { ctx.fillStyle = rgb(own); ctx.fillRect(X, Y + 1, CW, CH - 1) } else ctx.clearRect(X, Y, CW, CH)
      ctx.fillStyle = dark ? colors.bg : rgb(own)
      ctx.fillText(LETTERS[(q * 997 | 0) % LETTERS.length], X + CW / 2, Y + CH / 2 + 1)
    }

    ctx.globalCompositeOperation = 'destination-over'; ctx.globalAlpha = 1 - fall
    ctx.drawImage(halo, 0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
  }

  // soft dark pocket behind the branch, so the whirl does not eat it
  function drawHalo(c, bg) {
    c.globalAlpha = 0.42; c.strokeStyle = c.fillStyle = bg; c.lineCap = 'round'
    for (const s of [0.4, 0.6, 0.8, 1, 1.2]) {
      c.lineWidth = 74 * s; c.beginPath()
      for (const p of [STEM, ...FLOWERS.map((f) => [...f.base, ...f.mid, ...f.mid, ...f.head])]) { c.moveTo(p[0], p[1]); c.bezierCurveTo(...p.slice(2)) }
      c.stroke()
      c.beginPath(); for (const { head: [x, y] } of FLOWERS) { c.moveTo(x, y + 14); c.arc(x, y + 14, 92 * s, 0, 7) }
      c.fill()
    }
    c.globalAlpha = 1
  }
  resize()
  return { draw, resize }
}

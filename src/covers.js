// Project covers: each motif is drawn as plain shapes on a tiny canvas (one pixel per symbol)
// and then printed with characters. Tone 0..1 picks the symbol, colour is bone or red.
// Motif space: origin in the centre, height is 100 units, `w` is the width in the same units.

const BONE = '#f5e4dc', RED = '#ff4057'
const RAMP = ' .:-=+*#%@'
const TAU = Math.PI * 2

// paints over whatever is below, so tones do not add up
function pen(ctx) {
  const put = (color, tone, trace, stroke) => {
    for (const op of ['destination-out', 'source-over']) {
      ctx.globalCompositeOperation = op
      ctx.globalAlpha = op === 'source-over' ? tone : 1
      ctx.fillStyle = ctx.strokeStyle = color
      ctx.beginPath()
      trace()
      if (stroke) { ctx.lineWidth = stroke; ctx.stroke() } else ctx.fill()
    }
  }
  const poly = (pts) => () => { pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath() }
  return {
    shape: (c, tone, pts) => put(c, tone, poly(pts)),
    outline: (c, tone, pts, width) => put(c, tone, poly(pts), width),
    line: (c, tone, pts, width) => put(c, tone, () => pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))), width),
    rect: (c, tone, x, y, w, h) => put(c, tone, () => ctx.rect(x, y, w, h)),
    disc: (c, tone, x, y, r, ry = r) => put(c, tone, () => ctx.ellipse(x, y, r, ry, 0, 0, TAU)),
    arc: (c, tone, x, y, r, a, b, width) => put(c, tone, () => ctx.arc(x, y, r, a, b), width),
    text: (c, tone, s, x, y, size) => {
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = tone
      ctx.fillStyle = c
      ctx.font = `800 ${size}px 'JetBrains Mono', monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(s, x, y)
    },
  }
}

const polar = (r, a, x = 0, y = 0) => [x + r * Math.cos(a), y + r * Math.sin(a)]

const motifs = {
  // a robot ball over an endless road
  highway(p, t, w) {
    for (let i = 0; i < 7; i++) p.rect(RED, 0.25 + i * 0.05, -w / 2, 4 + i * i * 1.3, w, 1.6 + i * 0.5)
    p.shape(BONE, 0.3, [[-3, 2], [3, 2], [46, 52], [-46, 52]])
    for (let i = 0; i < 5; i++) {
      const a = ((i + t * 1.5) % 5) / 5, z = a * a, z2 = Math.min(1, z + 0.02 + a * 0.13)
      p.shape(BONE, 1, [[-0.5 - z * 4, 2 + z * 50], [0.5 + z * 4, 2 + z * 50], [0.5 + z2 * 4, 2 + z2 * 50], [-0.5 - z2 * 4, 2 + z2 * 50]])
    }
    const y = -19 + Math.sin(t * 2) * 1.5
    p.disc(BONE, 0.9, 0, y, 23)
    p.disc(RED, 0.95, 5, y - 1, 12)
    p.disc(BONE, 0, 5, y - 1, 5)
    p.line(BONE, 0.8, [[-9, y - 21], [-15, y - 31]], 2.5)
  },
  lighthouse(p, t, w) {
    const a = Math.sin(t * 0.9) * 0.35
    for (const s of [1, -1]) p.shape(s > 0 ? BONE : RED, s > 0 ? 0.42 : 0.3, [[0, -29], polar(w, (s > 0 ? 0 : Math.PI) + a - 0.17, 0, -29), polar(w, (s > 0 ? 0 : Math.PI) + a + 0.17, 0, -29)])
    for (let i = 0; i < 4; i++) {
      const row = []
      for (let x = -w / 2; x <= w / 2; x += 3) row.push([x, 31 + i * 6 + Math.sin(x * 0.16 + i * 2 + t * 2) * 2])
      p.line(RED, 0.6, row, 2)
    }
    p.shape(RED, 0.45, [[-34, 36], [-20, 22], [16, 20], [32, 36]])
    p.shape(BONE, 0.95, [[-7, -22], [7, -22], [11, 24], [-11, 24]])
    p.shape(RED, 0.95, [[-8.2, -8], [8.2, -8], [9.2, 4], [-9.2, 4]])
    p.rect(BONE, 1, -11, -24, 22, 3.5)
    p.rect(BONE, 0.5, -6, -34, 12, 10)
    p.shape(RED, 1, [[-9, -34], [9, -34], [0, -43]])
  },
  // isometric room: bed, lit window, cone table
  apartment(p, t) {
    const iso = (x, y, z) => [(x - y) * 0.95, (x + y) * 0.5 - z - 10]
    const face = (c, k, ...v) => p.shape(c, k, v.map((q) => iso(...q)))
    const box = (c, x, y, sx, sy, sz) => {
      face(c, 1, [x, y, sz], [x + sx, y, sz], [x + sx, y + sy, sz], [x, y + sy, sz])
      face(c, 0.55, [x, y + sy, 0], [x + sx, y + sy, 0], [x + sx, y + sy, sz], [x, y + sy, sz])
      face(c, 0.35, [x + sx, y, 0], [x + sx, y + sy, 0], [x + sx, y + sy, sz], [x + sx, y, sz])
    }
    const S = 54, Z = 34
    face(RED, 0.22, [0, 0, 0], [S, 0, 0], [S, S, 0], [0, S, 0])
    face(RED, 0.5, [0, 0, 0], [S, 0, 0], [S, 0, Z], [0, 0, Z])
    face(RED, 0.75, [0, 0, 0], [0, S, 0], [0, S, Z], [0, 0, Z])
    p.line(BONE, 1, [[0, S, 0], [0, S, Z], [0, 0, Z], [S, 0, Z], [S, 0, 0], [S, S, 0], [0, S, 0]].map((q) => iso(...q)), 2)
    face(BONE, 0.6 + 0.4 * Math.sin(t * 2) ** 2, [18, 0, 12], [42, 0, 12], [42, 0, 28], [18, 0, 28])
    p.line(RED, 0.9, [iso(30, 0, 12), iso(30, 0, 28)], 2)
    box(BONE, 5, 10, 20, 30, 8)
    const [x, y] = iso(41, 36, 0) // table on a traffic cone
    p.shape(RED, 0.95, [[x - 3, y - 15], [x + 3, y - 15], [x + 9, y + 2], [x - 9, y + 2]])
    p.shape(BONE, 1, [[x - 4.6, y - 10], [x + 4.6, y - 10], [x + 6.4, y - 5], [x - 6.4, y - 5]])
    p.disc(BONE, 0.5, x, y - 14, 15, 5)
    p.disc(BONE, 1, x, y - 17, 15, 5)
  },
  chess(p, t, w) {
    for (let r = 0; r < 4; r++) for (let i = -8; i < 8; i++) {
      if ((i + r) & 1) continue
      const y0 = 22 + r * r * 2 + r * 4, y1 = 22 + (r + 1) ** 2 * 2 + (r + 1) * 4, k = (y) => (y + 14) * 0.36
      p.shape(RED, 0.5, [[i * k(y0), y0], [(i + 1) * k(y0), y0], [(i + 1) * k(y1), y1], [i * k(y1), y1]])
    }
    const pawn = (x, y, s, c) => {
      p.shape(c, 0.75, [[-4, -14], [4, -14], [9, 12], [-9, 12]].map(([a, b]) => [x + a * s, y + b * s]))
      p.disc(c, 0.95, x, y - 21 * s, 9 * s)
      p.rect(c, 1, x - 8 * s, y - 14 * s, 16 * s, 3.4 * s)
      p.rect(c, 1, x - 13 * s, y + 12 * s, 26 * s, 6 * s)
    }
    const hop = Math.abs(Math.sin(t * 2.4)) * 7
    pawn(-Math.min(42, w * 0.3), 8, 0.85, RED)
    pawn(Math.min(42, w * 0.3), 8, 0.85, RED)
    pawn(0, 12 - hop, 1.45, BONE)
  },
  // how full the bus is, seen through the windows
  bospa(p, t, w) {
    const R = w / 2, y = Math.sin(t * 8) * 0.5
    p.rect(BONE, 0.9, -R, -38 + y, w, 78)
    p.rect(RED, 0.95, -R, 24 + y, w, 8)
    p.rect(RED, 0.4, -R, 36 + y, w, 4)
    p.rect(RED, 0.6, -R, -46, w, 2)
    const W = w / 3
    const people = [[[0, 1]], [[-0.27, 0.95], [0.05, 1.05], [0.3, 0.9]], [[-0.36, 1.2], [-0.12, 1.3], [0.13, 1.22], [0.37, 1.28], [-0.25, 0.9], [0.01, 0.95], [0.26, 0.88], [-0.38, 0.55], [-0.12, 0.6], [0.14, 0.55], [0.4, 0.6]]]
    people.forEach((list, i) => {
      const cx = -R + W * (i + 0.5), hw = W * 0.42
      p.rect(RED, 0.16, cx - hw, -30 + y, hw * 2, 48)
      p.line(BONE, 0.5, [[cx - hw, -23 + y], [cx + hw, -23 + y]], 1.6)
      const order = [...list].sort((a, b) => b[1] - a[1]) // the back row first
      for (const [k, h] of order) {
        const x = Math.max(cx - hw + 7.5, Math.min(cx + hw - 7.5, cx + k * W * 0.78)), sway = Math.sin(t * 2 + k * 9 + i) * 1.1, top = 14 - h * 26 + y, c = i === 2 ? RED : BONE, tone = 0.9 - Math.max(0, h - 0.55) * (i === 2 ? 0.75 : 0.5)
        const left = Math.max(cx - hw, x - 10 + sway), right = Math.min(cx + hw, x + 10 + sway)
        p.shape(RED, 0, [[left - 0.5, 18 + y], [Math.max(left, x - 8), top + 8], [Math.min(right, x + 8), top + 8], [right + 0.5, 18 + y]])
        p.shape(c, tone, [[left, 18 + y], [Math.max(left, x - 6 + sway), top + 10], [Math.min(right, x + 6 + sway), top + 10], [right, 18 + y]])
        p.disc(RED, 0, x + sway, top, 7.6)
        p.disc(c, Math.min(1, tone + 0.15), x + sway, top, 6)
      }
      for (let j = 0; j < 3; j++) p.rect(j <= i ? RED : BONE, j <= i ? 1 : 0.4, cx - 11 + j * 8, 43, 6, 5)
    })
  },
  // live loss curve: the points lost on the way arrive again and close the gap
  tracker(p, t, w) {
    const L = -Math.min(w / 2 - 8, 60), R = -L, floor = 34
    const at = (k) => [L + 6 + k * (R - L - 14), -34 + 58 * (1 - Math.exp(-3.4 * k)) + Math.sin(k * 31) * 4 * (1 - k) + Math.sin(k * 13) * 2]
    const span = (a, b) => Array.from({ length: 25 }, (_, i) => at(a + ((b - a) * i) / 24))
    const back = Math.min(1, ((t * 0.4) % 1.5)) // share of the gap already resent
    for (let i = 0; i < 4; i++) p.line(RED, 0.3, [[L, -36 + i * 17.5], [R, -36 + i * 17.5]], 1.4)
    const gap = [0.42, 0.62]
    for (const [a, b] of [[0, gap[0]], [gap[1], 1]]) {
      const top = span(a, b)
      p.shape(RED, 0.6, [...top, [top[24][0], floor], [top[0][0], floor]])
      p.line(BONE, 1, top, 5.5)
    }
    for (let i = 0; i < 4; i++) {
      const [x, y] = at(gap[0] + 0.04 + i * 0.04), k = Math.max(0, Math.min(1, back * 4 - i))
      p.rect(RED, 0.35, x - 1.6, y + 3, 3.2, floor - y - 3)
      p.disc(k < 1 ? RED : BONE, 1, x, y - (1 - k) * 22, 2.8)
    }
    p.line(BONE, 0.9, [[L, -44], [L, floor + 1], [R, floor + 1]], 3)
    const [x, y] = at(1)
    p.disc(RED, 0, x, y, 9)
    p.arc(RED, 0.9, x, y, 6.5 + Math.sin(t * 5) * 1.2, 0, TAU, 1.8)
    p.disc(BONE, 1, x, y, 4)
  },
  galym(p, t) {
    const y = Math.sin(t * 2) * 2 - 8
    p.shape(BONE, 0.45, [[-24, y + 4], [24, y + 4], [24, y + 26], [0, y + 35], [-24, y + 26]])
    p.shape(BONE, 0.95, [[0, y - 24], [54, y], [0, y + 24], [-54, y]])
    p.disc(RED, 1, 0, y, 4, 2.6)
    p.line(RED, 1, [[0, y], [41, y + 8], [41 + Math.sin(t * 4) * 3, y + 32]], 2.6)
    p.disc(RED, 1, 41 + Math.sin(t * 4) * 3, y + 36, 4.5, 6)
  },
  // one megalodon tooth in the rock
  megadig(p, t, w) {
    for (let i = 0; i < 12; i++) {
      const row = []
      for (let x = -w / 2; x <= w / 2; x += 4) row.push([x, -46 + i * 9 + Math.sin(x * 0.05 + i * 1.3) * 5 + Math.sin(x * 0.17 + i) * 1.6])
      p.line(RED, 0.22 + (i % 3) * 0.13, row, 2 + (i % 2) * 1.6)
    }
    p.disc(RED, 0, 0, 2, 52, 51)
    const left = [], right = [], ridge = [], facet = []
    for (let i = 0; i <= 28; i++) {
      const k = i / 28, y = -12 + k * 61, hw = 41 * (1 - k) ** 0.9 + (i % 2 ? 1.3 : 0)
      left.push([-hw, y])
      right.push([hw, y])
      ridge.push([hw * 0.16, y])
      facet.push([hw * 0.62, y])
    }
    p.shape(BONE, 1, [...left, ...[...ridge].reverse()])
    p.shape(BONE, 0.72, [...ridge, ...[...facet].reverse()])
    p.shape(BONE, 0.42, [...facet, ...[...right].reverse()])
    const glint = ((t * 0.35) % 1.6) - 0.3 // light slides over the enamel
    if (glint > 0 && glint < 0.8) {
      const y = -12 + glint * 61, hw = 41 * (1 - glint) ** 0.9
      p.shape(RED, 0.5, [[-hw * 0.9, y], [hw * 0.1, y + 5], [hw * 0.1, y + 8], [-hw * 0.85, y + 3]])
    }
    // root with two lobes
    const root = [[-41, -9], [-50, -20], [-53, -34], [-46, -42], [-36, -39], [-20, -30], [0, -27], [20, -30], [36, -39], [46, -42], [53, -34], [50, -20], [41, -9], [20, -9], [0, -3], [-20, -9]]
    p.shape(RED, 0.8, root)
    p.shape(RED, 0.45, [[10, -28], [20, -30], [36, -39], [46, -42], [53, -34], [50, -20], [41, -9], [20, -9], [8, -5]])
    for (const x of [-30, -14, 14, 30]) p.line(RED, 0.3, [[x, -30 - Math.abs(x) * 0.12], [x * 0.94, -12]], 1.4)
    p.line(RED, 0, [[-42, -8], [-20, -7.5], [0, -1.5], [20, -7.5], [42, -8]], 2.6)
  },
  // d20 on a hex field
  babylon(p, t, w) {
    for (let r = -3; r <= 3; r++) for (let q = -7; q <= 7; q++) {
      const x = q * 22 + (r & 1) * 11, y = r * 19
      if (Math.abs(x) < w / 2 + 12) p.outline(RED, 0.34, Array.from({ length: 6 }, (_, i) => polar(12, i * TAU / 6 + Math.PI / 6, x, y)), 1.5)
    }
    const turn = Math.sin(t * 1.4) * 0.35 - Math.PI / 2
    const hex = Array.from({ length: 6 }, (_, i) => polar(40, turn + i * TAU / 6, 0, -3))
    const tri = [0, 1, 2].map((i) => polar(23, turn + i * TAU / 3, 0, -3))
    p.shape(BONE, 0.35, hex)
    for (let i = 0; i < 3; i++) {
      p.shape(BONE, 0.62, [tri[i], hex[(i * 2 + 1) % 6], tri[(i + 1) % 3]])
      p.shape(RED, 0.6, [tri[i], hex[i * 2], hex[(i * 2 + 1) % 6]])
    }
    p.shape(BONE, 1, tri)
    p.outline(BONE, 1, hex, 2)
    p.text(RED, 1, '20', 0, -3, 17)
  },
  // the Sun and the Moon, two clown brothers
  directorscut(p, t, w) {
    const x = Math.min(34, w * 0.25)
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + t * 0.5
      p.shape(RED, 0.9, [polar(20, a - 0.16, -x, -4), polar(20, a + 0.16, -x, -4), polar(34, a, -x, -4)])
    }
    p.disc(RED, 0.7, -x, -4, 21)
    p.disc(BONE, 0.92, x, -4, 29)
    p.disc(BONE, 0, x + 15, -10, 24)
    const shut = Math.sin(t * 2.5) > 0.9
    for (const [ex, ey] of [[-x - 8, -8], [-x + 8, -8], [x - 16, -8]]) p.disc(ex > 0 ? RED : BONE, 1, ex, ey, 3.6, shut ? 1 : 5)
    p.arc(BONE, 1, -x, -1, 11, 0.3, Math.PI - 0.3, 2.8)
    p.arc(RED, 1, x - 14, 3, 7, 0.4, Math.PI - 0.6, 2.6)
    p.disc(BONE, 1, -x, -2, 3.4)
  },
  // ribose: four carbons and an oxygen in a ring
  prebiotic(p, t) {
    const a = t * 0.7, tilt = 0.5
    const at = (x, y, z) => { // turn around the vertical axis, then tilt towards the viewer
      const X = x * Math.cos(a) + z * Math.sin(a), Z = z * Math.cos(a) - x * Math.sin(a)
      return [X * 0.9, (y * Math.cos(tilt) + Z * Math.sin(tilt)) * 0.9 + 6, Z * Math.cos(tilt) - y * Math.sin(tilt)]
    }
    const ring = Array.from({ length: 5 }, (_, i) => [23 * Math.cos(i * TAU / 5), i % 2 ? 3 : -3, 23 * Math.sin(i * TAU / 5)])
    const atoms = ring.map((q, i) => [q, i ? BONE : RED, i ? 7.5 : 8.5])
    const bonds = ring.map((_, i) => [i, (i + 1) % 5])
    const grow = (from, q, c, r) => { bonds.push([from, atoms.length]); return atoms.push([q, c, r]) - 1 }
    const side = (i, up) => [ring[i][0] * 1.55, ring[i][1] + up, ring[i][2] * 1.55]
    grow(1, side(1, 20), RED, 7)
    grow(2, side(2, 20), RED, 7)
    grow(3, side(3, 20), RED, 7)
    const c5 = grow(4, side(4, -19), BONE, 7)
    grow(c5, [ring[4][0] * 2.2, -25, ring[4][2] * 2.2], RED, 7)
    const pts = atoms.map(([q]) => at(...q))
    const parts = [
      ...bonds.map(([i, j]) => [(pts[i][2] + pts[j][2]) / 2 - 2, () => p.line(BONE, 0.45, [pts[i], pts[j]], 3.6)]),
      ...atoms.map(([, c, r], i) => [pts[i][2], () => {
        const k = 1 + pts[i][2] / 160
        p.disc(c, 0.7, pts[i][0], pts[i][1], r * k)
        p.disc(c, 1, pts[i][0] - r * 0.22, pts[i][1] - r * 0.25, r * 0.6 * k)
      }]),
    ]
    parts.sort((x, y) => x[0] - y[0]).forEach(([, draw]) => draw())
  },
  // two accelerators joined into one
  devops(p, t) {
    const iso = (x, y, z) => [(x - y) * 0.86, (x + y) * 0.42 - z]
    const face = (c, k, ...v) => p.shape(c, k, v.map((q) => iso(...q)))
    const L = 42, D = 19
    const card = (z, hue) => {
      const slab = (c, l, d, a, b, tone) => {
        face(c, tone * 0.45, [-l, d, a], [l, d, a], [l, d, b], [-l, d, b])
        face(c, tone * 0.7, [l, -d, a], [l, d, a], [l, d, b], [l, -d, b])
        face(c, tone, [-l, -d, b], [l, -d, b], [l, d, b], [-l, d, b])
      }
      slab(RED, L + 4, D + 3, z, z + 2, 0.7)
      slab(BONE, L, D, z + 2, z + 11, 0.8)
      for (let i = 0; i < 6; i++) face(RED, 0, [-L + 6 + i * 13, -D + 4, z + 11], [-L + 12 + i * 13, -D + 4, z + 11], [-L + 12 + i * 13, D - 4, z + 11], [-L + 6 + i * 13, D - 4, z + 11])
      const hot = ((t * 30 + hue) % 100) - 50
      if (Math.abs(hot) < L - 8) face(RED, 1, [hot, -D + 3, z + 11], [hot + 8, -D + 3, z + 11], [hot + 8, D - 3, z + 11], [hot, D - 3, z + 11])
      for (let i = 0; i < 6; i++) face(BONE, 1, [-32 + i * 9, D + 3, z], [-27 + i * 9, D + 3, z], [-27 + i * 9, D + 3, z - 5], [-32 + i * 9, D + 3, z - 5])
    }
    card(-27, 0)
    for (let i = 0; i < 7; i++) { // tensors travel between the cards
      const x = -36 + i * 12, k = (t * 0.9 + i * 0.37) % 1
      const [X, Y] = iso(x, D - 6, 0)
      p.line(RED, 0.45, [[X, Y - 8], [X, Y + 16]], 1.6)
      p.rect(RED, 1, X - 2, Y + 14 - k * 22, 4, 4)
    }
    card(10, 45)
  },
  // Kazakh letters against a bar chart
  llmr(p, t, w) {
    const n = 7, step = w / n
    for (let i = 0; i < n; i++) {
      const h = 22 + 46 * Math.abs(Math.sin(i * 1.9 + 0.6 + Math.sin(t + i) * 0.16))
      p.rect(RED, 0.42, -w / 2 + i * step + step * 0.14, 50 - h, step * 0.72, h)
    }
    for (const [i, s] of ['Ә', 'Қ', 'Ү'].entries()) p.text(BONE, 1, s, (i - 1) * Math.min(40, w * 0.29), -7 + Math.sin(t * 2.5 + i) * 3, 52)
  },
  // GPU chip
  kernel(p, t) {
    for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) {
      p.rect(BONE, 0.7, i * 9 - 1.8, s > 0 ? 28 : -44, 3.6, 10)
      p.rect(BONE, 0.7, s > 0 ? 36 : -46, i * 9 - 4.8, 10, 3.6)
    }
    p.rect(BONE, 0.35, -36, -35, 72, 64)
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) {
      const on = Math.sin(x * 2.1 + y * 3.7 + Math.floor(t * 5) * 1.3) > 0.15
      p.rect(on ? RED : BONE, on ? 1 : 0.12, -31 + x * 10.6, -30 + y * 11.2, 8.6, 8.8)
    }
  },
}

const tiny = document.createElement('canvas')
const tctx = tiny.getContext('2d', { willReadFrequently: true })

export function drawCover(canvas, id, t = 0.8) {
  const W = canvas.clientWidth, H = canvas.clientHeight
  if (!W || !H) return
  const dpr = Math.min(2, devicePixelRatio || 1)
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
  }
  const cw = Math.max(3, Math.min(5, W / 112))
  const ch = cw * 1.55
  const cols = Math.ceil(W / cw), rows = Math.ceil(H / ch)
  tiny.width = cols
  tiny.height = rows
  // narrow cards shrink the motif so it is never cut at the sides
  const unit = Math.min(H / 100, W / 112)
  tctx.setTransform(unit / cw, 0, 0, unit / ch, cols / 2, rows * 0.46)
  motifs[id]?.(pen(tctx), t, W / unit)
  const px = tctx.getImageData(0, 0, cols, rows).data

  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.font = `800 ${cw / 0.6}px 'JetBrains Mono', monospace`
  ctx.textBaseline = 'top'
  for (const red of [true, false]) {
    ctx.fillStyle = red ? '#e02745' : BONE
    for (let y = 0, i = 0; y < rows; y++) { // the font is 0.6em wide: one string per row
      let line = ''
      for (let x = 0; x < cols; x++, i += 4) {
        const a = px[i + 3] / 255
        line += a < 0.06 || (px[i + 1] < 150) !== red ? ' ' : RAMP[Math.min(9, Math.round(a * 9))]
      }
      if (line.trim()) ctx.fillText(line, 0, y * ch)
    }
  }
}

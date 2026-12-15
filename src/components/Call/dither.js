// Low-res landscape + feature phone, quantized with ordered (Bayer 4x4) dithering.
// Phone center in relative coords, shared with CSS overlay (Call.css).
export const PHONE = { x: 0.62, y: 0.6 }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5)

const PALETTE = [
  [255, 255, 255], [215, 239, 255], [160, 205, 240], // sky
  [32, 66, 22], [62, 110, 38], [95, 158, 58], [167, 212, 111], [214, 236, 160], // greens
  [232, 240, 74], // yellow
  [20, 30, 120], [40, 60, 200], [10, 10, 30], // phone blue + dark
  [190, 190, 190], [120, 120, 120], // phone grey
]

function nearest(r, g, b) {
  let best = 0, bd = Infinity
  for (let i = 0; i < PALETTE.length; i++) {
    const p = PALETTE[i]
    const d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11
    if (d < bd) { bd = d; best = i }
  }
  return PALETTE[best]
}

function hills(ctx, w, h, baseY, amp, freq, phase, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w; x += 2) {
    const y = baseY + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 1.7) * amp * 0.35
    ctx.lineTo(x, y)
  }
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fill()
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawPhone(ctx, cx, cy, s) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(-0.38)
  const W = 46 * s, H = 100 * s
  // body
  roundRect(ctx, -W / 2, -H / 2, W, H, 12 * s)
  const body = ctx.createLinearGradient(-W / 2, 0, W / 2, 0)
  body.addColorStop(0, '#1b2a9a'); body.addColorStop(0.5, '#3a56e0'); body.addColorStop(1, '#101860')
  ctx.fillStyle = body
  ctx.fill()
  // face
  roundRect(ctx, -W / 2 + 4 * s, -H / 2 + 5 * s, W - 8 * s, H - 10 * s, 9 * s)
  const face = ctx.createLinearGradient(0, -H / 2, 0, H / 2)
  face.addColorStop(0, '#e0e0e0'); face.addColorStop(1, '#9a9a9a')
  ctx.fillStyle = face
  ctx.fill()
  // screen bezel + screen
  ctx.fillStyle = '#121212'
  roundRect(ctx, -W / 2 + 8 * s, -H / 2 + 14 * s, W - 16 * s, 34 * s, 4 * s)
  ctx.fill()
  ctx.fillStyle = '#d8e070'
  ctx.fillRect(-W / 2 + 11 * s, -H / 2 + 21 * s, W - 22 * s, 24 * s)
  // keys
  ctx.fillStyle = '#5a5a5a'
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
    roundRect(ctx, -W / 2 + (9 + c * 10) * s, -H / 2 + (56 + r * 7.5) * s, 8 * s, 5 * s, 2 * s)
    ctx.fill()
  }
  ctx.restore()
}

export function drawScene(canvas, aspect) {
  const w = aspect > 1 ? 320 : 180
  const h = Math.round(w / aspect)
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })

  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55)
  sky.addColorStop(0, '#9ccbee'); sky.addColorStop(1, '#f4fbff')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  for (const [x, y, r] of [[0.15, 0.08, 0.09], [0.24, 0.1, 0.07], [0.7, 0.05, 0.1], [0.82, 0.09, 0.08], [0.5, 0.16, 0.05]]) {
    ctx.beginPath(); ctx.arc(x * w, y * h, r * Math.max(w, h) * 0.6, 0, Math.PI * 2); ctx.fill()
  }
  // hills back -> front
  hills(ctx, w, h, h * 0.34, h * 0.03, 0.03, 0.5, '#a8cf7c')
  hills(ctx, w, h, h * 0.42, h * 0.05, 0.022, 2.0, '#6fa84a')
  hills(ctx, w, h, h * 0.55, h * 0.06, 0.018, 4.1, '#4c8a32')
  hills(ctx, w, h, h * 0.72, h * 0.05, 0.03, 1.2, '#2f5d1e')
  // flowers
  const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
  for (let i = 0; i < w * 0.5; i++) {
    const x = hash(i) * w, y = h * 0.8 + hash(i + 999) ** 0.7 * h * 0.2
    ctx.fillStyle = i % 3 ? '#ffffff' : '#c8e0ff'
    ctx.fillRect(x, y, 1.5, 1.5)
  }

  drawPhone(ctx, PHONE.x * w, PHONE.y * h, Math.min(w, h) / 150)

  // ordered dithering
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  const spread = 48
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const b = BAYER[(y & 3) * 4 + (x & 3)] * spread
      const [r, g, bl] = nearest(d[i] + b, d[i + 1] + b, d[i + 2] + b)
      d[i] = r; d[i + 1] = g; d[i + 2] = bl
    }
  }
  ctx.putImageData(img, 0, 0)
}

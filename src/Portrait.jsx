import { useEffect, useRef } from 'react'

// The author's drawing printed with symbols: the whirl is red, the figure stays dark, the eye is bone.
const SRC = import.meta.env.BASE_URL + 'avatar.jpg'
const CROP = { x: 52, y: 78, size: 350 } // part of the 460px drawing that is shown
const RAMP = ' .:-=+*#%@'
const FPS = 15

function startPortrait(canvas, img) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const ctx = canvas.getContext('2d')
  const src = document.createElement('canvas')
  src.width = img.naturalWidth
  src.height = img.naturalHeight
  const sctx = src.getContext('2d', { willReadFrequently: true })
  sctx.drawImage(img, 0, 0)
  const { data } = sctx.getImageData(0, 0, src.width, src.height)
  // the eye is only a few pixels wide, so it is grown a little to survive the symbol grid
  const bright = new Uint8Array(src.width * src.height)
  for (let y = 4; y < src.height - 4; y++) for (let x = 4; x < src.width - 4; x++) {
    if (data[(y * src.width + x) * 4 + 1] < 120) continue
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) bright[(y + dy) * src.width + x + dx] = 1
  }
  const at = (x, y) => (Math.max(0, Math.min(src.height - 1, y | 0)) * src.width + Math.max(0, Math.min(src.width - 1, x | 0))) * 4

  const mouse = { x: 0, y: 0, on: 0, power: 0 }
  function draw(t) {
    const S = canvas.clientWidth
    if (!S) return
    const dpr = Math.min(2, devicePixelRatio || 1), px = Math.round(S * dpr)
    if (canvas.width !== px) canvas.width = canvas.height = px
    const cw = Math.max(3.6, S / 118), ch = cw * 1.5
    const cols = Math.floor(S / cw), rows = Math.floor(S / ch)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, S, S)
    ctx.font = `800 ${cw / 0.6}px 'JetBrains Mono', monospace`
    ctx.textBaseline = 'top'
    // the font is 0.6em wide, so a whole row prints as one string per colour
    for (let r = 0; r < rows; r++) {
      let red = '', bone = ''
      for (let c = 0; c < cols; c++) {
        let u = (c + 0.5) * cw / S, v = (r + 0.5) * ch / S
        const ring = Math.hypot(u - 0.5, v - 0.5) * 2
        if (ring > 1) { red += ' '; bone += ' '; continue }
        if (mouse.power > 0.01) { // the drawing twists around the cursor
          const dx = u - mouse.x, dy = v - mouse.y
          const a = mouse.power * 1.5 * Math.exp(-(dx * dx + dy * dy) * 70)
          u = mouse.x + dx * Math.cos(a) - dy * Math.sin(a)
          v = mouse.y + dx * Math.sin(a) + dy * Math.cos(a)
        }
        const i = at(CROP.x + u * CROP.size, CROP.y + v * CROP.size)
        const eye = bright[i / 4] === 1
        let k = 0
        if (!eye) {
          k = Math.max(0, Math.min(1, (data[i] - 50) / 110)) ** 1.4
          // a slow spiral wave runs through the whirl
          k *= 0.84 + 0.16 * Math.sin(ring * 13 - Math.atan2(v - 0.5, u - 0.5) * 2 - t * 1.6)
          k *= Math.min(1, (1 - ring) * 6)
        }
        red += RAMP[Math.round(k * 9)]
        bone += eye ? '@' : ' '
      }
      ctx.fillStyle = '#f02c4b'
      ctx.fillText(red, 0, r * ch)
      if (bone.trim()) {
        ctx.fillStyle = '#fff3ea'
        ctx.fillText(bone, 0, r * ch)
      }
    }
  }

  let raf, last = 0, t = 0, visible = true
  function tick(now) {
    raf = requestAnimationFrame(tick)
    if (!visible || now - last < 1000 / FPS) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    t += dt
    mouse.power += (mouse.on - mouse.power) * Math.min(1, dt * 6)
    draw(t)
  }
  function move(e) {
    const r = canvas.getBoundingClientRect()
    mouse.x = (e.clientX - r.left) / r.width
    mouse.y = (e.clientY - r.top) / r.height
    mouse.on = 1
  }
  const leave = () => { mouse.on = 0 }
  const size = new ResizeObserver(() => draw(t))
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
  size.observe(canvas)
  seen.observe(canvas)
  if (!reduced) {
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(tick)
  }
  return () => {
    cancelAnimationFrame(raf)
    size.disconnect()
    seen.disconnect()
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerleave', leave)
  }
}

export default function Portrait({ label }) {
  const ref = useRef(null)
  useEffect(() => {
    let stop, gone = false
    const img = new Image()
    img.onload = () => { if (!gone) stop = startPortrait(ref.current, img) }
    img.src = SRC
    return () => { gone = true; stop?.() }
  }, [])
  return <canvas ref={ref} className="portrait" role="img" aria-label={label}/>
}

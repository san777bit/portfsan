import { createAscii } from '../design/variants/gl.js'
import { createFlower } from '../design/variants/flower.js'
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

const EYES = [[0.75, 0.35, 0.6], [-2.45, -1.15, -1.2]] // keep in sync with E0, E1 in eye.js
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x) }
const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k)

export function startScene() {
  const colors = { bg:'#090506', fg:'#f5e4dc', dim:'#d8b4ad', acc:'#c81735' }
  const ascii = createAscii($('#scene'))
  $('.hero').classList.toggle('no-gl', !ascii)
  const flower = createFlower($('.branch'), $$('.bloom'))
  const garden = createFlower($('.garden'), [], true)
  const controller = new AbortController()
  const listen = (event, fn) => window.addEventListener(event, fn, {signal:controller.signal})
  let heroP = 0, pageP = 0, burst = reduced ? 0 : 1, raf
  function scroll() {
    heroP = clamp01(scrollY / innerHeight)
    pageP = clamp01(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))
    document.documentElement.style.setProperty('--growth', clamp01((pageP - .68) / .32))
    const cur = ['top','profile','projects','contacts'].filter(id => $('#'+id).getBoundingClientRect().top < innerHeight*.5).pop()
    $$('.taskbar a').forEach(a=>a.classList.toggle('on', a.hash === '#'+cur))
  }
  listen('scroll', scroll)
  const mouse = { x: 0.5, y: 0.5, on: 0, sx: 0, sy: 0 }
  listen('pointermove', (e) => { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; mouse.on = e.pointerType === 'mouse' ? 1 : 0 })
  listen('pointerleave', () => { mouse.on = 0 })
  // drag rotates the hero scene; vertical touch moves still scroll the page
  const drag = { on: false, moved: false, yaw: 0, pitch: 0, vy: 0, vp: 0, x: 0, y: 0 }
  listen('pointerdown', (e) => {
    drag.moved = false
    if (heroP > 0.35 || e.button || e.target.closest('a, button, .taskbar, .win')) return
    Object.assign(drag, { on: true, x: e.clientX, y: e.clientY })
  })
  listen('pointermove', (e) => {
    if (!drag.on) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true; drag.x = e.clientX; drag.y = e.clientY
    drag.vy = -dx * 0.005; drag.vp = e.pointerType === 'mouse' ? dy * 0.004 : 0
    drag.yaw += drag.vy; drag.pitch += drag.vp
  })
  for (const ev of ['pointerup', 'pointercancel']) listen(ev, () => { drag.on = false })

  const eyeGaze = [[0, 0], [0, 0]]
  let blinkAt = 4
  const ease = (rate, dt) => 1 - Math.exp(-dt * rate)

  function eyeView(time, dt) {
    if (!drag.on) { // inertia, then a soft return to the composed angle
      drag.yaw += drag.vy; drag.pitch += drag.vp; drag.vy *= 0.93; drag.vp *= 0.93
      const back = Math.exp(-dt * 0.4); drag.yaw *= back; drag.pitch *= back
    }
    drag.yaw = Math.max(-0.8, Math.min(0.8, drag.yaw)); drag.pitch = Math.max(-0.6, Math.min(0.6, drag.pitch))
    const yaw = drag.yaw - mouse.sx * 0.28, pitch = drag.pitch - mouse.sy * 0.22, R = 9.4
    // portrait 0..1: the frame fits the width
    const aspect = ascii.aspect, portrait = clamp01((1.3 - aspect) / 0.6)
    const cam = {
      ro: [R * Math.sin(yaw) * Math.cos(pitch), R * Math.sin(pitch), R * Math.cos(yaw) * Math.cos(pitch)],
      at: [0, 0, 0], fov: Math.min(2.35, aspect * mix(1.5, 2.35, portrait)), shift: [aspect <= 1 ? -aspect * .2 : .28 + .18 * clamp01((aspect - 1) / .5), .02 * portrait],
    }
    EYES.forEach((c, i) => {
      const s = ascii.project(c, cam)
      let dx = mouse.on ? mouse.x * innerWidth - s.x : innerWidth * 0.3 * Math.sin(time * 0.5)
      let dy = mouse.on ? s.y - mouse.y * innerHeight : innerHeight * 0.2 * Math.sin(time * 0.83)
      // full travel is reached well before the screen edge, sooner on the left
      dx = Math.max(-1, Math.min(1, dx / (innerWidth * (dx < 0 ? 0.24 : 0.28)))); dy = Math.max(-1, Math.min(1, dy / (innerHeight * 0.34)))
      eyeGaze[i] = eyeGaze[i].map((v, j) => v + ([dx, dy][j] - v) * ease(10, dt))
    })
    if (time > blinkAt + 0.26) blinkAt = time + 2.5 + Math.random() * 4
    const open = reduced || time < blinkAt ? 1 : Math.abs(Math.cos(((time - blinkAt) / 0.26) * Math.PI))
    // scroll: the eyes crumble and the page backdrop shows through, so there is no empty frame
    const fall = reduced ? Number(heroP > 0.5) : clamp01((heroP - 0.12) / 0.68)
    if (fall >= 1) { burst = 0; return { scene: 'flow', scroll: pageP, cam, dim: 0.32 } }
    burst = fall > 0 ? 0 : Math.max(0, burst - dt * 0.8)
    return { cam, gaze: eyeGaze, open, text: textAreas(), scroll: pageP, under: fall > 0 ? 'flow' : null, scatter: fall || smooth(burst), dim: 1 - 0.68 * fall }
  }
  // hero text blocks in units of screen height: centre and half size
  const textAreas = () => ['.hero h1', '.hero p'].map((s) => {
    const r = $(s).getBoundingClientRect(), h = innerHeight
    const w = Math.max(...[...$$('span', $(s))].map((e) => e.getBoundingClientRect().right)) - r.left
    return [(r.left + w / 2) / h, (r.top + r.height / 2) / h, w / 2 / h, r.height / 2 / h]
  })
  let last = 0
  function frame(now) {
    raf = requestAnimationFrame(frame)
    if (now - last < (heroP >= 1 ? 66 : 32) || document.hidden) return
    const dt = Math.min(1, (now - last) / 1000)
    last = now
    const time = reduced ? 4 : now / 1000
    mouse.sx += ((reduced ? 0 : mouse.x - 0.5) - mouse.sx) * 0.07
    mouse.sy += ((reduced ? 0 : mouse.y - 0.5) - mouse.sy) * 0.07
    const v = ascii ? eyeView(time, dt) : {under:true,scatter:heroP}
    ascii?.render({ scene: 'eye', t: time, colors, mouse: { ...mouse, on: reduced ? 0 : mouse.on }, ...v })
    if (flower && heroP < 1) flower.draw({ time, dt, pointer: mouse.on ? { x: mouse.x * innerWidth, y: mouse.y * innerHeight } : null, fall: v.scene === 'flow' ? 1 : v.under ? v.scatter : 0, colors, reduced })

    if (ascii && heroP < .5 && $('.iris')) {
      const [gx, gy] = eyeGaze[0]
      const { x, y, k } = ascii.project([.75+1.31*(.06+.72*gx), .35+1.31*(.04+.4*gy), .6], v.cam)
      Object.assign($('.iris').style, { left:x+'px', top:y+'px', opacity: v.open * (1-v.scatter), width: k*1.48+'px' })
    }
  }
  function resize() {
    ascii?.resize(true)
    flower.resize()
    garden.resize()
    garden.draw({ time:4, dt:1, fall:0, colors:{...colors,fg:'#ff4057'}, reduced:true })
    for (const canvas of $$('.mirror, .sprig')) {
      canvas.width = $('.garden').width
      canvas.height = $('.garden').height
      canvas.getContext('2d').drawImage($('.garden'),0,0)
    }
    scroll()
  }
  listen('resize',resize)
  resize()
  raf = requestAnimationFrame(frame)
  return () => { controller.abort(); cancelAnimationFrame(raf) }
}

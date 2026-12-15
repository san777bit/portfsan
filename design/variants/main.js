import { createAscii } from './gl.js'
import { createFlower, FLOWERS } from './flower.js'
import { projects, categories } from '../../src/data/projects.js'
import { personalInfo, socialLinks } from '../../src/data/config.js'
import { dict } from '../../src/data/i18n.js'

const t = dict.ru
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

const PALETTES = {
  github: { name: 'GitHub', bg: '#0d1117', fg: '#e6edf3', dim: '#7d8590', acc: '#f47067', accink: '#0d1117', surf: '#2a313c', ink: '#e6edf3', hi: '#57606c', lo: '#010409', bar: '#f47067', barink: '#0d1117', field: '#161b22', fieldink: '#e6edf3', tint: '#161b22' },
  avatar: { name: 'Аватар', bg: '#0b0405', fg: '#ecc9be', dim: '#a5746c', acc: '#e8283f', accink: '#ffffff', surf: '#d3c2bb', ink: '#1c0709', hi: '#fff6f1', lo: '#7a5952', bar: '#a80d25', barink: '#ffffff', field: '#f8eee9', fieldink: '#1c0709', tint: '#5a0a16' },
  blue: { name: 'Старый сайт', bg: '#071a2e', fg: '#dceefa', dim: '#6a9ec0', acc: '#62b8e8', accink: '#071a2e', surf: '#b7c8d6', ink: '#06182a', hi: '#f2f8fc', lo: '#566f84', bar: '#1f5c9c', barink: '#ffffff', field: '#0a2340', fieldink: '#dceefa', tint: '#123a63' },
  paper: { name: 'Светлая', bg: '#f6f8fa', fg: '#1f2328', dim: '#68727d', acc: '#c9353f', accink: '#ffffff', surf: '#d1d7de', ink: '#1f2328', hi: '#ffffff', lo: '#87919c', bar: '#1f2328', barink: '#ffffff', field: '#ffffff', fieldink: '#1f2328', tint: '#d1d7de' },
}
const VARIANTS = { eye: 'Глаза', desk: 'Рабочий стол', depth: 'Разрез', orrery: 'Механизм' }
const STACK = [
  ['frontend', 'React, TypeScript, Next.js, React Native, Tailwind'],
  ['backend', 'Python, FastAPI, NestJS, PostgreSQL, Redis'],
  ['ml', 'vLLM, Triton, RDKit, SciPy, NumPy'],
  ['gamedev', 'Godot 4, Unreal Engine 5, GDevelop'],
  ['3d', 'Blender, three.js, GLSL'],
]

const params = new URLSearchParams(location.hash.slice(1))
const state = {
  v: VARIANTS[params.get('v')] ? params.get('v') : 'eye',
  p: PALETTES[params.get('p')] ? params.get('p') : 'avatar',
  cat: 'web',
}

/* ---------- markup ---------- */
const win = (title, body, { cls = '', menu, status } = {}) => `<div class="win ${cls}">
<div class="win__bar"><span>${title}</span><i aria-hidden="true">_</i><i aria-hidden="true">□</i><i aria-hidden="true">×</i></div>
${menu ? '<div class="win__menu" aria-hidden="true"><span>File</span><span>Edit</span><span>View</span><span>Help</span></div>' : ''}
<div class="win__body">${body}</div>
${status ? `<div class="win__status">${status.map((s) => `<span>${s}</span>`).join('')}</div>` : ''}</div>`
const sel = (tag, body = '', attrs = 'class="sel"', el = 'div') =>
  `<${el} ${attrs}><b></b><b></b><b></b><b></b>${tag ? `<em>${tag}</em>` : ''}${body}</${el}>`
const cover = (p) => p.images[0]
  ? `<div class="tint"><img src="${p.images[0].startsWith('http') ? p.images[0] : `/projects/${p.images[0]}`}" alt="" loading="lazy"></div>`
  : `<div class="ph" aria-hidden="true">${p.title.replace(/[^\w ]/g, '').split(' ').slice(0, 2).map((w) => w[0]).join('')}</div>`
const heading = (p) => `<h3>${p.itch ? `<a href="${p.itch}" target="_blank" rel="noreferrer">${p.title}</a>` : p.title}</h3>`
const card = (p, cls = '') => `<article class="card ${cls}">${cover(p)}<div>${heading(p)}<small>${p.tags.slice(0, 3).join(', ')}</small><p>${p.ru}</p></div></article>`
const byCat = (c) => projects.filter((p) => p.cat === c)
const catInfo = (c) => categories.find((x) => x.id === c)

const TOOLS = ['M2 11 11 2M9 2h2v2', 'M2 2h9v9H2z', 'M2 11l3-1 6-6-2-2-6 6z', 'M6.5 2a4.5 4.5 0 1 0 .1 0', 'M2 11 11 2', 'M2 9c3-9 5 6 9-5', 'M6.5 2 11 11H2z', 'M3 11 6.5 2 10 11M4.5 8h4']
const paint = () => win('untitled - Paint', `<div class="paint__tools" aria-hidden="true">${TOOLS.map((d) => `<i><svg viewBox="0 0 13 13"><path d="${d}"/></svg></i>`).join('')}</div>
<div class="paint__cv"><div class="tint"><img src="/projects/blender-apartment.webp" alt="Street Junk Apartment, рендер в Blender"></div>${sel('developer')}</div>
<div class="paint__pal" aria-hidden="true">${['bg', 'lo', 'dim', 'surf', 'hi', 'fg', 'acc', 'bar', 'tint', 'field', 'ink', 'barink'].map((c) => `<i style="background:var(--${c})"></i>`).join('')}</div>`, { cls: 'paint', menu: true })
const tree = () => `<div class="tree">${STACK.map(([g, s]) => `<div><span>|-- ${g}</span>${s}</div>`).join('')}</div>`
const quals = () => `<ul class="quals">${t.personalList.map((q) => `<li>${q}</li>`).join('')}</ul>`
const links = () => `<ul>${socialLinks.map((s) => `<li><a href="${s.url}" target="_blank" rel="noreferrer">${s.name}</a></li>`).join('')}</ul>`
const hero = () => `<section class="hero" id="top"><div>${state.v === 'eye' ? links() : ''}<h1><span class="plate">Sanzhar</span><br><span class="plate">Bidaulet</span></h1>
<p>full-stack, machine learning, 3d, games<br><span class="dim">${personalInfo.location.en}</span></p></div>
${state.v === 'eye' ? branch() : links()}</section>`
const branch = () => `<canvas class="branch" aria-hidden="true"></canvas>${FLOWERS.map((f) => `<button class="bloom" data-hot="${f.cat}" aria-label="Проекты: ${f.tag}"><em>${f.tag}</em></button>`).join('')}`
const tabs = () => `<div class="tabs" role="tablist">${categories.map((c) => `<button role="tab" data-cat="${c.id}">${c.label}</button>`).join('')}</div>`
const contactRows = () => socialLinks.map((s) => `<div class="mail__row"><span>${s.name}:</span><a href="${s.url}" target="_blank" rel="noreferrer">${s.handle}</a></div>`).join('')
const tgButton = `<a class="btn" href="${socialLinks.find((s) => s.name === 'Telegram').url}" target="_blank" rel="noreferrer">Написать в Telegram</a>`
const projectsSection = () => `<section class="projects" id="projects"><div class="wrap"><h2><span class="plate">projects</span></h2>${tabs()}<div data-list></div></div></section>`

const LAYOUT = {
  desk: () => `${hero()}
<section class="profile" id="profile"><div class="wrap">${paint()}
${win('about.txt - Notepad', `<h3>${personalInfo.fullName.ru}</h3><p>${t.aboutText}</p><br>${quals()}`, { cls: 'about', menu: true })}
${win('C:\\SAN777BIT\\stack', tree(), { cls: 'stackw', status: [`${STACK.length} объектов`, t.eduText] })}</div></section>
${projectsSection()}
<section class="contacts" id="contacts"><div class="wrap">${win('Новое сообщение - Mail', `<div class="mail__row"><span>Кому:</span>${personalInfo.fullName.ru}</div>${contactRows()}${tgButton}`, { cls: 'mail', menu: true })}</div></section>`,

  depth: () => {
    const stop = (title, cat, right) => `<section class="stop ${right ? 'stop--r' : ''}" id="${cat}">${win(title, `<div class="cards">${byCat(cat).map((p) => card(p)).join('')}</div>`, { status: [`${byCat(cat).length} объектов`, catInfo(cat).label] })}</section>`
    return `${hero()}
<section class="stop profile" id="profile"><div class="duo">${win('about.txt - Notepad', `<h3>${personalInfo.fullName.ru}</h3><p>${t.aboutText}</p>`, { menu: true })}${win('C:\\SAN777BIT\\stack', tree(), { status: [t.eduText] })}</div></section>
<div id="projects">${stop('C:\\METRO\\web.exe', 'web', true)}${stop('C:\\CAVE\\games.exe', 'game')}${stop('C:\\CRYSTAL\\blender.exe', '3d', true)}${stop('C:\\MOLECULE\\ml.exe', 'other')}</div>
<section class="stop stop--r contacts" id="contacts">${win('core.exe', `<h2>contact</h2>${contactRows()}${tgButton}`, { cls: 'mail' })}</section>
<aside class="gauge" aria-label="Глубина"><output></output>${[['top', 'горы'], ['profile', 'почва'], ['web', 'метро'], ['game', 'пещера'], ['3d', 'кристаллы'], ['other', 'молекулы'], ['contacts', 'ядро']].map(([id, n]) => `<a href="#${id}" data-go="${id}">${n}</a>`).join('')}</aside>`
  },

  orrery: () => `${hero()}
<section class="profile" id="profile"><div class="wrap"><div class="readme"><h2>about</h2><p>${t.aboutText}</p>${quals()}<h2>stack</h2>${tree()}<p class="dim">${t.eduText}</p></div>${paint()}</div></section>
${projectsSection()}
<section class="contacts" id="contacts"><div class="wrap">${sel('contact', `<h2>write me</h2><ul>${socialLinks.map((s) => `<li><span>${s.name}</span><a href="${s.url}" target="_blank" rel="noreferrer">${s.handle}</a></li>`).join('')}</ul>${tgButton}`)}</div></section>`,
}
LAYOUT.eye = LAYOUT.desk

function renderList() {
  const box = $('[data-list]')
  if (!box) return
  const list = byCat(state.cat), c = catInfo(state.cat), desk = state.v === 'desk' || state.v === 'eye'
  box.innerHTML = win(`C:\\PORTFOLIO\\${c.file}`, desk ? `<div class="cards">${list.map((p) => card(p)).join('')}</div>` : list.map((p) => card(p, 'row')).join(''), { menu: desk, status: [`${list.length} объектов`, c.label] })
  $$('.tabs [data-cat]').forEach((b) => b.setAttribute('aria-selected', b.dataset.cat === state.cat))
}

/* ---------- scene objects that act as navigation ---------- */
const DESK_HOT = [
  { cat: 'web', tag: 'web', at: [0.72, 3.12, -0.4], w: 1.35, h: 0.8 },
  { cat: '3d', tag: '3d', at: [1.87, 3.2, -0.45], w: 0.86, h: 0.8 },
  { cat: 'game', tag: 'games', at: [2.15, 0.5, 0.95], w: 0.85, h: 1.05 },
  { cat: 'other', tag: 'ml', at: [-0.1, 1.2, 0.25], w: 2.05, h: 1.45 },
]
const ORBIT_HOT = [['web', 'web'], ['3d', '3d'], ['game', 'games'], ['other', 'ml']].map(([cat, tag]) => ({ cat, tag, w: 2.1, h: 2.1 }))
const EYES = [[0.75, 0.35, 0.6], [-2.45, -1.15, -1.2]] // keep in sync with E0, E1 in eye.js
const hots = () => ({ eye: [], desk: DESK_HOT, orrery: ORBIT_HOT, depth: [] })[state.v]

/* ---------- mount ---------- */
const ascii = createAscii($('#scene'))
let burst = reduced ? 0 : 1, pageP = 0, flower = null

function mount() {
  for (const [k, v] of Object.entries(PALETTES[state.p])) if (k !== 'name') document.documentElement.style.setProperty(`--${k}`, v)
  history.replaceState(null, '', `#v=${state.v}&p=${state.p}`)
  document.body.className = state.v === 'eye' ? 'v-eye v-desk' : `v-${state.v}`
  $('#app').innerHTML = LAYOUT[state.v]()
  $('#hotspots').innerHTML = ascii ? hots().map((h) => sel(h.tag, '', `class="sel hot" data-hot="${h.cat}" aria-label="Проекты: ${h.tag}"`, 'button')).join('') : ''
  $('#taskbar').innerHTML = '<a href="#top">Start</a><a href="#profile">Профиль</a><a href="#projects">Проекты</a><a href="#contacts">Контакты</a><time></time>'
  $('#pick-variant').innerHTML = Object.entries(VARIANTS).map(([k, n], i) => `<button data-v="${k}" aria-pressed="${k === state.v}">${i + 1}. ${n}</button>`).join('')
  $('#pick-palette').innerHTML = Object.entries(PALETTES).map(([k, p]) => `<button class="sw" data-p="${k}" aria-pressed="${k === state.p}" aria-label="Палитра: ${p.name}" title="${p.name}"><i style="background:linear-gradient(135deg,${p.bg} 50%,${p.acc} 50%)"></i></button>`).join('')
  flower = state.v === 'eye' ? createFlower($('.branch'), $$('.bloom')) : null
  ascii?.resize(state.v === 'eye'); renderList(); clock(); onScroll()
}
function clock() { $('#taskbar time').textContent = new Date().toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' }) }
setInterval(clock, 15000)

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v],[data-p],[data-cat],[data-hot],a[href^="#"]')
  if (!b) return
  const d = b.dataset
  if (d.v) { state.v = d.v; burst = reduced ? 0 : 1; mount(); scrollTo({ top: 0, behavior: 'instant' }) }
  else if (d.p) { const y = scrollY; state.p = d.p; mount(); scrollTo({ top: y, behavior: 'instant' }) }
  else if (d.cat) { state.cat = d.cat; renderList() }
  else if (d.hot) { if (drag.moved) return; state.cat = d.hot; renderList(); $('#projects').scrollIntoView() }
  else { e.preventDefault(); document.getElementById(b.getAttribute('href').slice(1))?.scrollIntoView() }
})

/* ---------- scroll ---------- */
const STATIONS = { top: 0, profile: 1.7, web: 3.6, game: 5.75, '3d': 8.1, other: 10.5, contacts: 12.7 }
const METERS = { top: 3000, profile: -2, web: -40, game: -300, '3d': -2000, other: -5000, contacts: -6371 }
const IDS = ['top', 'profile', 'web', 'game', '3d', 'other', 'contacts']
let world = 0, heroP = 0, projP = 0
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x) }
const pageTop = (id) => document.getElementById(id).getBoundingClientRect().top + scrollY

function onScroll() {
  const vh = innerHeight
  heroP = clamp01(scrollY / vh)
  const cur = ['profile', 'projects', 'contacts'].filter((id) => pageTop(id) - scrollY < vh * 0.5).pop()
  $$('#taskbar a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${cur}`))
  pageP = clamp01((scrollY - vh * 0.6) / Math.max(1, document.documentElement.scrollHeight - vh * 1.6))
  if (state.v === 'orrery') {
    const r = $('#projects').getBoundingClientRect()
    projP = smooth((vh - r.top) / (vh * 0.8)) * smooth(r.bottom / (vh * 0.8))
  }
  if (state.v === 'depth') {
    const tops = IDS.map(pageTop)
    tops[6] = Math.min(tops[6], document.documentElement.scrollHeight - vh)
    const i = Math.max(0, Math.min(tops.findLastIndex((y) => y <= scrollY), IDS.length - 2))
    const f = clamp01((scrollY - tops[i]) / (tops[i + 1] - tops[i]))
    const lerp = (m) => m[IDS[i]] + (m[IDS[i + 1]] - m[IDS[i]]) * f
    world = lerp(STATIONS)
    $('.gauge output').textContent = `${Math.round(lerp(METERS))} м`
    $$('.gauge a').forEach((a) => a.classList.toggle('on', a.dataset.go === IDS[f > 0.5 ? i + 1 : i]))
  }
}
addEventListener('scroll', onScroll, { passive: true })

/* ---------- frame loop ---------- */
const mouse = { x: 0.5, y: 0.5, on: 0, sx: 0, sy: 0 }
addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; mouse.on = e.pointerType === 'mouse' ? 1 : 0 })
document.documentElement.addEventListener('pointerleave', () => { mouse.on = 0 })
// drag rotates the hero scene; vertical touch moves still scroll the page
const drag = { on: false, moved: false, yaw: 0, pitch: 0, vy: 0, vp: 0, x: 0, y: 0 }
addEventListener('pointerdown', (e) => {
  drag.moved = false
  if (state.v !== 'eye' || heroP > 0.35 || e.button || e.target.closest('a, .picker, .taskbar, .win')) return
  Object.assign(drag, { on: true, x: e.clientX, y: e.clientY })
})
addEventListener('pointermove', (e) => {
  if (!drag.on) return
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y
  if (!drag.moved && Math.hypot(dx, dy) < 5) return
  drag.moved = true; drag.x = e.clientX; drag.y = e.clientY
  drag.vy = -dx * 0.005; drag.vp = e.pointerType === 'mouse' ? dy * 0.004 : 0
  drag.yaw += drag.vy; drag.pitch += drag.vp
})
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { drag.on = false })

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
    at: [0, 0, 0], fov: Math.min(2.35, aspect * mix(1.5, 2.35, portrait)), shift: [0.36 * clamp01((aspect - 1) / 0.5), 0.05 * portrait],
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
  if (fall >= 1) { burst = 0; return { scene: 'flow', scroll: pageP, cam, dim: 0.8 } }
  burst = fall > 0 ? 0 : Math.max(0, burst - dt * 0.8)
  return { cam, gaze: eyeGaze, open, text: textAreas(), scroll: pageP, under: fall > 0 ? 'flow' : null, scatter: fall || smooth(burst), dim: 1 - 0.2 * fall }
}
// hero text blocks in units of screen height: centre and half size
const textAreas = () => ['.hero h1', '.hero p'].map((s) => {
  const r = $(s).getBoundingClientRect(), h = innerHeight
  const w = Math.max(...[...$$('span', $(s))].map((e) => e.getBoundingClientRect().right)) - r.left
  return [(r.left + w / 2) / h, (r.top + r.height / 2) / h, w / 2 / h, r.height / 2 / h]
})
const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k)
const rot2 = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
const focus = [0, 0, 0, 0]

function view(time, dt) {
  const narrow = innerWidth < 800
  if (state.v === 'eye') return eyeView(time, dt)
  if (state.v === 'desk') {
    const k = smooth(heroP * 1.15)
    const wide = narrow
      ? { ro: [-1.6, 3, 16], at: [0.1, 0.9, 0], fov: 2.3, shift: [0, -0.15] }
      : { ro: [-1.9, 3.0, 9.2], at: [0.1, 0.95, 0], fov: 2.9, shift: [0.36, -0.06] }
    const ro = mix(wide.ro, [-0.1, 1.2, 2.6], k)
    ro[0] += mouse.sx * 1.1 * (1 - k); ro[1] -= mouse.sy * 0.6 * (1 - k)
    return { cam: { ro, at: mix(wide.at, [-0.1, 1.2, 0], k), fov: wide.fov, shift: mix(wide.shift, [0, 0], k) }, dim: 1 - 0.72 * k, objects: null }
  }
  if (state.v === 'orrery') {
    const ci = ORBIT_HOT.findIndex((h) => h.cat === state.cat)
    const objects = ORBIT_HOT.map((_, i) => {
      focus[i] += ((i === ci ? projP : 0) - focus[i]) * (reduced ? 1 : 1 - Math.exp(-dt * 3.2))
      const a = 0.8 + 0.4 * Math.sin(time * 0.2) + i * Math.PI / 2
      let x = 4.1 * Math.cos(a), y = 0, z = 4.1 * Math.sin(a)
      ;[x, y] = rot2(x, y, -0.12);
      [y, z] = rot2(y, z, -0.32)
      return [x, y, z, 0.9]
    })
    let cam = { ro: [mouse.sx * 2.5, 5.5 - mouse.sy * 2, 15.5], at: [0, -0.9, 0], fov: narrow ? 1.3 : 2.95, shift: narrow ? [0, -0.2] : [0.48, -0.04] }
    const f = focus.reduce((a, b) => a + b, 0)
    if (f > 0.001) {
      const c = [0, 1, 2].map((j) => objects.reduce((s, o, i) => s + o[j] * focus[i], 0) / f)
      const l = Math.hypot(c[0], c[2]) || 1
      const near = { ro: [c[0] + (c[0] / l) * 4.6, c[1] + 1, c[2] + (c[2] / l) * 4.6], at: c, fov: narrow ? 1.7 : 2.6, shift: narrow ? [0, 0.45] : [-0.9, 0] }
      const k = smooth(f)
      cam = { ro: mix(cam.ro, near.ro, k), at: mix(cam.at, near.at, k), fov: mix(cam.fov, near.fov, k), shift: mix(cam.shift, near.shift, k) }
    }
    return { cam, objects, fog: smooth(f), dim: 1 - 0.6 * smooth(heroP * 1.2) * (1 - projP) }
  }
  return { cam: null, objects: null, dim: 1 }
}

function placeHots(cam, objects) {
  const els = $$('.hot')
  hots().forEach((h, i) => {
    const p = ascii.project(objects ? objects[i].slice(0, 3) : h.at, cam), w = h.w * p.k, hh = h.h * p.k
    Object.assign(els[i].style, { transform: `translate(${p.x - w / 2}px, ${p.y - hh / 2}px)`, width: `${w}px`, height: `${hh}px`, visibility: heroP > 0.12 ? 'hidden' : 'visible' })
  })
}

let last = 0
function frame(now) {
  requestAnimationFrame(frame)
  if (now - last < 32 || document.hidden) return
  const dt = Math.min(1, (now - last) / 1000)
  last = now
  const time = reduced ? 4 : now / 1000
  mouse.sx += ((reduced ? 0 : mouse.x - 0.5) - mouse.sx) * 0.07
  mouse.sy += ((reduced ? 0 : mouse.y - 0.5) - mouse.sy) * 0.07
  const v = view(time, dt)
  ascii.render({ scene: state.v, t: time, scroll: world, colors: PALETTES[state.p], mouse: { ...mouse, on: reduced ? 0 : mouse.on }, ...v })
  if (flower && heroP < 1) flower.draw({ time, dt, pointer: mouse.on ? { x: mouse.x * innerWidth, y: mouse.y * innerHeight } : null, fall: v.scene === 'flow' ? 1 : v.under ? v.scatter : 0, colors: PALETTES[state.p], reduced })
  if (v.cam && (v.objects || state.v === 'desk')) placeHots(v.cam, v.objects)
  else $$('.hot').forEach((h) => { h.style.visibility = 'hidden' })
}

mount()
if (ascii) {
  addEventListener('resize', () => { ascii.resize(state.v === 'eye'); flower?.resize(); onScroll() })
  document.fonts.load('700 12px "JetBrains Mono"').finally(() => { ascii.resize(state.v === 'eye'); flower?.resize(); requestAnimationFrame(frame) })
}

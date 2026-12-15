import { useEffect, useRef, useState } from 'react'
import { useLang } from './context/LangContext'
import { categories, projects } from './data/projects'
import { socialLinks } from './data/config'
import { Win } from './components/ui/Win'
import { drawCover } from './covers'

// order of the full wall, the 1st and the 8th card are the big ones
const order = ['babylon', 'highway', 'lighthouse', 'megadig', 'bospa', 'tracker', 'directorscut', 'prebiotic',
  'devops', 'chess', 'apartment', 'galym', 'llmr', 'kernel']
const rank = p => { const i = order.indexOf(p.id); return i < 0 ? order.length : i }
const all = [...projects].sort((a, b) => rank(a) - rank(b))
// card sizes by number of projects, so that every filter closes a 4 (or 2) column grid without holes
const sizes = { 2: ['big', 'big'], 3: ['big', 'wide', 'wide'], 4: ['big', '', '', 'wide'], 5: ['big'], 14: { 0: 'big', 7: 'big' } }
const embed = id => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&playsinline=1&rel=0`
// every project leads somewhere: its own pages, or the profile where work of this kind lives
function linksOf(p, t) {
  const own = [p.itch && [t(p.web ? 'playBrowser' : 'playItch'), p.itch], p.video && ['YouTube', 'https://www.youtube.com/' + (p.wide ? 'watch?v=' : 'shorts/') + p.video], ...(p.links || [])].filter(Boolean)
  if (own.length) return own
  const s = socialLinks.find(x => x.name === (p.cat === '3d' ? 'YouTube' : 'GitHub'))
  return [[s.name + ' · ' + s.handle, s.url]]
}
const label = p => categories.find(c => c.id === p.cat).label

// still picture that comes alive under the cursor, or all the time with `live`
function Cover({ id, live, hot }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    let raf, last = 0, t = .8, on = true
    const draw = () => on && drawCover(canvas, id, t)
    const watch = new ResizeObserver(draw)
    watch.observe(canvas)
    document.fonts.ready.then(draw)
    function tick(now) {
      raf = requestAnimationFrame(tick)
      if (now - last < 70) return
      t += Math.min(.1, (now - last) / 1000)
      last = now
      draw()
    }
    if ((live || hot) && !matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(tick)
    return () => { on = false; watch.disconnect(); cancelAnimationFrame(raf) }
  }, [id, live, hot])
  return <canvas ref={ref} className="cover" aria-hidden="true"/>
}

function Card({ project: p, size, open }) {
  const [hot, setHot] = useState(false)
  return <button className={'card ' + size} onClick={open} onFocus={e => setHot(e.target.matches(':focus-visible'))} onBlur={() => setHot(false)}
    onPointerEnter={e => setHot(e.pointerType === 'mouse')} onPointerLeave={() => setHot(false)}>
    <Cover id={p.id} hot={hot}/>
    <strong>{p.title}<small>{p.video && '▶ '}{label(p)}</small></strong>
  </button>
}

export default function Explorer({ cat, setCat }) {
  const { lang, t } = useLang()
  const dialog = useRef(null)
  const [p, setProject] = useState(null)
  const [frame, setFrame] = useState(0)
  const list = cat === 'all' ? all : projects.filter(x => x.cat === cat)
  const tabs = [{ id: 'all', label: lang === 'ru' ? 'ВСЕ' : 'ALL' }, ...categories]
  // the video opens first unless it is a side story; without a video the cover does
  const frames = !p ? [] : !p.video ? ['cover', ...p.images] : p.videoLast ? [...p.images, 'video'] : ['video', ...p.images]
  const count = frames.length, src = frames[frame]
  const step = d => setFrame(i => (i + d + count) % count)
  const close = () => dialog.current.close()
  function open(item) {
    setProject(item)
    setFrame(0)
    dialog.current.showModal()
  }
  return <section id="projects"><div className="wrap">
    <div className="wall__head">
      <h2>{lang === 'ru' ? 'Проекты' : 'Projects'}</h2>
      <div className="filters">{tabs.map(c => <button key={c.id} aria-pressed={c.id === cat} onClick={() => setCat(c.id)}>
        {c.label}<sup>{c.id === 'all' ? all.length : projects.filter(x => x.cat === c.id).length}</sup></button>)}</div>
    </div>
    <div className="wall">{list.map((item, i) => <Card key={cat + item.id} project={item} size={sizes[list.length]?.[i] || ''} open={() => open(item)}/>)}</div>
    <dialog ref={dialog} aria-label={p?.title} onClose={() => setProject(null)} onClick={e => { if (e.target === dialog.current) close() }}
      onKeyDown={e => { if (count > 1 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) step(e.key === 'ArrowLeft' ? -1 : 1) }}>
      {p && <Win title={p.title} onClose={close}>
        <div className="viewer">
          {src === 'video' ? <iframe className={p.wide ? 'wide' : ''} src={embed(p.video)} title={p.title} allow="autoplay; encrypted-media; fullscreen" allowFullScreen/>
            : src === 'cover' ? <Cover id={p.id} live/>
            : <img key={src} src={src.startsWith('https:') ? src : import.meta.env.BASE_URL + 'projects/' + src} alt={p.title}/>}
          {count > 1 && <div className="frames">
            <button onClick={() => step(-1)} aria-label={lang === 'ru' ? 'Назад' : 'Previous'}>◀</button>
            {frame + 1} / {count}
            <button onClick={() => step(1)} aria-label={lang === 'ru' ? 'Далее' : 'Next'}>▶</button>
          </div>}
        </div>
        <article>
          <small>{label(p)} · {p.year}</small>
          <h3>{p.title}</h3>
          <p>{p[lang]}</p><small>{p.tags.join(' · ')}</small>
          <div className="go">{linksOf(p, t).map(([name, url]) => <a key={url} className="btn" href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}</div>
        </article>
      </Win>}
    </dialog>
  </div></section>
}

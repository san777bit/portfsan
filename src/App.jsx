import { useEffect, useState, useRef } from 'react'
import { LangProvider, useLang } from './context/LangContext'
import { ModalProvider, useModal } from './context/ModalContext'
import ContactModal from './components/ContactModal/ContactModal'
import { Win } from './components/ui/Win'
import { socialLinks, personalInfo, stack } from './data/config'
import { projects } from './data/projects'
import { FLOWERS } from '../design/variants/flower'
import { startScene } from './scene'
import Explorer from './Explorer'

function Iris({ cat }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 56, 30)
      const pixels = ctx.getImageData(0, 0, 56, 30).data
      ref.current.width = 560
      ref.current.height = 540
      ctx.drawImage(img,0,0,560,540)
      ctx.fillStyle = '#210a1099'
      ctx.fillRect(0, 0, 560, 540)
      ctx.font = 'bold 15px monospace'
      for (let i = 0; i < pixels.length; i += 4) {
        const v = (pixels[i] + pixels[i+1] + pixels[i+2]) / 765
        ctx.fillStyle = v > .45 ? '#f5e4dc' : '#ff4057'
        ctx.fillText(' .:+*#%@'[Math.round(v * 7)], i/4 % 56 * 10, (Math.floor(i/224)+1)*18)
      }
    }
    img.src = '/projects/' + (projects.find(p => p.cat === cat).images[0] || 'llmr.svg')
    return () => { img.onload = null }
  }, [cat])
  return <canvas key={cat} ref={ref} width="56" height="30" className="iris" aria-hidden="true"/>
}

function Hero({ choose }) {
  const { lang, t } = useLang()
  const [peek, setPeek] = useState(null)
  return <section className="hero" id="top">
    <div><ul>{socialLinks.map(s => <li key={s.name}><a href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a></li>)}</ul>
      <h1><span>Sanzhar</span><br/><span className="dim">Bidaulet</span></h1>
      <p><span>Creative developer</span><br/><span className="dim">{personalInfo.location[lang]}</span></p>
    </div>
    <canvas className="branch" aria-hidden="true"/>
    {FLOWERS.map(f => <button key={f.cat} className="bloom"
      onPointerEnter={e => e.pointerType === 'mouse' && setPeek(f.cat)} onPointerLeave={() => setPeek(null)}
      onFocus={e => e.target.matches(':focus-visible') && setPeek(f.cat)} onBlur={() => setPeek(null)}
      onClick={() => { setPeek(null); choose(f.cat) }}><em>{f.tag}</em></button>)}
    {peek && <Iris cat={peek}/>}
    <a href="#profile" className="scroll">{t('scroll')}</a>
  </section>
}

function Paint({ choose }) {
  const ref = useRef(null)
  const [ink, setInk] = useState(null)
  const { lang } = useLang()
  function draw(e) {
    const c = ref.current, r = c.getBoundingClientRect(), ctx = c.getContext('2d')
    const x = (e.clientX-r.left)*c.width/r.width, y = (e.clientY-r.top)*c.height/r.height
    if (e.type === 'pointerdown') {
      c.setPointerCapture(e.pointerId)
      ctx.beginPath()
      ctx.moveTo(x, y)
    } else if (!c.hasPointerCapture(e.pointerId)) return
    ctx.strokeStyle = ink
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.lineTo(x+.01, y)
    ctx.stroke()
  }
  return <Win title="apartment.bmp — Paint" className="paint">
    <div className="paper">
      <button onClick={() => choose('3d')}><img src="/projects/blender-apartment.webp" alt="Street Junk Apartment · 3D"/><span>3D ↗</span></button>
      <canvas width="1000" height="800" ref={ref} hidden={!ink} onPointerDown={draw} onPointerMove={draw}/>
    </div>
    <div className="tools">
      <button onClick={() => setInk(null)} aria-pressed={!ink}>↖</button>
      {['#210a10','#681426','#c81735','#ff4057','#d8b4ad','#fff'].map(c => <button key={c} style={{background:c}} aria-label={c} aria-pressed={ink===c} onClick={() => setInk(c)}/>)}
      <button onClick={() => { ref.current.getContext('2d').clearRect(0,0,1000,800); setInk(null) }}>{lang==='ru'?'Очистить':'Clear'}</button>
    </div>
    <small>{lang==='ru'?'Выбери цвет и рисуй поверх комнаты':'Pick a colour to draw on the room'}</small>
  </Win>
}

function Profile({ choose }) {
  const { lang, t } = useLang()
  const drag = useRef(null)
  const desk = useRef(null)
  useEffect(() => {
    const reset = () => desk.current.querySelectorAll('.win').forEach(w => w.style.translate = '')
    window.addEventListener('resize',reset)
    return () => window.removeEventListener('resize',reset)
  }, [])
  function start(e) {
    const w = e.target.closest('.win')
    if (!w) return
    desk.current.querySelectorAll('.win').forEach(el => el.classList.toggle('front',el===w))
    if (!e.target.closest('.win__bar') || innerWidth <= 800) return
    const r = w.getBoundingClientRect()
    const [x,y] = w.style.translate.split(' ').map(parseFloat)
    drag.current = {w,r,x:x||0,y:y||0,sx:e.clientX,sy:e.clientY}
    desk.current.setPointerCapture(e.pointerId)
  }
  function move(e) {
    if (!drag.current || !desk.current.hasPointerCapture(e.pointerId)) return
    const {w,r,x,y,sx,sy} = drag.current
    const box = desk.current.getBoundingClientRect()
    const dx = Math.max(8-r.left, Math.min(innerWidth-r.right-20,e.clientX-sx))
    const dy = Math.max(box.top-r.top-40, Math.min(box.bottom-r.bottom+40,e.clientY-sy))
    w.style.translate = (x+dx)+'px '+(y+dy)+'px'
  }
  return <section id="profile">
    <canvas className="sprig" aria-hidden="true"/>
    <div className="wrap desktop" ref={desk} onPointerDown={start} onPointerMove={move} onLostPointerCapture={() => drag.current=null}>
      <Paint choose={choose}/>
      <Win title="about.txt — Notepad" className="about front">
        <h3>{personalInfo.fullName[lang]}</h3><p>{t('aboutText')}</p><small>{t('eduText')}</small>
      </Win>
      <Win title="stack.exe" className="stack">{stack.map(g => <p key={g.group}><b>{g.group}</b>{g.items.map(item=>item === 'статистика / stats' ? (lang==='ru'?'статистика':'stats') : item).join(' · ')}</p>)}</Win>
    </div>
  </section>
}

function Portfolio() {
  const {lang,t,toggle} = useLang()
  const {openModal} = useModal()
  const [cat,setCat] = useState('web')
  const [time,setTime] = useState(new Date())
  useEffect(startScene, [])
  useEffect(() => {
    const id = setInterval(()=>setTime(new Date()),15000)
    return ()=>clearInterval(id)
  },[])
  function choose(id) {
    setCat(id)
    document.getElementById('projects').scrollIntoView()
  }
  return <div className="v-eye">
    <canvas id="scene" aria-hidden="true"/>
    <main>
      <Hero choose={choose}/>
      <Profile choose={choose}/>
      <Explorer key={cat} cat={cat} setCat={setCat}/>
      <section id="contacts">
        <canvas className="garden" aria-hidden="true"/>
        <canvas className="garden mirror" aria-hidden="true"/>
        <div><h2>Let's connect</h2>
          <Win title="san777bit — Mail">
            {socialLinks.map(s => <p key={s.name}>{s.name}<a href={s.url} target="_blank" rel="noreferrer">{s.handle} ↗</a></p>)}
            <button className="btn" onClick={openModal}>✉ {t('write')}</button>
          </Win>
        </div>
      </section>
    </main>
    <nav className="taskbar">
      <a href="#top">Start</a>
      {['profile','projects','contacts'].map(id => <a key={id} href={'#'+id}>{t(id).replace(/[/.]/g,'').trim().toLowerCase()}</a>)}
      <button onClick={toggle}>{lang==='ru'?'EN':'RU'}</button>
      <time>{time.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}</time>
    </nav>
    <ContactModal/>
  </div>
}

export default function App() {
  return <LangProvider><ModalProvider><Portfolio/></ModalProvider></LangProvider>
}

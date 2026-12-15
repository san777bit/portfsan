import { useRef, useState, useEffect } from 'react'
import { useLang } from './context/LangContext'
import { categories, projects } from './data/projects'
import { Win } from './components/ui/Win'

function image(p, index = 0) {
  const path = p.images[index] || p.id + '.svg'
  return path.startsWith('https:') ? path : '/projects/' + path
}

function Preview({ project:p, index = 0 }) {
  const [failed,setFailed] = useState(false)
  return failed ? <span className="offline">{p.title}</span> :
    <img src={image(p,index)} alt={p.title} loading="lazy" onError={()=>setFailed(true)}/>
}

export default function Explorer({ cat, setCat }) {
  const {lang,t} = useLang()
  const list = projects.filter(p => p.cat === cat)
  const [selected, select] = useState(0)
  const [frame, setFrame] = useState(0)
  const [playing,play] = useState(false)
  const dialog = useRef(null)
  const p = list[selected]
  const count = p.images.length
  const title = categories.find(c=>c.id===cat).file
  const step = delta => setFrame(i => (i+delta+count)%count)
  useEffect(() => {
    if (!playing || count < 2 || cat !== 'game' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(()=>setFrame(i=>(i+1)%count),1400)
    return ()=>clearInterval(timer)
  },[playing,count,cat])
  const controls = count > 1 && <div className="frames">
    <button onClick={()=>step(-1)} aria-label={lang==='ru'?'Назад':'Previous'}>◀</button>
    {frame+1} / {count}
    <button onClick={()=>step(1)} aria-label={lang==='ru'?'Далее':'Next'}>▶</button>
  </div>
  return <section id="projects"><div className="wrap">
    <h2>{t('projects').replace(/[/.]/g,'').trim().toLowerCase()}</h2>
    <Win title={'C:\\PORTFOLIO\\'+title} className="explorer">
      <div className="folders">{categories.map(c=><button key={c.id} aria-pressed={c.id===cat}
        onClick={()=>setCat(c.id)}><i/>{c.label}</button>)}</div>
      <div className={'viewer '+cat}>
        {cat==='web' && <div className="address">◀　▶　│　{p.title}</div>}
        <button className="zoom" onMouseEnter={()=>play(!dialog.current.open)} onMouseLeave={()=>play(false)}
          onClick={()=>{play(false);dialog.current.showModal()}}>
          <Preview key={p.id+frame} project={p} index={frame}/><span>⤢</span>
        </button>
        {controls}
      </div>
      <article aria-live="polite">
        <small>{String(selected+1).padStart(2,'0')} / {String(list.length).padStart(2,'0')}　·　{p.year}</small>
        <h3>{p.title}</h3>
        <p>{p[lang]}</p><small>{p.tags.join(' · ')}</small>
        {p.itch && <a className="btn" href={p.itch} target="_blank" rel="noreferrer">{t(p.web?'playBrowser':'playItch')} ↗</a>}
        {['soup','galym'].includes(p.id) && <a className="btn" href={'https://'+p.title} target="_blank" rel="noreferrer">{p.title} ↗</a>}
      </article>
      <div className="strip">{list.map((item,i)=><button key={item.id} aria-pressed={selected===i}
        onClick={()=>{select(i);setFrame(0)}}><Preview project={item}/><span>{item.title}</span></button>)}</div>
    </Win>
    <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
      onKeyDown={e=>{if(count>1 && ['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1)}}>
      <button className="dismiss" onClick={()=>dialog.current.close()}>{t('close')} ×</button>
      <Preview key={p.id+frame} project={p} index={frame}/>{controls}
    </dialog>
  </div></section>
}

import { useEffect, useState } from 'react'
import { LangProvider, useLang } from './context/LangContext'
import { ModalProvider, useModal } from './context/ModalContext'
import ContactModal from './components/ContactModal/ContactModal'
import { socialLinks, personalInfo, stack } from './data/config'
import icons from './data/icons.json'
import { startScene } from './scene'
import Explorer from './Explorer'
import Portrait from './Portrait'

function Hero() {
  const { lang, t } = useLang()
  return <section className="hero" id="top">
    <div><ul>{socialLinks.map(s => <li key={s.name}><a href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a></li>)}</ul>
      <h1><span>Sanzhar</span><br/><span className="dim">Bidaulet</span></h1>
      <p><span>{t('role')}</span><br/><span className="dim">{personalInfo.location[lang]}</span></p>
    </div>
  </section>
}

function Profile() {
  const { lang, t } = useLang()
  return <section id="profile">
    <div className="wrap bio">
      <div className="about">
        <h2>{personalInfo.fullName[lang]}</h2>
        <p>{t('aboutText')}</p>
        <small>{t('eduText')}</small>
      </div>
      <Portrait label={personalInfo.fullName[lang]}/>
      <dl className="stack">{stack.map(g => <div key={g.group}><dt>{g.group}</dt>
        {g.items.map(([name, icon]) => <dd key={name}><svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={icons[icon]}/></svg>{name}</dd>)}</div>)}</dl>
    </div>
  </section>
}

function Portfolio() {
  const {lang,t,toggle} = useLang()
  const {openModal} = useModal()
  const [cat,setCat] = useState('all')
  const [time,setTime] = useState(new Date())
  useEffect(startScene, [])
  useEffect(() => {
    const id = setInterval(()=>setTime(new Date()),15000)
    return ()=>clearInterval(id)
  },[])
  return <div className="v-eye">
    <canvas id="scene" aria-hidden="true"/>
    <main>
      <Hero/>
      <Profile/>
      <Explorer cat={cat} setCat={setCat}/>
      <section id="contacts">
        <div className="wrap">
          <h2>{t('connect')}</h2>
          <p className="open">{t('available')}</p>
          <ul className="links">
            {socialLinks.map(s => <li key={s.name}><a href={s.url} target="_blank" rel="noreferrer"><b>{s.name}</b><span>{s.handle} ↗</span></a></li>)}
            <li><button onClick={openModal}><b>{t('write')}</b><span>✉</span></button></li>
          </ul>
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

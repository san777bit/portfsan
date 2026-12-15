import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../context/LangContext'
import { categories, projects } from '../../data/projects'
import { itchProfile } from '../../data/config'
import { Win, Sel } from '../ui/Win'
import './Projects.css'

const src = (img) => (img.startsWith('http') ? img : `/projects/${img}`)
const initials = (title) => title.replace(/[^A-Za-zА-Яа-я0-9 ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

/* ---------- itch.io dial-up bridge ---------- */
function Bridge({ count }) {
  const { t } = useLang()
  const ref = useRef(null)
  const [state, setState] = useState('idle') // idle | dial | ok

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      setState('dial')
      setTimeout(() => setState('ok'), 1800)
    }, { threshold: 0.6 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={`bridge bridge--${state}`}>
      <div className="bridge__pcs" aria-hidden="true">
        <span className="bridge__pc">▣</span>
        <span className="bridge__wire"><i /><i /><i /><i /><i /></span>
        <span className="bridge__pc bridge__pc--far">itch</span>
      </div>
      <div className="bridge__info">
        <div className="bridge__status" role="status">
          {state === 'ok' ? `${t('bridgeOk')}: ${count}` : `${t('bridgeDial')}...`}
        </div>
        <div className="bridge__bar" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
        </div>
      </div>
      <a className="btn98 bridge__btn" href={itchProfile} target="_blank" rel="noreferrer">
        {t('bridgeBtn')} ↗
      </a>
    </div>
  )
}

/* ---------- cover (collapsed) ---------- */
function Cover({ p }) {
  if (!p.images.length) {
    return (
      <div className="pc__cover pc__cover--gen" aria-hidden="true">
        <span>{initials(p.title)}</span>
      </div>
    )
  }
  return (
    <div className="pc__cover">
      <img src={src(p.images[0])} alt="" loading="lazy" decoding="async" />
    </div>
  )
}

/* ---------- expanded window ---------- */
function Expanded({ p, onClose }) {
  const { t, lang } = useLang()
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="pc-open" ref={ref}>
      <Win title={`${p.title}.exe`} onClose={onClose} className="pc-open__win" bodyClass="pc-open__body">
        <div className="pc-open__media">
          {playing && p.playUrl ? (
            <iframe src={p.playUrl} title={p.title} allow="autoplay; fullscreen; gamepad" />
          ) : p.images.length ? (
            <img key={i} src={src(p.images[i])} alt={`${p.title} ${i + 1}`} decoding="async" />
          ) : (
            <div className="pc__cover--gen pc-open__gen" aria-hidden="true"><span>{initials(p.title)}</span></div>
          )}
          {p.images.length > 1 && (
            <div className="pc-open__thumbs">
              {p.images.map((img, k) => (
                <button key={img} type="button" className={k === i ? 'is-on' : ''} onClick={() => setI(k)} aria-label={`${p.title} ${k + 1}`}>
                  <img src={src(img)} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pc-open__info">
          {p.tagline && <p className="pc-open__tagline">{p.tagline[lang]}</p>}
          <p className="pc-open__desc">{p[lang]}</p>

          <dl className="pc-open__meta">
            {p.genre && <><dt>{t('metaGenre')}</dt><dd>{p.genre}{p.web ? ` · ${t('metaWeb')}` : ''}</dd></>}
            <dt>{t('metaYear')}</dt><dd>{p.year}</dd>
            <dt>{t('metaStack')}</dt><dd>{p.tags.join(', ')}</dd>
          </dl>

          <div className="pc-open__actions">
            {p.itch && (
              <a className="btn98 btn98--accent" href={p.itch} target="_blank" rel="noreferrer">
                {p.web ? t('playBrowser') : t('playItch')} ↗
              </a>
            )}
            {p.playUrl && !playing && (
              <button type="button" className="btn98" onClick={() => setPlaying(true)}>{t('play')}</button>
            )}
            <button type="button" className="btn98" onClick={onClose}>{t('collapse')}</button>
          </div>
        </div>
      </Win>
    </div>
  )
}

export default function Projects() {
  const { t } = useLang()
  const [cat, setCat] = useState('web')
  const [openId, setOpenId] = useState(null)
  const list = projects.filter((p) => p.cat === cat)
  const current = categories.find((c) => c.id === cat)
  const itchCount = projects.filter((p) => p.itch).length

  const pick = (id) => { setCat(id); setOpenId(null) }

  return (
    <section className="projects" id="projects">
      <h2 className="sec-title">{t('projects')}</h2>

      <div className="tabs" role="tablist" aria-label="Categories">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            id={`tab-${c.id}`}
            aria-selected={cat === c.id}
            aria-controls="projects-panel"
            className={`tabs__tab ${cat === c.id ? 'is-on' : ''}`}
            onClick={() => pick(c.id)}
          >
            <span className="tabs__label">{c.label}</span>
            <span className="tabs__n">{projects.filter((p) => p.cat === c.id).length}</span>
          </button>
        ))}
      </div>

      <Win title={`C:\\PORTFOLIO\\${current.file}`} className="explorer" menu={['File', 'Edit', 'View', 'Help']}>
        <div id="projects-panel" role="tabpanel" aria-labelledby={`tab-${cat}`} className="explorer__grid">
          {cat === 'game' && <Bridge count={itchCount} />}

          {list.map((p) =>
            openId === p.id ? (
              <Expanded key={p.id} p={p} onClose={() => setOpenId(null)} />
            ) : (
              <Sel key={p.id} hover tag={p.tags[0]} as="article" className="pc">
                <button type="button" className="pc__hit" onClick={() => setOpenId(p.id)} aria-expanded="false">
                  <Cover p={p} />
                  <span className="pc__badges">
                    {p.web && <span className="pc__badge pc__badge--play">PLAY</span>}
                    {p.itch && <span className="pc__badge">itch.io</span>}
                    {p.images.length > 1 && <span className="pc__badge">{p.images.length} img</span>}
                  </span>
                  <span className="pc__foot">
                    <span className="pc__title">{p.title}</span>
                    <span className="pc__sub">
                      <span>{p.genre || p.tags.slice(0, 2).join(' · ')}</span>
                      <span className="pc__open">{t('open')}</span>
                    </span>
                  </span>
                </button>
              </Sel>
            )
          )}
        </div>
        <div className="explorer__status">
          <span>{list.length} {t('files')}</span>
          <span>{current.label}</span>
        </div>
      </Win>
    </section>
  )
}

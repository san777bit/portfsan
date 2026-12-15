import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../context/LangContext'
import { useModal } from '../../context/ModalContext'
import { socialLinks } from '../../data/config'
import { drawScene, PHONE } from './dither'
import './Call.css'

export default function Call() {
  const { t } = useLang()
  const { openModal } = useModal()
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const [declined, setDeclined] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    let last = 0
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      const aspect = width / height
      if (!width || Math.abs(aspect - last) < 0.05) return
      last = aspect
      drawScene(canvasRef.current, aspect)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <section className="call" id="contacts" ref={sectionRef} style={{ '--px': PHONE.x, '--py': PHONE.y }}>
      <canvas ref={canvasRef} className="call__bg" aria-hidden="true" />

      <h2 className="call__title">
        <span className="sr-only">{t('contacts')}</span>
        <span className="call__check">{t('check')}<i aria-hidden="true" /></span>
        <span className="call__mail">{t('yourMail')}<i aria-hidden="true" /></span>
      </h2>

      <div className="call__dialog" role="group" aria-label={t('calling')}>
        <div className="call__who">{t('calling')}</div>
        {declined ? (
          <p className="call__declined" role="status">{t('declined')}</p>
        ) : (
          <>
            <button type="button" className="call__opt is-on" onClick={openModal}>▸ {t('answer')}</button>
            <button type="button" className="call__opt" onClick={() => setDeclined(true)}>▸ {t('decline')}</button>
          </>
        )}
      </div>

      <div className="call__rings" aria-hidden="true">
        <svg viewBox="0 0 100 100" shapeRendering="crispEdges">
          <circle cx="50" cy="50" r="16" />
          <circle cx="50" cy="50" r="30" />
          <circle cx="50" cy="50" r="46" />
        </svg>
      </div>

      <svg className="call__cursor" viewBox="0 0 20 28" aria-hidden="true">
        <path d="M1 1v21l5-5 4 9 4-2-4-9h7z" fill="#fff" stroke="#000" strokeWidth="1.5" />
      </svg>

      <div className="call__start">
        <button type="button" className="call__startbtn" onClick={openModal}>{t('start')}</button>
        <span className="call__hint">{t('write')}</span>
      </div>

      <ul className="call__links">
        {socialLinks.map((s) => (
          <li key={s.name}>
            <a href={s.url} target="_blank" rel="noreferrer">
              <b>{s.name}</b> {s.handle}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

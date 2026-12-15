import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../context/LangContext'
import { personalInfo } from '../../data/config'

import './Hero.css'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function Hero() {
  const { t, lang } = useLang()
  const canvasRef = useRef(null)
  const [mode, setMode] = useState('loading') // loading | 3d | fallback

  useEffect(() => {
    if (!hasWebGL()) { setMode('fallback'); return }
    let dispose = null
    let cancelled = false
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fontReady = document.fonts?.load("900 300px Unbounded").catch(() => null)
    Promise.all([import('./chromeScene.js'), fontReady])
      .then(([{ mountChromeScene }]) => {
        if (cancelled) return
        dispose = mountChromeScene(canvasRef.current, { reducedMotion })
        setMode('3d')
      })
      .catch(() => setMode('fallback'))
    return () => { cancelled = true; dispose?.() }
  }, [])

  return (
    <section className="hero" id="hero">
      <div className="hero__blob halftone" aria-hidden="true" />

      <canvas ref={canvasRef} className={`hero__canvas ${mode === '3d' ? 'is-on' : ''}`} aria-hidden="true" />
      {mode === 'fallback' && <div className="hero__fallback" aria-hidden="true">PORTFOLIO</div>}
      <h1 className="sr-only">{personalInfo.fullName[lang]}: Portfolio</h1>

      {/* top-left sticker */}
      <div className="hero__sticker">
        <div className="hero__icons" aria-hidden="true">
          <span>{'</>'}</span><span>◆</span><span>▶</span><span>☺</span>
        </div>
        <div className="hero__role">{t('role')}</div>
        <div className="hero__big">{t('sticker')}<sup>®</sup></div>
        <div className="hero__fine">
          <span>100%<br />HANDMADE</span>
          <span>♻</span>
          <span>NO<br />TEMPLATES</span>
        </div>
      </div>

      {/* left column: barcode + vertical text */}
      <div className="hero__left" aria-hidden="true">
        <div className="hero__vertical">{t('oneOfAKind')}</div>
      </div>
      <div className="hero__name">{personalInfo.fullName[lang]}</div>

      {/* right column: tech text */}
      <div className="hero__right" aria-hidden="true">
        <div className="hero__tech">
          {personalInfo.studio}™<br />
          S.A.N. — LIMITED<br />
          WEB + 3D + GAME DEV<br />
          WORLDWIDE © 2026
        </div>
        <svg className="hero__globe" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="32" cy="32" r="28" />
          <ellipse cx="32" cy="32" rx="12" ry="28" />
          <path d="M4 32h56M8 18h48M8 46h48" />
          <text x="32" y="36" textAnchor="middle" fontSize="11" fill="currentColor" stroke="none" fontFamily="monospace" fontWeight="700">WWW</text>
        </svg>
        <div className="hero__nd">
          <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M18 20h28l-3 34H21z M14 20h36 M26 20v-5h12v5" />
            <path d="M6 6l52 52M58 6L6 58" />
          </svg>
          <span>NON-DISPOSABLE</span>
        </div>
      </div>

      <div className="hero__bottom">
        <p className="hero__lead">{t('heroLead')}</p>
        <a className="hero__scroll" href="#profile">{t('scroll')}</a>
      </div>
    </section>
  )
}

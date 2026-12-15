import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../context/LangContext'
import { useModal } from '../../context/ModalContext'
import { socialLinks } from '../../data/config'
import './Taskbar.css'

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return <time>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
}

export default function Taskbar() {
  const { t, lang, toggle } = useLang()
  const { openModal } = useModal()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!menuRef.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  const links = [
    { href: '#profile', label: t('profile').replace(/[/.]/g, '').trim() },
    { href: '#projects', label: t('projects').replace(/[/.]/g, '').trim() },
    { href: '#contacts', label: t('contacts').replace(/[/.]/g, '').trim() },
  ]

  return (
    <nav className="taskbar" aria-label="Main">
      <div className="taskbar__startwrap" ref={menuRef}>
        <button
          type="button"
          className={`taskbar__start ${open ? 'is-on' : ''}`}
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="taskbar__logo" aria-hidden="true"><i /><i /><i /><i /></span>
          {t('start')}
        </button>
        {open && (
          <div className="startmenu" role="menu">
            <div className="startmenu__side" aria-hidden="true">SAN<b>777</b></div>
            <ul>
              {links.map((l) => (
                <li key={l.href}><a role="menuitem" href={l.href} onClick={() => setOpen(false)}>{l.label}</a></li>
              ))}
              {socialLinks.map((s) => (
                <li key={s.name}><a role="menuitem" href={s.url} target="_blank" rel="noreferrer">{s.name}</a></li>
              ))}
              <li className="startmenu__sep" role="separator" />
              <li><button type="button" role="menuitem" onClick={() => { setOpen(false); openModal() }}>{t('write')}…</button></li>
              <li><a role="menuitem" href="#hero" onClick={() => setOpen(false)}>{t('totop')}</a></li>
            </ul>
          </div>
        )}
      </div>

      <div className="taskbar__tasks">
        {links.map((l) => <a key={l.href} className="taskbar__task" href={l.href}>{l.label}</a>)}
      </div>

      <div className="taskbar__tray">
        <button type="button" className="taskbar__lang" onClick={toggle} aria-label="Switch language">
          {lang.toUpperCase()}
        </button>
        <Clock />
      </div>
    </nav>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useModal } from '../../context/ModalContext'
import { useLang } from '../../context/LangContext'
import { socialLinks } from '../../data/config'
import { Win } from '../ui/Win'
import './ContactModal.css'

const telegram = socialLinks.find((s) => s.name === 'Telegram')

// No backend: the form opens a Telegram chat with the message already typed in.
export default function ContactModal() {
  const { isOpen, closeModal } = useModal()
  const { t } = useLang()
  const [name, setName] = useState('')
  const [task, setTask] = useState('')
  const [sent, setSent] = useState(false)
  const nameRef = useRef(null)

  const text = [name.trim(), task.trim()].filter(Boolean).join('\n\n')
  const href = `${telegram.url}?text=${encodeURIComponent(text)}`

  useEffect(() => {
    if (!isOpen) return
    setSent(false)
    document.body.style.overflow = 'hidden'
    nameRef.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') closeModal() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  if (!isOpen) return null

  const submit = (e) => {
    e.preventDefault()
    window.open(href, '_blank', 'noopener')
    setSent(true)
  }

  return (
    <div className="cm-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
      <div role="dialog" aria-modal="true" aria-label={t('modalTitle')} className="cm-wrap">
        <Win title={`${t('modalLabel')} - Mail`} onClose={closeModal} className="cm-win">
          {sent ? (
            <div className="cm-success">
              <div className="cm-icon" aria-hidden="true">✉</div>
              <div role="status">
                <h3>{t('sent')}</h3>
                <p>{t('sentText')} <a href={href} target="_blank" rel="noreferrer">{telegram.handle}</a></p>
              </div>
              <button type="button" className="btn98" onClick={closeModal}>OK</button>
            </div>
          ) : (
            <form className="cm-form" onSubmit={submit}>
              <h2 className="cm-title">{t('modalTitle')}</h2>

              <label className="cm-row" htmlFor="cm-name">
                <span>{t('name')}:</span>
                <input ref={nameRef} id="cm-name" type="text" className="field98"
                  placeholder={t('namePh')} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
              </label>

              <label className="cm-row cm-row--col" htmlFor="cm-task">
                <span>{t('task')}:</span>
                <textarea id="cm-task" className="field98" rows={5} required
                  placeholder={t('taskPh')} value={task} onChange={(e) => setTask(e.target.value)} maxLength={1500} />
              </label>

              <div className="cm-actions">
                <button type="submit" className="btn98">{t('send')}</button>
                <button type="button" className="btn98" onClick={closeModal}>{t('close')}</button>
              </div>
            </form>
          )}
        </Win>
      </div>
    </div>
  )
}

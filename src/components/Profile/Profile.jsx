import { useLang } from '../../context/LangContext'
import { personalInfo, stack } from '../../data/config'
import { Win, Sel, Barcode } from '../ui/Win'
import './Profile.css'

const TOOLS = ['✂', '⬚', '⌫', '◐', '✎', '⌖', '✏', '▲', 'A', '╲', '∿', '▭', '⬠', '◯', '▢', '⬭']
const PALETTE = ['#000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080',
  '#fff', '#c0c0c0', '#f00', '#ff0', '#0f0', '#0ff', '#00f', '#f0f']

export default function Profile() {
  const { t, lang } = useLang()

  return (
    <section className="profile" id="profile">
      <h2 className="sec-title">{t('profile')}</h2>

      <div className="profile__grid">
        <div className="profile__left">
          <Win title="untitled - Paint" className="paint" menu={['File', 'Edit', 'View', 'Image', 'Colors', 'Help']} bodyClass="paint__body">
            <div className="paint__tools" aria-hidden="true">
              {TOOLS.map((g, i) => <span key={i} className={i === 1 ? 'is-on' : ''}>{g}</span>)}
            </div>
            <div className="paint__canvas">
              <img src="/projects/blender-apartment.webp" alt="Street Junk Apartment, Blender render" width="960" height="960" loading="lazy" decoding="async" />
              <Sel tag="Developer" className="paint__sel" aria-hidden="true" />
            </div>
            <div className="paint__palette" aria-hidden="true">
              <span className="paint__cur"><i /><i /></span>
              {PALETTE.map((c) => <span key={c} style={{ background: c }} />)}
            </div>
          </Win>

          <Sel className="profile__personal">
            <h3 className="profile__h">{t('personal')}</h3>
            <ul className="profile__list">
              {t('personalList').map((s) => <li key={s}>{s}</li>)}
            </ul>
          </Sel>
        </div>

        <div className="profile__right">
          <h3 className="profile__h">{t('about')}</h3>
          <Sel className="profile__about">
            <div className="profile__name">{personalInfo.fullName[lang]}</div>
            <p>{t('aboutText')}</p>
            {personalInfo.availableForWork && (
              <div className="profile__status"><i /> {t('available')} · {personalInfo.location[lang]}</div>
            )}
          </Sel>

          <h3 className="profile__h">{t('stack')}</h3>
          <div className="profile__stack">
            {stack.map((g) => (
              <div key={g.group}>
                <div className="profile__group">{g.group}</div>
                <ul className="profile__list">
                  {g.items.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
            ))}
          </div>

          <h3 className="profile__h">{t('education')}</h3>
          <p>{t('eduText')}</p>

          <Barcode className="profile__barcode" seed={3} bars={70} />
        </div>
      </div>
    </section>
  )
}

import { createContext, useContext, useEffect, useState } from 'react'
import { dict } from '../data/i18n'

const LangContext = createContext(null)

function initialLang() {
  const saved = localStorage.getItem('lang')
  if (saved === 'ru' || saved === 'en') return saved
  return navigator.language?.startsWith('ru') ? 'ru' : 'en'
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initialLang)

  useEffect(() => {
    localStorage.setItem('lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  const t = (key) => dict[lang][key] ?? key
  const toggle = () => setLang((l) => (l === 'ru' ? 'en' : 'ru'))

  return (
    <LangContext.Provider value={{ lang, t, toggle }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}

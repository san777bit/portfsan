import { lazy, Suspense } from 'react'
import Hero from './components/Hero/Hero'
import Profile from './components/Profile/Profile'
import Projects from './components/Projects/Projects'
import Call from './components/Call/Call'
import Taskbar from './components/Taskbar/Taskbar'
import { ModalProvider } from './context/ModalContext'
import { LangProvider } from './context/LangContext'

const ContactModal = lazy(() => import('./components/ContactModal/ContactModal'))

export default function App() {
  return (
    <LangProvider>
      <ModalProvider>
        <main>
          <Hero />
          <Profile />
          <Projects />
          <Call />
        </main>
        <Taskbar />
        <Suspense fallback={null}>
          <ContactModal />
        </Suspense>
      </ModalProvider>
    </LangProvider>
  )
}

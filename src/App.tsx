import { useState } from 'react'
import { ContentProvider } from './context/ContentContext'
import Experience from './components/three/Experience'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import LoadingScreen from './components/layout/LoadingScreen'
import Hero from './components/sections/Hero'
import About from './components/sections/About'
import Skills from './components/sections/Skills'
import Projects from './components/sections/Projects'
import Process from './components/sections/Process'
import Contact from './components/sections/Contact'
import { useScrollProgress } from './hooks/useScrollProgress'

function PortfolioShell() {
  const [ready, setReady] = useState(false)
  useScrollProgress()
  return (
    <>
      <Experience onReady={() => setReady(true)} />
      <LoadingScreen done={ready} />
      <Navbar />
      <main>
        <Hero ready={ready} />
        <About />
        <Skills />
        <Projects />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <ContentProvider>
      <PortfolioShell />
    </ContentProvider>
  )
}

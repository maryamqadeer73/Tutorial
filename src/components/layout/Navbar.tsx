import { useEffect, useState } from 'react'
import { usePortfolioContent } from '../../context/ContentContext'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export default function Navbar() {
  const { data } = usePortfolioContent()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const reduced = useReducedMotion()

  const navItems = data.navigation.filter((item) => item.enabled)

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    navItems.forEach((item) => {
      if (item.href.startsWith('#')) {
        const el = document.getElementById(item.href.slice(1))
        if (el) io.observe(el)
      }
    })
    return () => io.disconnect()
  }, [navItems])

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const go = (e: React.MouseEvent, href: string) => {
    setOpen(false)
    if (href.startsWith('#')) {
      e.preventDefault()
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    }
  }

  const brand = data.settings.brandName || 'DEV/FOLIO'
  const slashIdx = brand.indexOf('/')

  return (
    <header className="nav">
      <a href="#home" className="logo" onClick={(e) => go(e, '#home')} aria-label="Go to top">
        {slashIdx >= 0 ? (
          <>
            {brand.slice(0, slashIdx)}
            <b>/</b>
            {brand.slice(slashIdx + 1)}
          </>
        ) : (
          brand
        )}
      </a>
      <button
        className="burger"
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>
      <nav id="menu" className={open ? 'open' : ''} aria-label="Primary">
        <ul>
          {navItems.map((item) => {
            const targetId = item.href.startsWith('#') ? item.href.slice(1) : ''
            const isCurrent = targetId !== '' && active === targetId
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                  className={isCurrent ? 'on' : ''}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(e) => go(e, item.href)}
                >
                  {item.label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}

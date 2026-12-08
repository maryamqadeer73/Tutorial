import { useEffect, useState } from 'react'
import { NAV } from '../../data/content'
import { useReducedMotion } from '../../hooks/useReducedMotion'
const id = (n: string) => n.toLowerCase()
export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const reduced = useReducedMotion()
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    NAV.forEach(n => { const el = document.getElementById(id(n)); el && io.observe(el) })
    return () => io.disconnect()
  }, [])
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [])
  const go = (e: React.MouseEvent, n: string) => {
    e.preventDefault(); setOpen(false)
    document.getElementById(id(n))?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }
  return (
    <header className="nav">
      <a href="#home" className="logo" onClick={e => go(e, 'Home')} aria-label="Go to top">DEV<b>/</b>FOLIO</a>
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}><span /><span /></button>
      <nav id="menu" className={open ? 'open' : ''} aria-label="Primary">
        <ul>{NAV.map(n => <li key={n}><a href={`#${id(n)}`} className={active === id(n) ? 'on' : ''} aria-current={active === id(n) ? 'page' : undefined} onClick={e => go(e, n)}>{n}</a></li>)}</ul>
      </nav>
    </header>
  )
}

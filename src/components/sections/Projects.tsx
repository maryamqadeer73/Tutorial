import { useEffect, useRef, useState } from 'react'
import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'
import ProjectCard from '../ui/ProjectCard'
import { PROJECTS } from '../../data/content'
export default function Projects() {
  const [open, setOpen] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (open === null) return
    closeRef.current?.focus()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; opener.current?.focus() }
  }, [open])
  const p = open !== null ? PROJECTS[open] : null
  return (
    <section id="projects" className="sec">
      <SectionLabel index="03">Projects</SectionLabel>
      <AnimatedText className="h2" text="Selected Experiments." />
      <p className="muted note">Three fictional concept projects built to demonstrate approach and technique.</p>
      <div className="grid3">{PROJECTS.map((x, i) => <ProjectCard key={x.id} p={x} i={i} onOpen={() => { opener.current = document.activeElement as HTMLElement; setOpen(i) }} />)}</div>
      {p && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="panel" role="dialog" aria-modal="true" aria-labelledby="pt" onClick={e => e.stopPropagation()}>
            <p className="tag">Concept project</p>
            <h3 id="pt">{p.name} <span className="muted">{p.tagline}</span></h3>
            <p>{p.detail}</p>
            <ul className="stack">{p.stack.map(s => <li key={s}>{s}</li>)}</ul>
            <p className="muted">No live site exists for this concept.</p>
            <button ref={closeRef} className="btn" onClick={() => setOpen(null)}>Close</button>
          </div>
        </div>
      )}
    </section>
  )
}

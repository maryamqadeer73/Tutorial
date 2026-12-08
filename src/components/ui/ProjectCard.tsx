import { lazy, Suspense, useState } from 'react'
const ProjectScene = lazy(() => import('../three/ProjectScene'))
type P = { id: string; name: string; tagline: string; category: string; desc: string }
export default function ProjectCard({ p, i, onOpen }: { p: P; i: number; onOpen: () => void }) {
  const [hover, setHover] = useState(false)
  return (
    <article className="pcard" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="pview"><Suspense fallback={null}><ProjectScene kind={i} hover={hover} /></Suspense><span className="tag">Concept project</span></div>
      <div className="pbody">
        <p className="muted">{p.category}</p>
        <h3>{p.name}</h3><p className="ptag">{p.tagline}</p><p className="muted">{p.desc}</p>
        <button className="btn ghost" onClick={onOpen} aria-haspopup="dialog">View project</button>
      </div>
    </article>
  )
}

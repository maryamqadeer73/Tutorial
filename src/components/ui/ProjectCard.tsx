import { lazy, Suspense, useState } from 'react'
import type { ProjectItem } from '../../types/cms'

const ProjectScene = lazy(() => import('../three/ProjectScene'))

export default function ProjectCard({ p, i, onOpen }: { p: ProjectItem; i: number; onOpen: () => void }) {
  const [hover, setHover] = useState(false)

  return (
    <article
      className="pcard"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div className="pview">
        {p.cover_image_url ? (
          <img
            src={p.cover_image_url}
            alt={p.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <Suspense fallback={null}>
            <ProjectScene kind={i} hover={hover} />
          </Suspense>
        )}
        <span className="tag">{p.badge_text || (p.featured ? 'Featured' : 'Concept project')}</span>
      </div>
      <div className="pbody">
        <p className="muted">{p.category}</p>
        <h3>{p.name}</h3>
        <p className="ptag">{p.tagline}</p>
        <p className="muted">{p.short_desc}</p>
        <button className="btn ghost" onClick={onOpen} aria-haspopup="dialog">
          View project
        </button>
      </div>
    </article>
  )
}

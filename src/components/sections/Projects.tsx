import { useEffect, useRef, useState } from 'react'
import { usePortfolioContent } from '../../context/ContentContext'
import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'
import ProjectCard from '../ui/ProjectCard'

export default function Projects() {
  const { data } = usePortfolioContent()
  const [open, setOpen] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  const projects = data.projects.filter((p) => p.published)

  useEffect(() => {
    if (open === null) return
    closeRef.current?.focus()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = ''
      opener.current?.focus()
    }
  }, [open])

  const p = open !== null ? projects[open] : null

  return (
    <section id="projects" className="sec">
      <SectionLabel index="03">Projects</SectionLabel>
      <AnimatedText className="h2" text={data.settings.projectsHeading || 'Selected Experiments.'} />
      {data.settings.projectsNote && <p className="muted note">{data.settings.projectsNote}</p>}
      <div className="grid3">
        {projects.map((x, i) => (
          <ProjectCard
            key={x.id}
            p={x}
            i={i}
            onOpen={() => {
              opener.current = document.activeElement as HTMLElement
              setOpen(i)
            }}
          />
        ))}
      </div>
      {p && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div
            className="panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pt"
            onClick={(e) => e.stopPropagation()}
            style={{ maxHeight: '90vh', overflowY: 'auto' }}
          >
            <p className="tag">{p.badge_text || 'Project'}</p>
            <h3 id="pt">
              {p.name} <span className="muted">{p.tagline}</span>
            </h3>
            {p.cover_image_url && (
              <img
                src={p.cover_image_url}
                alt={p.name}
                style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--bd)' }}
              />
            )}
            <p>{p.detail}</p>
            {p.gallery_urls && p.gallery_urls.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '.5rem', width: '100%' }}>
                {p.gallery_urls.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`${p.name} gallery ${idx + 1}`}
                    style={{ width: '100%', height: '84px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--bd)' }}
                  />
                ))}
              </div>
            )}
            <ul className="stack">
              {p.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <div className="cta">
              {p.live_url && (
                <a className="btn" href={p.live_url} target="_blank" rel="noreferrer">
                  Visit live site
                </a>
              )}
              {p.github_url && (
                <a className="btn ghost" href={p.github_url} target="_blank" rel="noreferrer">
                  View source
                </a>
              )}
              <button ref={closeRef} className="btn ghost" onClick={() => setOpen(null)}>
                Close
              </button>
            </div>
            {!p.live_url && !p.github_url && <p className="muted">No external links configured for this project.</p>}
          </div>
        </div>
      )}
    </section>
  )
}

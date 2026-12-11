import { useMemo } from 'react'
import { usePortfolioContent } from '../../context/ContentContext'
import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'

export default function Skills() {
  const { data } = usePortfolioContent()

  const groups = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const s of data.skills) {
      if (!s.enabled) continue
      const list = map.get(s.category) || []
      list.push(s.name)
      map.set(s.category, list)
    }
    return Array.from(map.entries()).map(([title, items]) => ({ title, items }))
  }, [data.skills])

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`)
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`)
  }
  const reset = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
  }

  return (
    <section id="skills" className="sec">
      <SectionLabel index="02">Skills</SectionLabel>
      <AnimatedText className="h2" text={data.settings.skillsHeading || 'My Creative Toolkit.'} />
      <div className="grid3">
        {groups.map((c) => (
          <article className="scard" key={c.title} onPointerMove={tilt} onPointerLeave={reset}>
            <h3>{c.title}</h3>
            <ul>
              {c.items.map((s, i) => (
                <li key={`${c.title}-${s}`} style={{ ['--d' as string]: `${i * 0.7}s` }}>
                  <span className="dot" />
                  {s}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}

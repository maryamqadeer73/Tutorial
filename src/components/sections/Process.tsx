import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePortfolioContent } from '../../context/ContentContext'
import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'
import { useReducedMotion } from '../../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

export default function Process() {
  const { data } = usePortfolioContent()
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const steps = data.process.filter((s) => s.enabled)

  useLayoutEffect(() => {
    if (reduced || steps.length === 0) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pline i',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 70%', scrub: true } }
      )
      gsap.utils.toArray<HTMLElement>('.step').forEach((s) =>
        ScrollTrigger.create({ trigger: s, start: 'top 70%', toggleClass: { targets: s, className: 'lit' } })
      )
    }, root)
    return () => ctx.revert()
  }, [reduced, steps.length])

  return (
    <section id="process" className="sec">
      <SectionLabel index="04">Process</SectionLabel>
      <AnimatedText className="h2" text={data.settings.processHeading || 'From Concept to Creation.'} />
      <div className="steps" ref={root}>
        <div className="pline" aria-hidden="true">
          <i />
        </div>
        {steps.map((step, i) => (
          <div className={`step ${reduced ? 'lit' : ''}`} key={step.id}>
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3>{step.title}</h3>
              <p className="muted">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

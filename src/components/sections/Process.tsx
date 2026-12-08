import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'
import { PROCESS } from '../../data/content'
import { useReducedMotion } from '../../hooks/useReducedMotion'
gsap.registerPlugin(ScrollTrigger)
export default function Process() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.pline i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 70%', scrub: true } })
      gsap.utils.toArray<HTMLElement>('.step').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 70%', toggleClass: { targets: s, className: 'lit' } }))
    }, root)
    return () => ctx.revert()
  }, [reduced])
  return (
    <section id="process" className="sec">
      <SectionLabel index="04">Process</SectionLabel>
      <AnimatedText className="h2" text="From Concept to Creation." />
      <div className="steps" ref={root}>
        <div className="pline" aria-hidden="true"><i /></div>
        {PROCESS.map(([t, d], i) => (
          <div className={`step ${reduced ? 'lit' : ''}`} key={t}><span className="num">0{i + 1}</span><div><h3>{t}</h3><p className="muted">{d}</p></div></div>
        ))}
      </div>
    </section>
  )
}

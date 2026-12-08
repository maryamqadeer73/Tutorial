import { createElement, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../../hooks/useReducedMotion'
gsap.registerPlugin(ScrollTrigger)

/** Word-by-word reveal. Plain text is always in the DOM; animation is progressive enhancement. */
export default function AnimatedText({ text, as = 'h2', className = '' }: { text: string; as?: string; className?: string }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('.w', { yPercent: 110, opacity: 0, stagger: 0.05, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 88%', toggleActions: 'play none none reverse' } })
    }, ref)
    return () => ctx.revert()
  }, [reduced])
  return createElement(as, { ref, className: `at ${className}` },
    text.split('\n').map((line, i) => (
      <span className="line" key={i}>{line.split(' ').map((w, j) => <span className="wm" key={j}><span className="w">{w}</span>{' '}</span>)}</span>
    )))
}

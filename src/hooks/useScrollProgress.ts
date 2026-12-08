import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { view } from '../store'
gsap.registerPlugin(ScrollTrigger)
/** Connects whole-page scroll progress (0..1) to the 3D scene via ScrollTrigger. */
export function useScrollProgress() {
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: document.documentElement, start: 0, end: 'max', onUpdate: s => { view.p = s.progress } })
    const mm = (e: PointerEvent) => { view.mx = (e.clientX / innerWidth) * 2 - 1; view.my = -((e.clientY / innerHeight) * 2 - 1) }
    window.addEventListener('pointermove', mm, { passive: true })
    return () => { st.kill(); window.removeEventListener('pointermove', mm) }
  }, [])
}

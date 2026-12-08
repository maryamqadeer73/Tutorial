import AnimatedText from '../ui/AnimatedText'
export default function Hero({ ready }: { ready: boolean }) {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  return (
    <section id="home" className="sec hero">
      <p className="hud">SYS.ONLINE — WEBGL / R3F</p>
      <p className="muted kicker">Creative Developer</p>
      {ready ? <AnimatedText as="h1" className="mega" text={'Building Digital\nExperiences.'} /> : <h1 className="mega">Building Digital<br />Experiences.</h1>}
      <p className="lead">I design and develop immersive digital experiences through creative technology, thoughtful interfaces, and modern web development.</p>
      <div className="cta"><button className="btn" onClick={() => go('projects')}>Explore my work</button><button className="btn ghost" onClick={() => go('contact')}>Let’s connect</button></div>
      <div className="scroll" aria-hidden="true"><span />Scroll</div>
    </section>
  )
}

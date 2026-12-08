import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'
export default function About() {
  return (
    <section id="about" className="sec">
      <SectionLabel index="01">About</SectionLabel>
      <AnimatedText className="h2" text={'Beyond Code.\nInto Experiences.'} />
      <div className="cols">
        <p className="lead">I’m a fictional developer persona who treats the browser as a stage: interfaces that move, respond and feel spatial, while staying fast and readable.</p>
        <p className="muted">This site is a portfolio concept. The biography is a placeholder — replace it with your own story, and keep claims you can stand behind. I care about the craft between design and engineering: motion that explains, 3D that serves the idea, and code that stays maintainable.</p>
      </div>
    </section>
  )
}

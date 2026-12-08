import { useState } from 'react'
import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'
import { CONTACT } from '../../data/content'
export default function Contact() {
  const [help, setHelp] = useState(false)
  const top = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  return (
    <section id="contact" className="sec">
      <SectionLabel index="05">Contact</SectionLabel>
      <AnimatedText className="h2" text={'Have Something\nInteresting in Mind?'} />
      <p className="lead">Let’s create something worth experiencing.</p>
      <div className="cta">
        {CONTACT.email
          ? <a className="btn" href={`mailto:${CONTACT.email}`}>Start a conversation</a>
          : <button className="btn" aria-expanded={help} onClick={() => setHelp(h => !h)}>Start a conversation</button>}
        {CONTACT.github && <a className="btn ghost" href={CONTACT.github} target="_blank" rel="noreferrer">GitHub</a>}
        {CONTACT.linkedin && <a className="btn ghost" href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
        <button className="btn ghost" onClick={top}>Back to top</button>
      </div>
      {!CONTACT.email && help && <p className="notice" role="status">Placeholder: no email is configured yet. Copy <code>.env.example</code> to <code>.env</code> and set <code>VITE_CONTACT_EMAIL</code> to enable this button as a mailto link.</p>}
    </section>
  )
}

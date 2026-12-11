import { useState, type FormEvent } from 'react'
import { usePortfolioContent } from '../../context/ContentContext'
import { submitContactMessage } from '../../lib/contentService'
import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'

export default function Contact() {
  const { data } = usePortfolioContent()
  const { contact } = data
  const [openForm, setOpenForm] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const top = () =>
    window.scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus(null)
    if (!name.trim() || !email.trim() || message.trim().length < 5) {
      setStatus({ type: 'err', text: 'Please enter your name, email, and a message (at least 5 characters).' })
      return
    }
    setSubmitting(true)
    const res = await submitContactMessage({ name, email, subject, message, website })
    setSubmitting(false)
    if (res.ok) {
      setStatus({ type: 'ok', text: 'Message received. Thank you for reaching out!' })
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
    } else {
      setStatus({ type: 'err', text: res.error || 'Unable to send message right now.' })
    }
  }

  return (
    <section id="contact" className="sec">
      <SectionLabel index="05">{contact.label || 'Contact'}</SectionLabel>
      <AnimatedText className="h2" text={contact.heading} />
      <p className="lead">{contact.lead}</p>
      {contact.availability && (
        <p className="muted" style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
          <span className="dot" />
          {contact.availability}
        </p>
      )}
      <div className="cta">
        {contact.formEnabled ? (
          <button className="btn" onClick={() => { setOpenForm(true); setStatus(null) }}>
            {contact.ctaLabel || 'Start a conversation'}
          </button>
        ) : contact.email ? (
          <a className="btn" href={`mailto:${contact.email}`}>
            {contact.ctaLabel || 'Start a conversation'}
          </a>
        ) : null}
        {contact.email && contact.formEnabled && (
          <a className="btn ghost" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        )}
        {contact.github && (
          <a className="btn ghost" href={contact.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        )}
        {contact.linkedin && (
          <a className="btn ghost" href={contact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        )}
        <button className="btn ghost" onClick={top}>
          Back to top
        </button>
      </div>

      {openForm && (
        <div className="overlay" onClick={() => setOpenForm(false)}>
          <div
            className="panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="tag">Direct message</p>
            <h3 id="contact-dialog-title">
              Send a message <span className="muted">I’ll get back to you as soon as possible.</span>
            </h3>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '.85rem', width: '100%' }}>
              {/* Honeypot field for bots */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }}
              />
              <input
                type="text"
                placeholder="Your name *"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '.75rem .9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--bd)',
                  background: '#080808',
                  color: '#fff',
                  font: 'inherit',
                }}
              />
              <input
                type="email"
                placeholder="Your email *"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '.75rem .9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--bd)',
                  background: '#080808',
                  color: '#fff',
                  font: 'inherit',
                }}
              />
              <input
                type="text"
                placeholder="Subject (optional)"
                maxLength={200}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                style={{
                  width: '100%',
                  padding: '.75rem .9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--bd)',
                  background: '#080808',
                  color: '#fff',
                  font: 'inherit',
                }}
              />
              <textarea
                placeholder="Tell me about your project or idea *"
                required
                minLength={5}
                maxLength={5000}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '.75rem .9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--bd)',
                  background: '#080808',
                  color: '#fff',
                  font: 'inherit',
                  resize: 'vertical',
                }}
              />
              {status && (
                <p
                  className="notice"
                  role="status"
                  style={{ borderLeftColor: status.type === 'ok' ? 'var(--ac)' : '#ff5a5a' }}
                >
                  {status.text}
                </p>
              )}
              <div className="cta">
                <button className="btn" type="submit" disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send message'}
                </button>
                <button className="btn ghost" type="button" onClick={() => setOpenForm(false)}>
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

import { usePortfolioContent } from '../../context/ContentContext'
import AnimatedText from '../ui/AnimatedText'
import SectionLabel from '../ui/SectionLabel'

export default function About() {
  const { data } = usePortfolioContent()
  const { about } = data

  if (!about.visible) return null

  return (
    <section id="about" className="sec">
      <SectionLabel index="01">{about.label || 'About'}</SectionLabel>
      <AnimatedText className="h2" text={about.heading} />
      <div className="cols">
        <p className="lead">{about.lead}</p>
        <div>
          <p className="muted">{about.body}</p>
          {about.imageUrl && (
            <img
              src={about.imageUrl}
              alt={about.label || 'About'}
              style={{
                marginTop: '1.25rem',
                width: '100%',
                maxHeight: '320px',
                objectFit: 'cover',
                borderRadius: '12px',
                border: '1px solid var(--bd)',
              }}
            />
          )}
        </div>
      </div>
    </section>
  )
}

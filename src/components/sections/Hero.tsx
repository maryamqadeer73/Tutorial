import { usePortfolioContent } from '../../context/ContentContext'
import AnimatedText from '../ui/AnimatedText'

export default function Hero({ ready }: { ready: boolean }) {
  const { data } = usePortfolioContent()
  const { hero } = data

  if (!hero.visible) return null

  const navigate = (href: string) => {
    if (!href) return
    if (href.startsWith('#')) {
      document.getElementById(href.slice(1))?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
    } else if (href.startsWith('http')) {
      window.open(href, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = href
    }
  }

  return (
    <section id="home" className="sec hero">
      {hero.hud && <p className="hud">{hero.hud}</p>}
      {hero.kicker && <p className="muted kicker">{hero.kicker}</p>}
      {ready ? (
        <AnimatedText as="h1" className="mega" text={hero.heading} />
      ) : (
        <h1 className="mega">
          {hero.heading.split('\n').map((line, i) => (
            <span key={i}>
              {line}
              {i < hero.heading.split('\n').length - 1 && <br />}
            </span>
          ))}
        </h1>
      )}
      {hero.subtitle && <p className="kicker" style={{ color: 'var(--ac)' }}>{hero.subtitle}</p>}
      <p className="lead">{hero.description}</p>
      <div className="cta">
        {hero.primaryCtaLabel && (
          <button className="btn" onClick={() => navigate(hero.primaryCtaLink || '#projects')}>
            {hero.primaryCtaLabel}
          </button>
        )}
        {hero.secondaryCtaLabel && (
          <button className="btn ghost" onClick={() => navigate(hero.secondaryCtaLink || '#contact')}>
            {hero.secondaryCtaLabel}
          </button>
        )}
      </div>
      <div className="scroll" aria-hidden="true">
        <span />
        Scroll
      </div>
    </section>
  )
}

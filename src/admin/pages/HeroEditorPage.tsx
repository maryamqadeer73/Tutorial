import { DEFAULT_PORTFOLIO_DATA } from '../../data/defaults'
import type { SaveStatus } from '../components/AdminLayout'
import SectionToolbar from '../components/SectionToolbar'
import { useSectionEditor } from '../hooks/useSectionEditor'

export default function HeroEditorPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const ed = useSectionEditor('hero', DEFAULT_PORTFOLIO_DATA.hero, onSaveStatus)

  if (ed.loading) return <div className="adm-card">Loading hero settings...</div>

  return (
    <>
      {ed.error && <div className="adm-alert error">{ed.error}</div>}
      <SectionToolbar
        isPublished={ed.isPublished}
        hasUnsavedChanges={ed.hasUnsavedChanges}
        busy={ed.busy}
        revisions={ed.revisions}
        onSaveDraft={ed.saveDraft}
        onPublish={ed.publish}
        onUnpublish={ed.unpublish}
        onDiscardDraft={ed.discardDraft}
        onRestoreRevision={ed.restoreRevision}
      />

      <div className="adm-card">
        <h2>Hero Section Content</h2>
        <div className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="hero-hud">HUD Status Line</label>
            <input
              id="hero-hud"
              className="adm-input"
              value={ed.form.hud}
              onChange={(e) => ed.setForm({ ...ed.form, hud: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="hero-kicker">Kicker / Role</label>
            <input
              id="hero-kicker"
              className="adm-input"
              value={ed.form.kicker}
              onChange={(e) => ed.setForm({ ...ed.form, kicker: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="hero-heading">Main Heading (use newline for line break)</label>
            <textarea
              id="hero-heading"
              className="adm-textarea"
              rows={2}
              value={ed.form.heading}
              onChange={(e) => ed.setForm({ ...ed.form, heading: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="hero-subtitle">Subtitle (optional)</label>
            <input
              id="hero-subtitle"
              className="adm-input"
              value={ed.form.subtitle}
              onChange={(e) => ed.setForm({ ...ed.form, subtitle: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="hero-desc">Description</label>
            <textarea
              id="hero-desc"
              className="adm-textarea"
              rows={3}
              value={ed.form.description}
              onChange={(e) => ed.setForm({ ...ed.form, description: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="hero-cta1-label">Primary CTA Label</label>
            <input
              id="hero-cta1-label"
              className="adm-input"
              value={ed.form.primaryCtaLabel}
              onChange={(e) => ed.setForm({ ...ed.form, primaryCtaLabel: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="hero-cta1-link">Primary CTA Link (e.g. #projects)</label>
            <input
              id="hero-cta1-link"
              className="adm-input"
              value={ed.form.primaryCtaLink}
              onChange={(e) => ed.setForm({ ...ed.form, primaryCtaLink: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="hero-cta2-label">Secondary CTA Label</label>
            <input
              id="hero-cta2-label"
              className="adm-input"
              value={ed.form.secondaryCtaLabel}
              onChange={(e) => ed.setForm({ ...ed.form, secondaryCtaLabel: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="hero-cta2-link">Secondary CTA Link (e.g. #contact)</label>
            <input
              id="hero-cta2-link"
              className="adm-input"
              value={ed.form.secondaryCtaLink}
              onChange={(e) => ed.setForm({ ...ed.form, secondaryCtaLink: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', color: '#fff' }}>
              <input
                type="checkbox"
                checked={ed.form.visible}
                onChange={(e) => ed.setForm({ ...ed.form, visible: e.target.checked })}
              />
              <span>Show Hero section on public website</span>
            </label>
          </div>
        </div>
      </div>
    </>
  )
}

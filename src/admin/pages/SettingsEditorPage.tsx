import { DEFAULT_PORTFOLIO_DATA } from '../../data/defaults'
import type { SaveStatus } from '../components/AdminLayout'
import SectionToolbar from '../components/SectionToolbar'
import { useSectionEditor } from '../hooks/useSectionEditor'

export default function SettingsEditorPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const settingsEd = useSectionEditor('settings', DEFAULT_PORTFOLIO_DATA.settings, onSaveStatus)
  const contactEd = useSectionEditor('contact', DEFAULT_PORTFOLIO_DATA.contact, onSaveStatus)

  if (settingsEd.loading || contactEd.loading) {
    return <div className="adm-card">Loading settings & contact configuration...</div>
  }

  return (
    <>
      {(settingsEd.error || contactEd.error) && (
        <div className="adm-alert error">{settingsEd.error || contactEd.error}</div>
      )}

      <div className="adm-card">
        <h2>Website Appearance & Headings</h2>
        <SectionToolbar
          isPublished={settingsEd.isPublished}
          hasUnsavedChanges={settingsEd.hasUnsavedChanges}
          busy={settingsEd.busy}
          revisions={settingsEd.revisions}
          onSaveDraft={settingsEd.saveDraft}
          onPublish={settingsEd.publish}
          onDiscardDraft={settingsEd.discardDraft}
          onRestoreRevision={settingsEd.restoreRevision}
        />
        <div className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="set-brand">Navbar Brand Name</label>
            <input
              id="set-brand"
              className="adm-input"
              value={settingsEd.form.brandName}
              onChange={(e) => settingsEd.setForm({ ...settingsEd.form, brandName: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="set-accent">Accent Color (Hex)</label>
            <input
              id="set-accent"
              className="adm-input"
              value={settingsEd.form.accentColor}
              onChange={(e) => settingsEd.setForm({ ...settingsEd.form, accentColor: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="set-skills-h">Skills Section Heading</label>
            <input
              id="set-skills-h"
              className="adm-input"
              value={settingsEd.form.skillsHeading}
              onChange={(e) => settingsEd.setForm({ ...settingsEd.form, skillsHeading: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="set-proj-h">Projects Section Heading</label>
            <input
              id="set-proj-h"
              className="adm-input"
              value={settingsEd.form.projectsHeading}
              onChange={(e) => settingsEd.setForm({ ...settingsEd.form, projectsHeading: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="set-proj-note">Projects Section Subtitle</label>
            <input
              id="set-proj-note"
              className="adm-input"
              value={settingsEd.form.projectsNote}
              onChange={(e) => settingsEd.setForm({ ...settingsEd.form, projectsNote: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="set-proc-h">Process Section Heading</label>
            <input
              id="set-proc-h"
              className="adm-input"
              value={settingsEd.form.processHeading}
              onChange={(e) => settingsEd.setForm({ ...settingsEd.form, processHeading: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="set-footer">Footer Text</label>
            <input
              id="set-footer"
              className="adm-input"
              value={settingsEd.form.footerText}
              onChange={(e) => settingsEd.setForm({ ...settingsEd.form, footerText: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="adm-card">
        <h2>Contact Information & Social Links</h2>
        <SectionToolbar
          isPublished={contactEd.isPublished}
          hasUnsavedChanges={contactEd.hasUnsavedChanges}
          busy={contactEd.busy}
          revisions={contactEd.revisions}
          onSaveDraft={contactEd.saveDraft}
          onPublish={contactEd.publish}
          onDiscardDraft={contactEd.discardDraft}
          onRestoreRevision={contactEd.restoreRevision}
        />
        <div className="adm-form-grid">
          <div className="adm-field full">
            <label htmlFor="ct-heading">Contact Heading</label>
            <textarea
              id="ct-heading"
              className="adm-textarea"
              rows={2}
              value={contactEd.form.heading}
              onChange={(e) => contactEd.setForm({ ...contactEd.form, heading: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="ct-lead">Contact Lead</label>
            <input
              id="ct-lead"
              className="adm-input"
              value={contactEd.form.lead}
              onChange={(e) => contactEd.setForm({ ...contactEd.form, lead: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="ct-email">Public Email</label>
            <input
              id="ct-email"
              className="adm-input"
              type="email"
              value={contactEd.form.email}
              onChange={(e) => contactEd.setForm({ ...contactEd.form, email: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="ct-avail">Availability Status</label>
            <input
              id="ct-avail"
              className="adm-input"
              value={contactEd.form.availability}
              onChange={(e) => contactEd.setForm({ ...contactEd.form, availability: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="ct-github">GitHub URL</label>
            <input
              id="ct-github"
              className="adm-input"
              value={contactEd.form.github}
              onChange={(e) => contactEd.setForm({ ...contactEd.form, github: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="ct-linkedin">LinkedIn URL</label>
            <input
              id="ct-linkedin"
              className="adm-input"
              value={contactEd.form.linkedin}
              onChange={(e) => contactEd.setForm({ ...contactEd.form, linkedin: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="ct-cta">Contact CTA Button Label</label>
            <input
              id="ct-cta"
              className="adm-input"
              value={contactEd.form.ctaLabel}
              onChange={(e) => contactEd.setForm({ ...contactEd.form, ctaLabel: e.target.value })}
            />
          </div>
          <div className="adm-field" style={{ justifyContent: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', color: '#fff' }}>
              <input
                type="checkbox"
                checked={contactEd.form.formEnabled}
                onChange={(e) => contactEd.setForm({ ...contactEd.form, formEnabled: e.target.checked })}
              />
              <span>Enable public contact form</span>
            </label>
          </div>
        </div>
      </div>
    </>
  )
}

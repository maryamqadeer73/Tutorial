import { DEFAULT_PORTFOLIO_DATA } from '../../data/defaults'
import type { SaveStatus } from '../components/AdminLayout'
import SectionToolbar from '../components/SectionToolbar'
import { useSectionEditor } from '../hooks/useSectionEditor'

export default function AboutEditorPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const ed = useSectionEditor('about', DEFAULT_PORTFOLIO_DATA.about, onSaveStatus)

  if (ed.loading) return <div className="adm-card">Loading about section...</div>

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
        <h2>About Section Content</h2>
        <div className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="about-label">Section Label</label>
            <input
              id="about-label"
              className="adm-input"
              value={ed.form.label}
              onChange={(e) => ed.setForm({ ...ed.form, label: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="about-img">Image URL (from Media Library, optional)</label>
            <input
              id="about-img"
              className="adm-input"
              placeholder="https://..."
              value={ed.form.imageUrl}
              onChange={(e) => ed.setForm({ ...ed.form, imageUrl: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="about-heading">Heading</label>
            <textarea
              id="about-heading"
              className="adm-textarea"
              rows={2}
              value={ed.form.heading}
              onChange={(e) => ed.setForm({ ...ed.form, heading: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="about-lead">Lead Paragraph</label>
            <textarea
              id="about-lead"
              className="adm-textarea"
              rows={3}
              value={ed.form.lead}
              onChange={(e) => ed.setForm({ ...ed.form, lead: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="about-body">Additional Text</label>
            <textarea
              id="about-body"
              className="adm-textarea"
              rows={4}
              value={ed.form.body}
              onChange={(e) => ed.setForm({ ...ed.form, body: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', color: '#fff' }}>
              <input
                type="checkbox"
                checked={ed.form.visible}
                onChange={(e) => ed.setForm({ ...ed.form, visible: e.target.checked })}
              />
              <span>Show About section on public website</span>
            </label>
          </div>
        </div>
      </div>
    </>
  )
}

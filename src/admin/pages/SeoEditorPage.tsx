import { DEFAULT_PORTFOLIO_DATA } from '../../data/defaults'
import type { SaveStatus } from '../components/AdminLayout'
import SectionToolbar from '../components/SectionToolbar'
import { useSectionEditor } from '../hooks/useSectionEditor'

export default function SeoEditorPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const ed = useSectionEditor('seo', DEFAULT_PORTFOLIO_DATA.seo, onSaveStatus)

  if (ed.loading) return <div className="adm-card">Loading SEO metadata...</div>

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
        onDiscardDraft={ed.discardDraft}
        onRestoreRevision={ed.restoreRevision}
      />

      <div className="adm-card">
        <h2>SEO & Open Graph Metadata</h2>
        <p style={{ color: 'var(--adm-muted)', fontSize: '0.88rem' }}>
          Published SEO values are applied directly to the public document title, meta tags, Open Graph tags, canonical
          link, and robots indexing directives.
        </p>
        <div className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="seo-site-title">Website Title</label>
            <input
              id="seo-site-title"
              className="adm-input"
              value={ed.form.siteTitle}
              onChange={(e) => ed.setForm({ ...ed.form, siteTitle: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="seo-home-title">Home Page Title</label>
            <input
              id="seo-home-title"
              className="adm-input"
              value={ed.form.homeTitle}
              onChange={(e) => ed.setForm({ ...ed.form, homeTitle: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="seo-meta-desc">Meta Description</label>
            <textarea
              id="seo-meta-desc"
              className="adm-textarea"
              rows={2}
              value={ed.form.metaDescription}
              onChange={(e) => ed.setForm({ ...ed.form, metaDescription: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="seo-home-desc">Home Page Description</label>
            <textarea
              id="seo-home-desc"
              className="adm-textarea"
              rows={2}
              value={ed.form.homeDescription}
              onChange={(e) => ed.setForm({ ...ed.form, homeDescription: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="seo-og-title">Open Graph Title</label>
            <input
              id="seo-og-title"
              className="adm-input"
              value={ed.form.ogTitle}
              onChange={(e) => ed.setForm({ ...ed.form, ogTitle: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="seo-og-image">Open Graph Image URL</label>
            <input
              id="seo-og-image"
              className="adm-input"
              placeholder="https://..."
              value={ed.form.ogImage}
              onChange={(e) => ed.setForm({ ...ed.form, ogImage: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="seo-og-desc">Open Graph Description</label>
            <textarea
              id="seo-og-desc"
              className="adm-textarea"
              rows={2}
              value={ed.form.ogDescription}
              onChange={(e) => ed.setForm({ ...ed.form, ogDescription: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="seo-canonical">Canonical URL</label>
            <input
              id="seo-canonical"
              className="adm-input"
              value={ed.form.canonicalUrl}
              onChange={(e) => ed.setForm({ ...ed.form, canonicalUrl: e.target.value })}
            />
          </div>
          <div className="adm-field" style={{ justifyContent: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', color: '#fff' }}>
              <input
                type="checkbox"
                checked={ed.form.allowIndexing}
                onChange={(e) => ed.setForm({ ...ed.form, allowIndexing: e.target.checked })}
              />
              <span>Allow search engine indexing (index, follow)</span>
            </label>
          </div>
        </div>
      </div>
    </>
  )
}

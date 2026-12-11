import { useState } from 'react'
import { CheckCircle2, EyeOff, History, RotateCcw, Save, UploadCloud } from 'lucide-react'
import type { ContentRevision } from '../../types/cms'

export default function SectionToolbar({
  isPublished,
  hasUnsavedChanges,
  busy,
  revisions,
  onSaveDraft,
  onPublish,
  onUnpublish,
  onDiscardDraft,
  onRestoreRevision,
}: {
  isPublished: boolean
  hasUnsavedChanges: boolean
  busy: boolean
  revisions: ContentRevision[]
  onSaveDraft: () => void
  onPublish: () => void
  onUnpublish?: () => void
  onDiscardDraft: () => void
  onRestoreRevision: (rev: ContentRevision) => void
}) {
  const [confirmPublish, setConfirmPublish] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  return (
    <>
      <div className="adm-card" style={{ padding: '0.9rem 1.1rem' }}>
        <div className="adm-card-head">
          <div className="adm-row">
            <span className={`adm-badge ${isPublished ? 'ok' : 'danger'}`}>
              {isPublished ? 'Published' : 'Unpublished'}
            </span>
            {hasUnsavedChanges && <span className="adm-badge accent">Unsaved Changes</span>}
          </div>

          <div className="adm-row">
            <button type="button" className="adm-btn sm" disabled={busy || !hasUnsavedChanges} onClick={onDiscardDraft}>
              <RotateCcw size={14} />
              <span>Discard Draft</span>
            </button>
            <button type="button" className="adm-btn sm" disabled={busy} onClick={onSaveDraft}>
              <Save size={14} />
              <span>Save Draft</span>
            </button>
            {onUnpublish && isPublished && (
              <button type="button" className="adm-btn sm danger" disabled={busy} onClick={onUnpublish}>
                <EyeOff size={14} />
                <span>Unpublish</span>
              </button>
            )}
            <button type="button" className="adm-btn sm" disabled={busy} onClick={() => setShowHistory((v) => !v)}>
              <History size={14} />
              <span>History ({revisions.length})</span>
            </button>
            <button
              type="button"
              className="adm-btn sm primary"
              disabled={busy}
              onClick={() => setConfirmPublish(true)}
            >
              <UploadCloud size={14} />
              <span>Publish Live</span>
            </button>
          </div>
        </div>

        {showHistory && revisions.length > 0 && (
          <div style={{ display: 'grid', gap: '0.5rem', borderTop: '1px solid var(--adm-border)', paddingTop: '0.75rem' }}>
            {revisions.map((rev) => (
              <div key={rev.id} className="adm-list-item" style={{ padding: '0.55rem 0.75rem' }}>
                <div className="adm-row">
                  <span className="adm-badge">{rev.action}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--adm-muted)' }}>
                    {new Date(rev.created_at).toLocaleString()}
                  </span>
                </div>
                <button type="button" className="adm-btn sm" onClick={() => onRestoreRevision(rev)}>
                  Restore to Draft
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {confirmPublish && (
        <div className="overlay" onClick={() => setConfirmPublish(false)}>
          <div className="adm-card" style={{ maxWidth: '420px', width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-row">
              <CheckCircle2 size={20} color="#E5E551" />
              <h3>Confirm Publish</h3>
            </div>
            <p style={{ color: 'var(--adm-muted)', fontSize: '0.9rem' }}>
              Publishing will immediately update the live public website for all visitors.
            </p>
            <div className="adm-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="adm-btn" onClick={() => setConfirmPublish(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="adm-btn primary"
                onClick={() => {
                  setConfirmPublish(false)
                  onPublish()
                }}
              >
                Confirm & Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

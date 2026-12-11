import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { deleteProcessStep, fetchAllProcessSteps, upsertProcessStep } from '../../lib/contentService'
import type { ProcessStep } from '../../types/cms'
import type { SaveStatus } from '../components/AdminLayout'

export default function ProcessEditorPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const [steps, setSteps] = useState<ProcessStep[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setSteps(await fetchAllProcessSteps())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load process steps.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return
    onSaveStatus('saving')
    try {
      const existing = steps.find((s) => s.id === editingId)
      await upsertProcessStep({
        id: editingId ?? undefined,
        title: title.trim(),
        description: description.trim(),
        sort_order: existing ? existing.sort_order : steps.length,
        enabled: existing ? existing.enabled : true,
      })
      setTitle('')
      setDescription('')
      setEditingId(null)
      onSaveStatus('saved', 'Step Saved')
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save step.'
      setError(msg)
      onSaveStatus('error', msg)
    }
  }

  const move = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir
    if (targetIdx < 0 || targetIdx >= steps.length) return
    onSaveStatus('saving')
    try {
      await Promise.all([
        upsertProcessStep({ ...steps[idx], sort_order: targetIdx }),
        upsertProcessStep({ ...steps[targetIdx], sort_order: idx }),
      ])
      onSaveStatus('saved', 'Reordered')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Reorder failed')
    }
  }

  const toggleEnabled = async (item: ProcessStep) => {
    onSaveStatus('saving')
    try {
      await upsertProcessStep({ ...item, enabled: !item.enabled })
      onSaveStatus('saved', 'Updated')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Update failed')
    }
  }

  const remove = async (id: string) => {
    onSaveStatus('saving')
    try {
      await deleteProcessStep(id)
      onSaveStatus('saved', 'Deleted')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Delete failed')
    }
  }

  return (
    <>
      {error && <div className="adm-alert error">{error}</div>}
      <div className="adm-card">
        <h2>{editingId ? 'Edit Process Step' : 'Add Process Step'}</h2>
        <form onSubmit={handleSave} className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="pr-title">Step Title</label>
            <input
              id="pr-title"
              className="adm-input"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Discover"
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="pr-desc">Description</label>
            <textarea
              id="pr-desc"
              className="adm-textarea"
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="adm-row">
            <button type="submit" className="adm-btn primary">
              <Plus size={15} />
              <span>{editingId ? 'Update Step' : 'Add Step'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                className="adm-btn"
                onClick={() => {
                  setEditingId(null)
                  setTitle('')
                  setDescription('')
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="adm-card">
        <h2>Process Steps ({steps.length})</h2>
        {loading ? (
          <p className="muted">Loading steps...</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.6rem' }}>
            {steps.map((s, idx) => (
              <div key={s.id} className="adm-list-item">
                <div>
                  <div className="adm-row">
                    <span className="adm-badge accent">{String(idx + 1).padStart(2, '0')}</span>
                    <strong>{s.title}</strong>
                    <span className={`adm-badge ${s.enabled ? 'ok' : 'danger'}`}>
                      {s.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <p style={{ color: 'var(--adm-muted)', fontSize: '0.86rem', marginTop: '0.35rem' }}>
                    {s.description}
                  </p>
                </div>
                <div className="adm-row">
                  <button type="button" className="adm-btn sm" disabled={idx === 0} onClick={() => move(idx, -1)}>
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn sm"
                    disabled={idx === steps.length - 1}
                    onClick={() => move(idx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn sm"
                    onClick={() => {
                      setEditingId(s.id)
                      setTitle(s.title)
                      setDescription(s.description)
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="adm-btn sm" onClick={() => toggleEnabled(s)}>
                    {s.enabled ? 'Disable' : 'Enable'}
                  </button>
                  <button type="button" className="adm-btn sm danger" onClick={() => remove(s.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

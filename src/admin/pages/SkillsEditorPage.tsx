import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { deleteSkill, fetchAllSkills, upsertSkill } from '../../lib/contentService'
import type { SkillItem } from '../../types/cms'
import type { SaveStatus } from '../components/AdminLayout'

export default function SkillsEditorPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const [skills, setSkills] = useState<SkillItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState('Frontend')
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setSkills(await fetchAllSkills())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load skills.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!category.trim() || !name.trim()) return
    setError(null)
    onSaveStatus('saving')
    try {
      const existing = skills.find((s) => s.id === editingId)
      await upsertSkill({
        id: editingId ?? undefined,
        category: category.trim(),
        name: name.trim(),
        sort_order: existing ? existing.sort_order : skills.length,
        enabled: existing ? existing.enabled : true,
      })
      setName('')
      setEditingId(null)
      onSaveStatus('saved', 'Skill Saved')
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save skill.'
      setError(msg)
      onSaveStatus('error', msg)
    }
  }

  const toggleEnabled = async (item: SkillItem) => {
    onSaveStatus('saving')
    try {
      await upsertSkill({ ...item, enabled: !item.enabled })
      onSaveStatus('saved', 'Updated')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Update failed')
    }
  }

  const move = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir
    if (targetIdx < 0 || targetIdx >= skills.length) return
    const a = skills[idx]
    const b = skills[targetIdx]
    onSaveStatus('saving')
    try {
      await Promise.all([
        upsertSkill({ ...a, sort_order: targetIdx }),
        upsertSkill({ ...b, sort_order: idx }),
      ])
      onSaveStatus('saved', 'Reordered')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Reorder failed')
    }
  }

  const remove = async (id: string) => {
    onSaveStatus('saving')
    try {
      await deleteSkill(id)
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
        <h2>{editingId ? 'Edit Skill' : 'Add Skill'}</h2>
        <form onSubmit={handleSave} className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="sk-cat">Category</label>
            <input
              id="sk-cat"
              className="adm-input"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Frontend / 3D & Interaction / Development"
            />
          </div>
          <div className="adm-field">
            <label htmlFor="sk-name">Skill Name</label>
            <input
              id="sk-name"
              className="adm-input"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. TypeScript"
            />
          </div>
          <div className="adm-row full">
            <button type="submit" className="adm-btn primary">
              <Plus size={15} />
              <span>{editingId ? 'Update Skill' : 'Add Skill'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                className="adm-btn"
                onClick={() => {
                  setEditingId(null)
                  setName('')
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="adm-card">
        <h2>All Skills ({skills.length})</h2>
        {loading ? (
          <p className="muted">Loading skills...</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.6rem' }}>
            {skills.map((s, idx) => (
              <div key={s.id} className="adm-list-item">
                <div className="adm-row">
                  <span className="adm-badge accent">{s.category}</span>
                  <strong>{s.name}</strong>
                  <span className={`adm-badge ${s.enabled ? 'ok' : 'danger'}`}>
                    {s.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="adm-row">
                  <button type="button" className="adm-btn sm" disabled={idx === 0} onClick={() => move(idx, -1)}>
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn sm"
                    disabled={idx === skills.length - 1}
                    onClick={() => move(idx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn sm"
                    onClick={() => {
                      setEditingId(s.id)
                      setCategory(s.category)
                      setName(s.name)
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

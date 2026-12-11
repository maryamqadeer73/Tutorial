import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { deleteNavItem, fetchAllNavItems, upsertNavItem } from '../../lib/contentService'
import type { NavItem } from '../../types/cms'
import type { SaveStatus } from '../components/AdminLayout'

export default function NavigationEditorPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const [items, setItems] = useState<NavItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [label, setLabel] = useState('')
  const [href, setHref] = useState('#home')
  const [editingId, setEditingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setItems(await fetchAllNavItems())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load navigation items.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const isValidHref = (val: string) => /^#[a-zA-Z0-9_-]+$/.test(val) || /^https?:\/\/.+/.test(val)

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!label.trim() || !isValidHref(href.trim())) {
      setError('Destination must be a section anchor (e.g. #projects) or a valid http(s) URL.')
      return
    }
    setError(null)
    onSaveStatus('saving')
    try {
      const existing = items.find((i) => i.id === editingId)
      await upsertNavItem({
        id: editingId ?? undefined,
        label: label.trim(),
        href: href.trim(),
        sort_order: existing ? existing.sort_order : items.length,
        enabled: existing ? existing.enabled : true,
      })
      setLabel('')
      setHref('#home')
      setEditingId(null)
      onSaveStatus('saved', 'Navigation Saved')
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save navigation item.'
      setError(msg)
      onSaveStatus('error', msg)
    }
  }

  const move = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir
    if (targetIdx < 0 || targetIdx >= items.length) return
    onSaveStatus('saving')
    try {
      await Promise.all([
        upsertNavItem({ ...items[idx], sort_order: targetIdx }),
        upsertNavItem({ ...items[targetIdx], sort_order: idx }),
      ])
      onSaveStatus('saved', 'Reordered')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Reorder failed')
    }
  }

  const toggleEnabled = async (item: NavItem) => {
    onSaveStatus('saving')
    try {
      await upsertNavItem({ ...item, enabled: !item.enabled })
      onSaveStatus('saved', 'Updated')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Update failed')
    }
  }

  const remove = async (id: string) => {
    onSaveStatus('saving')
    try {
      await deleteNavItem(id)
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
        <h2>{editingId ? 'Edit Navigation Item' : 'Add Navigation Item'}</h2>
        <form onSubmit={handleSave} className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="nav-label">Label</label>
            <input
              id="nav-label"
              className="adm-input"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Projects"
            />
          </div>
          <div className="adm-field">
            <label htmlFor="nav-href">Destination (#section or https://...)</label>
            <input
              id="nav-href"
              className="adm-input"
              required
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="#projects"
            />
          </div>
          <div className="adm-row">
            <button type="submit" className="adm-btn primary">
              <Plus size={15} />
              <span>{editingId ? 'Update Item' : 'Add Item'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                className="adm-btn"
                onClick={() => {
                  setEditingId(null)
                  setLabel('')
                  setHref('#home')
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="adm-card">
        <h2>Navigation Items ({items.length})</h2>
        {loading ? (
          <p className="muted">Loading navigation...</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.6rem' }}>
            {items.map((item, idx) => (
              <div key={item.id} className="adm-list-item">
                <div className="adm-row">
                  <strong>{item.label}</strong>
                  <span className="adm-badge">{item.href}</span>
                  <span className={`adm-badge ${item.enabled ? 'ok' : 'danger'}`}>
                    {item.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="adm-row">
                  <button type="button" className="adm-btn sm" disabled={idx === 0} onClick={() => move(idx, -1)}>
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn sm"
                    disabled={idx === items.length - 1}
                    onClick={() => move(idx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn sm"
                    onClick={() => {
                      setEditingId(item.id)
                      setLabel(item.label)
                      setHref(item.href)
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="adm-btn sm" onClick={() => toggleEnabled(item)}>
                    {item.enabled ? 'Disable' : 'Enable'}
                  </button>
                  <button type="button" className="adm-btn sm danger" onClick={() => remove(item.id)}>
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

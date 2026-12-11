import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import { deleteProject, fetchAllProjects, uploadMediaAsset, upsertProject } from '../../lib/contentService'
import type { ProjectItem } from '../../types/cms'
import type { SaveStatus } from '../components/AdminLayout'

type ProjectFormState = {
  id?: string
  slug: string
  name: string
  tagline: string
  category: string
  short_desc: string
  detail: string
  stackText: string
  cover_image_url: string
  gallery_urls: string[]
  live_url: string
  github_url: string
  badge_text: string
  featured: boolean
  published: boolean
}

const EMPTY_FORM: ProjectFormState = {
  slug: '',
  name: '',
  tagline: '',
  category: '',
  short_desc: '',
  detail: '',
  stackText: '',
  cover_image_url: '',
  gallery_urls: [],
  live_url: '',
  github_url: '',
  badge_text: 'Concept project',
  featured: false,
  published: true,
}

export default function ProjectsEditorPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const { user } = useAdminAuth()
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setProjects(await fetchAllProjects())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const startEdit = (p: ProjectItem) => {
    setForm({
      id: p.id,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      category: p.category,
      short_desc: p.short_desc,
      detail: p.detail,
      stackText: (p.stack || []).join(', '),
      cover_image_url: p.cover_image_url || '',
      gallery_urls: p.gallery_urls || [],
      live_url: p.live_url || '',
      github_url: p.github_url || '',
      badge_text: p.badge_text || '',
      featured: p.featured,
      published: p.published,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const asset = await uploadMediaAsset(file, user?.id, form.name || file.name)
      setForm((prev) => ({ ...prev, cover_image_url: asset.public_url }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cover upload failed.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setUploading(true)
    setError(null)
    try {
      const uploaded = await Promise.all(files.map((f) => uploadMediaAsset(f, user?.id, form.name || f.name)))
      setForm((prev) => ({ ...prev, gallery_urls: [...prev.gallery_urls, ...uploaded.map((u) => u.public_url)] }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gallery upload failed.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    const slug = (form.slug || form.name).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '')
    if (!slug || !form.name.trim()) {
      setError('Project name and slug are required.')
      return
    }
    setError(null)
    onSaveStatus('saving')
    try {
      const existing = projects.find((p) => p.id === form.id)
      await upsertProject({
        id: form.id,
        slug,
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        category: form.category.trim(),
        short_desc: form.short_desc.trim(),
        detail: form.detail.trim(),
        stack: form.stackText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        cover_image_url: form.cover_image_url.trim() || null,
        gallery_urls: form.gallery_urls,
        live_url: form.live_url.trim() || null,
        github_url: form.github_url.trim() || null,
        badge_text: form.badge_text.trim() || null,
        featured: form.featured,
        published: form.published,
        sort_order: existing ? existing.sort_order : projects.length,
      })
      setForm(EMPTY_FORM)
      onSaveStatus('saved', 'Project Saved')
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save project.'
      setError(msg)
      onSaveStatus('error', msg)
    }
  }

  const togglePublish = async (p: ProjectItem) => {
    onSaveStatus('saving')
    try {
      await upsertProject({ ...p, published: !p.published })
      onSaveStatus('saved', p.published ? 'Unpublished' : 'Published')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Failed to update status')
    }
  }

  const move = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir
    if (targetIdx < 0 || targetIdx >= projects.length) return
    onSaveStatus('saving')
    try {
      await Promise.all([
        upsertProject({ ...projects[idx], sort_order: targetIdx }),
        upsertProject({ ...projects[targetIdx], sort_order: idx }),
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
      await deleteProject(id)
      onSaveStatus('saved', 'Project Deleted')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Delete failed')
    }
  }

  return (
    <>
      {error && <div className="adm-alert error">{error}</div>}
      <div className="adm-card">
        <h2>{form.id ? `Edit Project: ${form.name}` : 'Create New Project'}</h2>
        <form onSubmit={handleSave} className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="pj-name">Project Title *</label>
            <input
              id="pj-name"
              className="adm-input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="pj-slug">URL Slug (auto-generated if blank)</label>
            <input
              id="pj-slug"
              className="adm-input"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="e.g. nexus"
            />
          </div>
          <div className="adm-field">
            <label htmlFor="pj-tagline">Tagline</label>
            <input
              id="pj-tagline"
              className="adm-input"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="pj-cat">Category</label>
            <input
              id="pj-cat"
              className="adm-input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Interactive 3D / Commerce"
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="pj-short">Short Description</label>
            <textarea
              id="pj-short"
              className="adm-textarea"
              rows={2}
              value={form.short_desc}
              onChange={(e) => setForm({ ...form, short_desc: e.target.value })}
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="pj-detail">Detailed Description</label>
            <textarea
              id="pj-detail"
              className="adm-textarea"
              rows={3}
              value={form.detail}
              onChange={(e) => setForm({ ...form, detail: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="pj-stack">Technology Tags (comma-separated)</label>
            <input
              id="pj-stack"
              className="adm-input"
              value={form.stackText}
              onChange={(e) => setForm({ ...form, stackText: e.target.value })}
              placeholder="React Three Fiber, GSAP, TypeScript"
            />
          </div>
          <div className="adm-field">
            <label htmlFor="pj-badge">Card Badge</label>
            <input
              id="pj-badge"
              className="adm-input"
              value={form.badge_text}
              onChange={(e) => setForm({ ...form, badge_text: e.target.value })}
            />
          </div>
          <div className="adm-field">
            <label htmlFor="pj-live">Live Project URL</label>
            <input
              id="pj-live"
              className="adm-input"
              type="url"
              value={form.live_url}
              onChange={(e) => setForm({ ...form, live_url: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <div className="adm-field">
            <label htmlFor="pj-gh">GitHub URL</label>
            <input
              id="pj-gh"
              className="adm-input"
              type="url"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              placeholder="https://github.com/..."
            />
          </div>
          <div className="adm-field full">
            <label htmlFor="pj-cover">Cover Image URL (leave empty to keep 3D WebGL scene)</label>
            <div className="adm-row">
              <input
                id="pj-cover"
                className="adm-input"
                style={{ flex: 1 }}
                value={form.cover_image_url}
                onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })}
                placeholder="https://..."
              />
              <label className="adm-btn sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <span>{uploading ? 'Uploading...' : 'Upload Cover'}</span>
                <input type="file" accept="image/*" hidden onChange={handleCoverUpload} disabled={uploading} />
              </label>
            </div>
          </div>
          <div className="adm-field full">
            <label>Gallery Images ({form.gallery_urls.length})</label>
            <div className="adm-row">
              <label className="adm-btn sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <span>Upload Gallery Images</span>
                <input type="file" accept="image/*" multiple hidden onChange={handleGalleryUpload} disabled={uploading} />
              </label>
              {form.gallery_urls.map((url, idx) => (
                <div key={idx} className="adm-row" style={{ background: '#080808', padding: '0.25rem 0.5rem', borderRadius: 8 }}>
                  <img src={url} alt="" style={{ width: 32, height: 24, objectFit: 'cover', borderRadius: 4 }} />
                  <button
                    type="button"
                    className="adm-btn sm danger"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, gallery_urls: prev.gallery_urls.filter((_, i) => i !== idx) }))
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="adm-row full">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Featured</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              <span>Published</span>
            </label>
          </div>
          <div className="adm-row full">
            <button type="submit" className="adm-btn primary" disabled={uploading}>
              <Plus size={15} />
              <span>{form.id ? 'Update Project' : 'Create Project'}</span>
            </button>
            {form.id && (
              <button type="button" className="adm-btn" onClick={() => setForm(EMPTY_FORM)}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="adm-card">
        <h2>Projects ({projects.length})</h2>
        {loading ? (
          <p className="muted">Loading projects...</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.7rem' }}>
            {projects.map((p, idx) => (
              <div key={p.id} className="adm-list-item">
                <div>
                  <div className="adm-row">
                    <strong>{p.name}</strong>
                    <span className="adm-badge">{p.category}</span>
                    {p.featured && <span className="adm-badge accent">Featured</span>}
                    <span className={`adm-badge ${p.published ? 'ok' : 'danger'}`}>
                      {p.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p style={{ color: 'var(--adm-muted)', fontSize: '0.85rem', marginTop: '0.3rem' }}>{p.tagline}</p>
                </div>
                <div className="adm-row">
                  <button type="button" className="adm-btn sm" disabled={idx === 0} onClick={() => move(idx, -1)}>
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn sm"
                    disabled={idx === projects.length - 1}
                    onClick={() => move(idx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" className="adm-btn sm" onClick={() => startEdit(p)}>
                    Edit
                  </button>
                  <button type="button" className="adm-btn sm" onClick={() => togglePublish(p)}>
                    {p.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" className="adm-btn sm danger" onClick={() => remove(p.id)}>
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

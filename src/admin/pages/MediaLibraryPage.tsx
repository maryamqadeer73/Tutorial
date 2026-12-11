import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { Copy, RefreshCw, Search, Trash2, Upload } from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import { deleteMediaAsset, fetchMediaAssets, replaceMediaAsset, uploadMediaAsset } from '../../lib/contentService'
import type { MediaAsset } from '../../types/cms'
import type { SaveStatus } from '../components/AdminLayout'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function MediaLibraryPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const { user } = useAdminAuth()
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setAssets(await fetchMediaAssets())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load media library.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return assets
    return assets.filter((a) => a.file_name.toLowerCase().includes(q) || a.mime_type.toLowerCase().includes(q))
  }, [assets, query])

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setUploading(true)
    setError(null)
    onSaveStatus('saving', 'Uploading...')
    try {
      for (const file of files) {
        await uploadMediaAsset(file, user?.id)
      }
      onSaveStatus('saved', 'Upload Complete')
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.'
      setError(msg)
      onSaveStatus('error', msg)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleReplace = async (asset: MediaAsset, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    onSaveStatus('saving', 'Replacing...')
    try {
      await replaceMediaAsset(asset, file)
      onSaveStatus('saved', 'Asset Replaced')
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Replace failed.'
      setError(msg)
      onSaveStatus('error', msg)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (asset: MediaAsset) => {
    setError(null)
    onSaveStatus('saving')
    try {
      await deleteMediaAsset(asset)
      onSaveStatus('saved', 'Asset Deleted')
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Delete failed.'
      setError(msg)
      onSaveStatus('error', msg)
    }
  }

  const copyUrl = async (asset: MediaAsset) => {
    await navigator.clipboard.writeText(asset.public_url)
    setCopiedId(asset.id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <>
      {error && <div className="adm-alert error">{error}</div>}
      <div className="adm-card">
        <div className="adm-card-head">
          <h2>Media Library ({assets.length})</h2>
          <div className="adm-row">
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#a0a0a0' }}
              />
              <input
                className="adm-input"
                style={{ paddingLeft: '2rem', width: 220 }}
                placeholder="Search files..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <label className="adm-btn primary" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <span>{uploading ? 'Uploading...' : 'Upload Image / Video'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,video/mp4,video/webm"
                multiple
                hidden
                disabled={uploading}
                onChange={handleUpload}
              />
            </label>
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading media...</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: 'var(--adm-muted)' }}>No media assets uploaded yet.</p>
        ) : (
          <div className="adm-media-grid">
            {filtered.map((asset) => (
              <div key={asset.id} className="adm-media-card">
                <div className="adm-media-thumb">
                  {asset.mime_type.startsWith('video/') ? (
                    <video src={asset.public_url} controls muted />
                  ) : (
                    <img src={asset.public_url} alt={asset.alt_text || asset.file_name} />
                  )}
                </div>
                <div style={{ padding: '0.8rem', display: 'grid', gap: '0.45rem' }}>
                  <strong style={{ fontSize: '0.86rem', wordBreak: 'break-all' }}>{asset.file_name}</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>
                    {asset.mime_type} · {formatBytes(asset.size_bytes)}
                  </span>
                  <div className="adm-row">
                    <button type="button" className="adm-btn sm" onClick={() => copyUrl(asset)}>
                      <Copy size={13} />
                      <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                    </button>
                    <label className="adm-btn sm" style={{ cursor: 'pointer' }} title="Replace file">
                      <RefreshCw size={13} />
                      <input
                        type="file"
                        accept="image/*,video/mp4,video/webm"
                        hidden
                        onChange={(e) => handleReplace(asset, e)}
                      />
                    </label>
                    <button type="button" className="adm-btn sm danger" onClick={() => handleDelete(asset)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

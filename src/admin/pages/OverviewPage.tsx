import { useEffect, useState } from 'react'
import { ExternalLink, FolderKanban, Mail, Sparkles, Wrench } from 'lucide-react'
import { fetchDashboardOverview } from '../../lib/contentService'
import type { DashboardOverview } from '../../types/cms'

export default function OverviewPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [stats, setStats] = useState<DashboardOverview | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardOverview()
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load overview.'))
  }, [])

  return (
    <>
      {error && <div className="adm-alert error">{error}</div>}

      <div className="adm-grid-stats">
        <div className="adm-stat">
          <span className="adm-stat-label">Published Projects</span>
          <span className="adm-stat-val">{stats ? stats.publishedProjects : '—'}</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-label">Draft Projects</span>
          <span className="adm-stat-val">{stats ? stats.draftProjects : '—'}</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-label">Skills Count</span>
          <span className="adm-stat-val">{stats ? stats.skillsCount : '—'}</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-label">Unread Messages</span>
          <span className="adm-stat-val">{stats ? stats.unreadMessages : '—'}</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-label">Media Assets</span>
          <span className="adm-stat-val">{stats ? stats.mediaCount : '—'}</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-label">Publication Status</span>
          <span className="adm-stat-val" style={{ fontSize: '1.35rem' }}>
            {stats ? (stats.sitePublished ? 'Live' : 'Unpublished') : '—'}
          </span>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <h2>Content Status</h2>
          <span className="adm-badge">
            Last updated: {stats?.lastUpdate ? new Date(stats.lastUpdate).toLocaleString() : 'Not recorded'}
          </span>
        </div>
        <p style={{ color: 'var(--adm-muted)', fontSize: '0.9rem' }}>
          All metrics above are queried live from your Supabase PostgreSQL database.
        </p>
        <div className="adm-row">
          <button type="button" className="adm-btn primary" onClick={() => onNavigate('/admin/hero/')}>
            <Sparkles size={15} />
            <span>Edit Hero</span>
          </button>
          <button type="button" className="adm-btn" onClick={() => onNavigate('/admin/projects/')}>
            <FolderKanban size={15} />
            <span>Manage Projects</span>
          </button>
          <button type="button" className="adm-btn" onClick={() => onNavigate('/admin/skills/')}>
            <Wrench size={15} />
            <span>Manage Skills</span>
          </button>
          <button type="button" className="adm-btn" onClick={() => onNavigate('/admin/messages/')}>
            <Mail size={15} />
            <span>Inbox ({stats?.unreadMessages ?? 0} unread)</span>
          </button>
          <a className="adm-btn" href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={15} />
            <span>Open Public Site</span>
          </a>
        </div>
      </div>
    </>
  )
}

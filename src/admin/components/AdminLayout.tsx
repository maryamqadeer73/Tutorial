import { useState, type ReactNode } from 'react'
import {
  Compass,
  ExternalLink,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  Settings,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'

export type AdminRouteKey =
  | 'dashboard'
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'process'
  | 'navigation'
  | 'media'
  | 'messages'
  | 'seo'
  | 'settings'

type NavEntry = {
  key: AdminRouteKey
  label: string
  path: string
  icon: typeof LayoutDashboard
}

export const ADMIN_NAV_ITEMS: NavEntry[] = [
  { key: 'dashboard', label: 'Overview', path: '/admin/dashboard/', icon: LayoutDashboard },
  { key: 'hero', label: 'Hero', path: '/admin/hero/', icon: Sparkles },
  { key: 'about', label: 'About', path: '/admin/about/', icon: User },
  { key: 'skills', label: 'Skills', path: '/admin/skills/', icon: Wrench },
  { key: 'projects', label: 'Projects', path: '/admin/projects/', icon: FolderKanban },
  { key: 'process', label: 'Process', path: '/admin/process/', icon: Layers },
  { key: 'navigation', label: 'Navigation', path: '/admin/navigation/', icon: Compass },
  { key: 'media', label: 'Media Library', path: '/admin/media/', icon: ImageIcon },
  { key: 'messages', label: 'Messages', path: '/admin/messages/', icon: Mail },
  { key: 'seo', label: 'SEO', path: '/admin/seo/', icon: Globe },
  { key: 'settings', label: 'Settings', path: '/admin/settings/', icon: Settings },
]

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'draft' | 'error'

export default function AdminLayout({
  activeRoute,
  pageTitle,
  saveStatus = 'idle',
  saveMessage,
  sitePublished = true,
  onNavigate,
  children,
}: {
  activeRoute: AdminRouteKey
  pageTitle: string
  saveStatus?: SaveStatus
  saveMessage?: string
  sitePublished?: boolean
  onNavigate: (path: string) => void
  children: ReactNode
}) {
  const { user, signOut } = useAdminAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleNav = (path: string) => {
    setSidebarOpen(false)
    onNavigate(path)
  }

  return (
    <div className="adm-root">
      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Admin Navigation">
        <div className="adm-brand">
          <span>
            DEV<b>/</b>ADMIN
          </span>
          <button
            className="adm-btn sm adm-mobile-toggle"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="adm-nav">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.key}
                type="button"
                className={`adm-nav-btn ${activeRoute === item.key ? 'active' : ''}`}
                onClick={() => handleNav(item.path)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            )
          })}

          <button
            type="button"
            className="adm-nav-btn logout"
            onClick={() => {
              void signOut().then(() => onNavigate('/admin/login/'))
            }}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-btn sm adm-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={16} />
            </button>
            <h1 className="adm-topbar-title">{pageTitle}</h1>
            <span className={`adm-badge ${sitePublished ? 'ok' : 'danger'}`}>
              {sitePublished ? 'Live' : 'Unpublished'}
            </span>
          </div>

          <div className="adm-topbar-right">
            {saveStatus !== 'idle' && (
              <span
                className={`adm-badge ${
                  saveStatus === 'error' ? 'danger' : saveStatus === 'saved' ? 'ok' : 'accent'
                }`}
              >
                {saveMessage ||
                  (saveStatus === 'saving'
                    ? 'Saving...'
                    : saveStatus === 'saved'
                      ? 'Published & Saved'
                      : saveStatus === 'draft'
                        ? 'Draft Saved'
                        : 'Save Error')}
              </span>
            )}
            <a className="adm-btn sm" href="/" target="_blank" rel="noreferrer">
              <ExternalLink size={14} />
              <span>Preview Website</span>
            </a>
            <span className="adm-badge" title={user?.email || ''}>
              {user?.email || 'Admin'}
            </span>
          </div>
        </header>

        <main className="adm-content">{children}</main>
      </div>
    </div>
  )
}

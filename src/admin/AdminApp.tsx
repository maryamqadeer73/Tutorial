import { useCallback, useEffect, useState } from 'react'
import './admin.css'
import { AdminAuthProvider, useAdminAuth } from './AdminAuthContext'
import AdminLayout, { ADMIN_NAV_ITEMS, type AdminRouteKey, type SaveStatus } from './components/AdminLayout'
import LoginPage from './pages/LoginPage'
import OverviewPage from './pages/OverviewPage'
import HeroEditorPage from './pages/HeroEditorPage'
import AboutEditorPage from './pages/AboutEditorPage'
import SkillsEditorPage from './pages/SkillsEditorPage'
import ProjectsEditorPage from './pages/ProjectsEditorPage'
import ProcessEditorPage from './pages/ProcessEditorPage'
import NavigationEditorPage from './pages/NavigationEditorPage'
import MediaLibraryPage from './pages/MediaLibraryPage'
import MessagesInboxPage from './pages/MessagesInboxPage'
import SeoEditorPage from './pages/SeoEditorPage'
import SettingsEditorPage from './pages/SettingsEditorPage'

function normalizeAdminPath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/admin'
  return clean
}

function resolveRouteKey(pathname: string): AdminRouteKey | 'login' | 'reset-password' {
  const norm = normalizeAdminPath(pathname)
  if (norm === '/admin' || norm === '/admin/login') return 'login'
  if (norm === '/admin/reset-password') return 'reset-password'
  const segment = norm.replace(/^\/admin\//, '') as AdminRouteKey
  const found = ADMIN_NAV_ITEMS.find((i) => i.key === segment)
  return found ? found.key : 'dashboard'
}

function AdminRouter() {
  const { loading, user, isAdmin } = useAdminAuth()
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [saveMessage, setSaveMessage] = useState<string | undefined>(undefined)

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
      setPathname(nextPath)
      setSaveStatus('idle')
      setSaveMessage(undefined)
    }
  }, [])

  const handleSaveStatus = useCallback((status: SaveStatus, message?: string) => {
    setSaveStatus(status)
    setSaveMessage(message)
  }, [])

  const route = resolveRouteKey(pathname)

  useEffect(() => {
    document.title = 'Admin Dashboard — DEV/FOLIO'
  }, [route])

  if (loading) {
    return (
      <div className="adm-login-wrap">
        <div className="adm-login-card" style={{ textAlign: 'center' }}>
          <p>Verifying administrator session...</p>
        </div>
      </div>
    )
  }

  if (route === 'reset-password') {
    return <LoginPage mode="reset-password" onSuccess={() => navigate('/admin/dashboard/')} onNavigate={navigate} />
  }

  // Unauthenticated or non-admin users are always gated to login
  if (!user || !isAdmin) {
    return <LoginPage mode="login" onSuccess={() => navigate('/admin/dashboard/')} onNavigate={navigate} />
  }

  // Authenticated admin visiting /admin/ or /admin/login/ -> redirect to /admin/dashboard/
  const activeRoute: AdminRouteKey = route === 'login' ? 'dashboard' : route
  const navMeta = ADMIN_NAV_ITEMS.find((i) => i.key === activeRoute) || ADMIN_NAV_ITEMS[0]

  return (
    <AdminLayout
      activeRoute={activeRoute}
      pageTitle={navMeta.label}
      saveStatus={saveStatus}
      saveMessage={saveMessage}
      onNavigate={navigate}
    >
      {activeRoute === 'dashboard' && <OverviewPage onNavigate={navigate} />}
      {activeRoute === 'hero' && <HeroEditorPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'about' && <AboutEditorPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'skills' && <SkillsEditorPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'projects' && <ProjectsEditorPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'process' && <ProcessEditorPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'navigation' && <NavigationEditorPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'media' && <MediaLibraryPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'messages' && <MessagesInboxPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'seo' && <SeoEditorPage onSaveStatus={handleSaveStatus} />}
      {activeRoute === 'settings' && <SettingsEditorPage onSaveStatus={handleSaveStatus} />}
    </AdminLayout>
  )
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminRouter />
    </AdminAuthProvider>
  )
}

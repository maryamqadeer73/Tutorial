import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/globals.css'

const PublicApp = lazy(() => import('./App'))
const AdminApp = lazy(() => import('./admin/AdminApp'))

function Root() {
  const isAdminRoute = window.location.pathname.startsWith('/admin')

  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100vh',
            background: '#080808',
            color: '#A0A0A0',
            display: 'grid',
            placeItems: 'center',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          Loading...
        </div>
      }
    >
      {isAdminRoute ? <AdminApp /> : <PublicApp />}
    </Suspense>
  )
}

createRoot(document.getElementById('root')!).render(<Root />)

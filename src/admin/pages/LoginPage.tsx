import { useState, type FormEvent } from 'react'
import { Lock } from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'

export default function LoginPage({
  mode = 'login',
  onSuccess,
  onNavigate,
}: {
  mode?: 'login' | 'reset-password'
  onSuccess: () => void
  onNavigate: (path: string) => void
}) {
  const { configured, signIn, requestPasswordReset, updatePassword } = useAdminAuth()
  const [view, setView] = useState<'login' | 'forgot' | 'update'>(mode === 'reset-password' ? 'update' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setBusy(true)
    const res = await signIn(email, password)
    setBusy(false)
    if (res.ok) {
      onSuccess()
    } else {
      setMessage({ type: 'error', text: res.error || 'Authentication failed.' })
    }
  }

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setBusy(true)
    const res = await requestPasswordReset(email)
    setBusy(false)
    if (res.ok) {
      setMessage({ type: 'ok', text: 'If an admin account matches this email, a recovery link has been sent.' })
    } else {
      setMessage({ type: 'error', text: res.error || 'Could not send reset email.' })
    }
  }

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault()
    setMessage(null)
    if (newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters.' })
      return
    }
    setBusy(true)
    const res = await updatePassword(newPassword)
    setBusy(false)
    if (res.ok) {
      setMessage({ type: 'ok', text: 'Password updated. You can now continue to the dashboard.' })
      setTimeout(() => onNavigate('/admin/dashboard/'), 1000)
    } else {
      setMessage({ type: 'error', text: res.error || 'Failed to update password.' })
    }
  }

  return (
    <div className="adm-login-wrap">
      <div className="adm-login-card">
        <div className="adm-row" style={{ justifyContent: 'space-between' }}>
          <span className="adm-brand" style={{ padding: 0 }}>
            DEV<b>/</b>ADMIN
          </span>
          <span className="adm-badge accent">
            <Lock size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Restricted
          </span>
        </div>

        {!configured && (
          <div className="adm-alert error">
            Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to
            your environment variables.
          </div>
        )}

        {view === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.5rem' }}>Administrator Sign In</h1>
              <p style={{ color: 'var(--adm-muted)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                Authorized administrators only.
              </p>
            </div>
            <div className="adm-field">
              <label htmlFor="adm-email">Email</label>
              <input
                id="adm-email"
                className="adm-input"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label htmlFor="adm-password">Password</label>
              <input
                id="adm-password"
                className="adm-input"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {message && <div className={`adm-alert ${message.type}`}>{message.text}</div>}
            <button type="submit" className="adm-btn primary" disabled={busy || !configured}>
              {busy ? 'Signing in...' : 'Sign In'}
            </button>
            <div className="adm-row" style={{ justifyContent: 'space-between' }}>
              <button
                type="button"
                className="adm-btn sm"
                onClick={() => {
                  setMessage(null)
                  setView('forgot')
                }}
              >
                Forgot password?
              </button>
              <a href="/" className="adm-btn sm">
                Back to website
              </a>
            </div>
          </form>
        )}

        {view === 'forgot' && (
          <form onSubmit={handleForgot} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.4rem' }}>Reset Password</h1>
              <p style={{ color: 'var(--adm-muted)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                Enter your admin email to receive a password recovery link.
              </p>
            </div>
            <div className="adm-field">
              <label htmlFor="adm-reset-email">Admin Email</label>
              <input
                id="adm-reset-email"
                className="adm-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {message && <div className={`adm-alert ${message.type}`}>{message.text}</div>}
            <button type="submit" className="adm-btn primary" disabled={busy || !configured}>
              {busy ? 'Sending...' : 'Send Recovery Link'}
            </button>
            <button
              type="button"
              className="adm-btn sm"
              onClick={() => {
                setMessage(null)
                setView('login')
              }}
            >
              Back to Sign In
            </button>
          </form>
        )}

        {view === 'update' && (
          <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.4rem' }}>Set New Password</h1>
              <p style={{ color: 'var(--adm-muted)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                Choose a strong password (minimum 8 characters).
              </p>
            </div>
            <div className="adm-field">
              <label htmlFor="adm-new-pass">New Password</label>
              <input
                id="adm-new-pass"
                className="adm-input"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            {message && <div className={`adm-alert ${message.type}`}>{message.text}</div>}
            <button type="submit" className="adm-btn primary" disabled={busy}>
              {busy ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

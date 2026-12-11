import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'

type AdminAuthState = {
  loading: boolean
  configured: boolean
  session: Session | null
  user: User | null
  isAdmin: boolean
  adminRole: string | null
  error: string | null
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signOut: () => Promise<void>
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>
  updatePassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>
}

const AdminAuthContext = createContext<AdminAuthState | null>(null)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminRole, setAdminRole] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const verifyAdminRow = useCallback(async (user: User | null) => {
    const supabase = getSupabaseClient()
    if (!supabase || !user) {
      setIsAdmin(false)
      setAdminRole(null)
      return false
    }

    const { data, error: rowErr } = await supabase
      .from('admin_users')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle()

    if (rowErr || !data) {
      setIsAdmin(false)
      setAdminRole(null)
      return false
    }

    setIsAdmin(true)
    setAdminRole(data.role)
    return true
  }, [])

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true
    supabase.auth.getSession().then(async ({ data, error: sessErr }) => {
      if (!active) return
      if (sessErr) {
        setError(sessErr.message)
        setLoading(false)
        return
      }
      setSession(data.session)
      await verifyAdminRow(data.session?.user ?? null)
      if (active) setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      void verifyAdminRow(nextSession?.user ?? null)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [verifyAdminRow])

  const signIn = async (email: string, password: string) => {
    const supabase = getSupabaseClient()
    if (!supabase) {
      return { ok: false, error: 'Supabase environment variables are not configured.' }
    }
    setError(null)
    const { data, error: authErr } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (authErr) {
      return { ok: false, error: authErr.message }
    }
    const allowed = await verifyAdminRow(data.user)
    if (!allowed) {
      await supabase.auth.signOut()
      return { ok: false, error: 'This account is not authorized as a portfolio administrator.' }
    }
    return { ok: true }
  }

  const signOut = async () => {
    const supabase = getSupabaseClient()
    if (supabase) await supabase.auth.signOut()
    setSession(null)
    setIsAdmin(false)
    setAdminRole(null)
  }

  const requestPasswordReset = async (email: string) => {
    const supabase = getSupabaseClient()
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' }
    const redirectTo = `${window.location.origin}/admin/reset-password/`
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
    if (resetErr) return { ok: false, error: resetErr.message }
    return { ok: true }
  }

  const updatePassword = async (newPassword: string) => {
    const supabase = getSupabaseClient()
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' }
    const { error: updErr } = await supabase.auth.updateUser({ password: newPassword })
    if (updErr) return { ok: false, error: updErr.message }
    return { ok: true }
  }

  return (
    <AdminAuthContext.Provider
      value={{
        loading,
        configured: isSupabaseConfigured,
        session,
        user: session?.user ?? null,
        isAdmin,
        adminRole,
        error,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  return ctx
}

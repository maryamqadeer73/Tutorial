import { createClient } from '@supabase/supabase-js'

type Req = {
  method?: string
  body?: unknown
  headers?: Record<string, string | string[] | undefined>
}

type Res = {
  status: (code: number) => Res
  json: (data: unknown) => void
  setHeader: (name: string, value: string) => void
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default async function handler(req: Req, res: Res) {
  res.setHeader('Content-Type', 'application/json')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return res.status(503).json({
      error: 'Backend is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in Vercel environment variables.',
    })
  }

  let body: Record<string, unknown> = {}
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : ((req.body as Record<string, unknown>) || {})
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload.' })
  }

  // Honeypot spam protection — bots fill hidden fields
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(200).json({ ok: true })
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''

  if (name.length < 1 || name.length > 120) {
    return res.status(400).json({ error: 'Please provide a valid name (1–120 characters).' })
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Please provide a valid email address.' })
  }
  if (subject.length > 200) {
    return res.status(400).json({ error: 'Subject must be 200 characters or fewer.' })
  }
  if (message.length < 5 || message.length > 5000) {
    return res.status(400).json({ error: 'Message must be between 5 and 5000 characters.' })
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
  })

  const { error } = await supabase.from('contact_messages').insert({
    name,
    email,
    subject,
    message,
    status: 'unread',
  })

  if (error) {
    return res.status(500).json({ error: 'Failed to save message. Please try again later.' })
  }

  return res.status(201).json({ ok: true })
}

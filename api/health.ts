type Req = { method?: string }
type Res = {
  status: (code: number) => Res
  json: (data: unknown) => void
  setHeader: (name: string, value: string) => void
}

export default function handler(req: Req, res: Res) {
  res.setHeader('Content-Type', 'application/json')
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const configured = Boolean(
    (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) &&
      (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY)
  )

  return res.status(200).json({
    ok: true,
    supabaseConfigured: configured,
    timestamp: new Date().toISOString(),
  })
}

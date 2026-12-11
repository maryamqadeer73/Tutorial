import { DEFAULT_PORTFOLIO_DATA } from '../data/defaults'
import { getSupabaseClient, MEDIA_BUCKET } from './supabase'
import type {
  ContactMessage,
  ContentRevision,
  DashboardOverview,
  MediaAsset,
  NavItem,
  ProcessStep,
  ProjectItem,
  PublicPortfolioData,
  SectionDataMap,
  SectionKey,
  SiteContentRow,
  SkillItem,
} from '../types/cms'

const PUBLIC_CACHE_KEY = 'portfolio_public_cache_v1'
const PUBLIC_CACHE_TTL_MS = 30_000

function readCache(): PublicPortfolioData | null {
  try {
    const raw = sessionStorage.getItem(PUBLIC_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { ts: number; data: PublicPortfolioData }
    if (Date.now() - parsed.ts > PUBLIC_CACHE_TTL_MS) return null
    return parsed.data
  } catch {
    return null
  }
}

function writeCache(data: PublicPortfolioData): void {
  try {
    sessionStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }))
  } catch {
    // ignore storage quota errors
  }
}

export function clearPublicCache(): void {
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY)
  } catch {
    // ignore
  }
}

export async function fetchPublicPortfolioData(forceRefresh = false): Promise<PublicPortfolioData> {
  if (!forceRefresh) {
    const cached = readCache()
    if (cached) return cached
  }

  const supabase = getSupabaseClient()
  if (!supabase) return DEFAULT_PORTFOLIO_DATA

  try {
    const [sectionsRes, skillsRes, projectsRes, processRes, navRes] = await Promise.all([
      supabase.from('site_content').select('section_key, published_data, is_published').eq('is_published', true),
      supabase.from('skills').select('*').eq('enabled', true).order('sort_order', { ascending: true }),
      supabase.from('projects').select('*').eq('published', true).order('sort_order', { ascending: true }),
      supabase.from('process_steps').select('*').eq('enabled', true).order('sort_order', { ascending: true }),
      supabase.from('navigation_items').select('*').eq('enabled', true).order('sort_order', { ascending: true }),
    ])

    if (sectionsRes.error) throw sectionsRes.error

    const data: PublicPortfolioData = {
      ...DEFAULT_PORTFOLIO_DATA,
      source: 'supabase',
    }

    for (const row of sectionsRes.data || []) {
      const key = row.section_key as SectionKey
      if (row.published_data && Object.keys(row.published_data).length > 0) {
        if (key === 'hero') data.hero = { ...DEFAULT_PORTFOLIO_DATA.hero, ...row.published_data }
        if (key === 'about') data.about = { ...DEFAULT_PORTFOLIO_DATA.about, ...row.published_data }
        if (key === 'contact') data.contact = { ...DEFAULT_PORTFOLIO_DATA.contact, ...row.published_data }
        if (key === 'seo') data.seo = { ...DEFAULT_PORTFOLIO_DATA.seo, ...row.published_data }
        if (key === 'settings') data.settings = { ...DEFAULT_PORTFOLIO_DATA.settings, ...row.published_data }
      }
    }

    if (!skillsRes.error && skillsRes.data) data.skills = skillsRes.data as SkillItem[]
    if (!projectsRes.error && projectsRes.data) data.projects = projectsRes.data as ProjectItem[]
    if (!processRes.error && processRes.data) data.process = processRes.data as ProcessStep[]
    if (!navRes.error && navRes.data) data.navigation = navRes.data as NavItem[]

    writeCache(data)
    return data
  } catch {
    return DEFAULT_PORTFOLIO_DATA
  }
}

export async function submitContactMessage(payload: {
  name: string
  email: string
  subject?: string
  message: string
  website?: string
}): Promise<{ ok: boolean; error?: string }> {
  // Try Vercel serverless API first (supports server-side validation + honeypot)
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) return { ok: true }
    if (res.status !== 404) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string }
      return { ok: false, error: errData.error || 'Failed to send message.' }
    }
  } catch {
    // Fallback to direct Supabase insert during local `vite` dev without `vercel dev`
  }

  if (payload.website && payload.website.trim().length > 0) {
    return { ok: true }
  }

  const supabase = getSupabaseClient()
  if (!supabase) {
    return { ok: false, error: 'Backend is not configured yet.' }
  }

  const { error } = await supabase.from('contact_messages').insert({
    name: payload.name.trim(),
    email: payload.email.trim(),
    subject: (payload.subject || '').trim(),
    message: payload.message.trim(),
    status: 'unread',
  })

  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

// ============================================================================
// ADMIN CRUD OPERATIONS (Protected by Supabase Auth + RLS is_admin())
// ============================================================================

export async function fetchSectionRow<K extends SectionKey>(key: K): Promise<SiteContentRow<K> | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return null
  const { data, error } = await supabase.from('site_content').select('*').eq('section_key', key).maybeSingle()
  if (error) throw error
  return data as SiteContentRow<K> | null
}

export async function saveSectionDraft<K extends SectionKey>(
  key: K,
  draftData: SectionDataMap[K],
  userId?: string
): Promise<SiteContentRow<K>> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data: existing } = await supabase.from('site_content').select('published_data, is_published').eq('section_key', key).maybeSingle()

  const { data, error } = await supabase
    .from('site_content')
    .upsert({
      section_key: key,
      draft_data: draftData,
      published_data: existing?.published_data ?? draftData,
      is_published: existing?.is_published ?? true,
      updated_by: userId ?? null,
    })
    .select()
    .single()

  if (error) throw error

  await supabase.from('content_revisions').insert({
    section_key: key,
    snapshot: draftData as Record<string, unknown>,
    action: 'draft',
    created_by: userId ?? null,
  })

  return data as SiteContentRow<K>
}

export async function publishSection<K extends SectionKey>(
  key: K,
  dataToPublish: SectionDataMap[K],
  userId?: string
): Promise<SiteContentRow<K>> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data, error } = await supabase
    .from('site_content')
    .upsert({
      section_key: key,
      draft_data: dataToPublish,
      published_data: dataToPublish,
      is_published: true,
      updated_by: userId ?? null,
      published_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) throw error

  await supabase.from('content_revisions').insert({
    section_key: key,
    snapshot: dataToPublish as Record<string, unknown>,
    action: 'publish',
    created_by: userId ?? null,
  })

  clearPublicCache()
  return data as SiteContentRow<K>
}

export async function unpublishSection<K extends SectionKey>(key: K, userId?: string): Promise<SiteContentRow<K>> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data, error } = await supabase
    .from('site_content')
    .update({ is_published: false, updated_by: userId ?? null })
    .eq('section_key', key)
    .select()
    .single()

  if (error) throw error

  await supabase.from('content_revisions').insert({
    section_key: key,
    snapshot: (data as SiteContentRow<K>).draft_data as Record<string, unknown>,
    action: 'unpublish',
    created_by: userId ?? null,
  })

  clearPublicCache()
  return data as SiteContentRow<K>
}

export async function fetchRevisions(sectionKey: string, limit = 10): Promise<ContentRevision[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('content_revisions')
    .select('*')
    .eq('section_key', sectionKey)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data || []) as ContentRevision[]
}

// Skills
export async function fetchAllSkills(): Promise<SkillItem[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('skills').select('*').order('sort_order', { ascending: true })
  if (error) throw error
  return (data || []) as SkillItem[]
}

export async function upsertSkill(skill: Partial<SkillItem> & { category: string; name: string }): Promise<SkillItem> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.from('skills').upsert(skill).select().single()
  if (error) throw error
  clearPublicCache()
  return data as SkillItem
}

export async function deleteSkill(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('skills').delete().eq('id', id)
  if (error) throw error
  clearPublicCache()
}

// Projects
export async function fetchAllProjects(): Promise<ProjectItem[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('projects').select('*').order('sort_order', { ascending: true })
  if (error) throw error
  return (data || []) as ProjectItem[]
}

export async function upsertProject(
  project: Partial<ProjectItem> & { slug: string; name: string }
): Promise<ProjectItem> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.from('projects').upsert(project).select().single()
  if (error) throw error
  clearPublicCache()
  return data as ProjectItem
}

export async function deleteProject(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) throw error
  clearPublicCache()
}

// Process
export async function fetchAllProcessSteps(): Promise<ProcessStep[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('process_steps').select('*').order('sort_order', { ascending: true })
  if (error) throw error
  return (data || []) as ProcessStep[]
}

export async function upsertProcessStep(
  step: Partial<ProcessStep> & { title: string; description: string }
): Promise<ProcessStep> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.from('process_steps').upsert(step).select().single()
  if (error) throw error
  clearPublicCache()
  return data as ProcessStep
}

export async function deleteProcessStep(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('process_steps').delete().eq('id', id)
  if (error) throw error
  clearPublicCache()
}

// Navigation
export async function fetchAllNavItems(): Promise<NavItem[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('navigation_items').select('*').order('sort_order', { ascending: true })
  if (error) throw error
  return (data || []) as NavItem[]
}

export async function upsertNavItem(item: Partial<NavItem> & { label: string; href: string }): Promise<NavItem> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.from('navigation_items').upsert(item).select().single()
  if (error) throw error
  clearPublicCache()
  return data as NavItem
}

export async function deleteNavItem(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('navigation_items').delete().eq('id', id)
  if (error) throw error
  clearPublicCache()
}

// Media Library
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
])
const MAX_FILE_BYTES = 50 * 1024 * 1024

export async function fetchMediaAssets(): Promise<MediaAsset[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('media_assets').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return (data || []) as MediaAsset[]
}

export async function uploadMediaAsset(file: File, userId?: string, altText = ''): Promise<MediaAsset> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error(`Unsupported file type (${file.type || 'unknown'}). Allowed: JPG, PNG, WebP, GIF, SVG, MP4, WebM.`)
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('File exceeds the 50 MB limit.')
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const storagePath = `uploads/${Date.now()}-${safeName}`

  const { error: uploadErr } = await supabase.storage.from(MEDIA_BUCKET).upload(storagePath, file, {
    contentType: file.type,
    upsert: false,
  })
  if (uploadErr) throw uploadErr

  const { data: urlData } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath)

  const { data, error: dbErr } = await supabase
    .from('media_assets')
    .insert({
      storage_path: storagePath,
      public_url: urlData.publicUrl,
      file_name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
      alt_text: altText,
      uploaded_by: userId ?? null,
    })
    .select()
    .single()

  if (dbErr) throw dbErr
  return data as MediaAsset
}

export async function replaceMediaAsset(asset: MediaAsset, newFile: File): Promise<MediaAsset> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  if (!ALLOWED_MIME_TYPES.has(newFile.type)) {
    throw new Error(`Unsupported file type (${newFile.type || 'unknown'}).`)
  }
  if (newFile.size > MAX_FILE_BYTES) {
    throw new Error('File exceeds the 50 MB limit.')
  }

  const { error: uploadErr } = await supabase.storage.from(MEDIA_BUCKET).upload(asset.storage_path, newFile, {
    contentType: newFile.type,
    upsert: true,
  })
  if (uploadErr) throw uploadErr

  const { data, error: dbErr } = await supabase
    .from('media_assets')
    .update({
      file_name: newFile.name,
      mime_type: newFile.type,
      size_bytes: newFile.size,
    })
    .eq('id', asset.id)
    .select()
    .single()

  if (dbErr) throw dbErr
  clearPublicCache()
  return data as MediaAsset
}

export async function findMediaUsages(publicUrl: string): Promise<string[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const usages: string[] = []

  const [projectsRes, sectionsRes] = await Promise.all([
    supabase.from('projects').select('name, cover_image_url, gallery_urls'),
    supabase.from('site_content').select('section_key, draft_data, published_data'),
  ])

  for (const p of projectsRes.data || []) {
    if (p.cover_image_url === publicUrl || (Array.isArray(p.gallery_urls) && p.gallery_urls.includes(publicUrl))) {
      usages.push(`Project: ${p.name}`)
    }
  }

  for (const s of sectionsRes.data || []) {
    const serialized = JSON.stringify([s.draft_data, s.published_data])
    if (serialized.includes(publicUrl)) {
      usages.push(`Section: ${s.section_key}`)
    }
  }

  return usages
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')

  const usages = await findMediaUsages(asset.public_url)
  if (usages.length > 0) {
    throw new Error(`Cannot delete: asset is currently used in ${usages.join(', ')}.`)
  }

  const { error: storageErr } = await supabase.storage.from(MEDIA_BUCKET).remove([asset.storage_path])
  if (storageErr) throw storageErr

  const { error: dbErr } = await supabase.from('media_assets').delete().eq('id', asset.id)
  if (dbErr) throw dbErr
}

// Contact Messages
export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return (data || []) as ContactMessage[]
}

export async function updateMessageStatus(id: string, status: ContactMessage['status']): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteContactMessage(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('contact_messages').delete().eq('id', id)
  if (error) throw error
}

// Dashboard Overview
export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    return {
      publishedProjects: 0,
      draftProjects: 0,
      skillsCount: 0,
      unreadMessages: 0,
      totalMessages: 0,
      mediaCount: 0,
      lastUpdate: null,
      sitePublished: true,
    }
  }

  const [projectsRes, skillsRes, messagesRes, mediaRes, sectionsRes] = await Promise.all([
    supabase.from('projects').select('published, updated_at'),
    supabase.from('skills').select('id', { count: 'exact', head: true }),
    supabase.from('contact_messages').select('status'),
    supabase.from('media_assets').select('id', { count: 'exact', head: true }),
    supabase.from('site_content').select('section_key, updated_at, published_data'),
  ])

  const projects = projectsRes.data || []
  const publishedProjects = projects.filter((p) => p.published).length
  const draftProjects = projects.length - publishedProjects

  const messages = messagesRes.data || []
  const unreadMessages = messages.filter((m) => m.status === 'unread').length

  const timestamps = [
    ...projects.map((p) => p.updated_at).filter(Boolean),
    ...(sectionsRes.data || []).map((s) => s.updated_at).filter(Boolean),
  ].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

  const settingsRow = (sectionsRes.data || []).find((s) => s.section_key === 'settings')
  const sitePublished = settingsRow?.published_data?.sitePublished !== false

  return {
    publishedProjects,
    draftProjects,
    skillsCount: skillsRes.count ?? 0,
    unreadMessages,
    totalMessages: messages.length,
    mediaCount: mediaRes.count ?? 0,
    lastUpdate: timestamps[0] || null,
    sitePublished,
  }
}

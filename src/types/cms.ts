export type HeroContent = {
  hud: string
  kicker: string
  heading: string
  subtitle: string
  description: string
  primaryCtaLabel: string
  primaryCtaLink: string
  secondaryCtaLabel: string
  secondaryCtaLink: string
  visible: boolean
}

export type AboutContent = {
  label: string
  heading: string
  lead: string
  body: string
  imageUrl: string
  visible: boolean
}

export type ContactContent = {
  label: string
  heading: string
  lead: string
  email: string
  github: string
  linkedin: string
  availability: string
  ctaLabel: string
  formEnabled: boolean
}

export type SeoContent = {
  siteTitle: string
  metaDescription: string
  homeTitle: string
  homeDescription: string
  ogTitle: string
  ogDescription: string
  ogImage: string
  canonicalUrl: string
  allowIndexing: boolean
}

export type SettingsContent = {
  brandName: string
  footerText: string
  accentColor: string
  projectsHeading: string
  projectsNote: string
  skillsHeading: string
  processHeading: string
  sitePublished: boolean
}

export type SectionKey = 'hero' | 'about' | 'contact' | 'seo' | 'settings'

export type SectionDataMap = {
  hero: HeroContent
  about: AboutContent
  contact: ContactContent
  seo: SeoContent
  settings: SettingsContent
}

export type SiteContentRow<K extends SectionKey = SectionKey> = {
  section_key: K
  draft_data: SectionDataMap[K]
  published_data: SectionDataMap[K]
  is_published: boolean
  updated_at: string
  published_at: string | null
}

export type SkillItem = {
  id: string
  category: string
  name: string
  sort_order: number
  enabled: boolean
  created_at?: string
  updated_at?: string
}

export type ProjectItem = {
  id: string
  slug: string
  name: string
  tagline: string
  category: string
  short_desc: string
  detail: string
  stack: string[]
  cover_image_url: string | null
  gallery_urls: string[]
  live_url: string | null
  github_url: string | null
  badge_text: string | null
  featured: boolean
  published: boolean
  sort_order: number
  created_at?: string
  updated_at?: string
}

export type ProcessStep = {
  id: string
  title: string
  description: string
  sort_order: number
  enabled: boolean
  created_at?: string
  updated_at?: string
}

export type NavItem = {
  id: string
  label: string
  href: string
  sort_order: number
  enabled: boolean
  created_at?: string
  updated_at?: string
}

export type MediaAsset = {
  id: string
  storage_path: string
  public_url: string
  file_name: string
  mime_type: string
  size_bytes: number
  alt_text: string | null
  uploaded_by?: string | null
  created_at: string
}

export type ContactMessage = {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  status: 'unread' | 'read' | 'archived'
  created_at: string
}

export type ContentRevision = {
  id: string
  section_key: string
  snapshot: Record<string, unknown>
  action: 'draft' | 'publish' | 'unpublish' | 'restore'
  created_at: string
}

export type PublicPortfolioData = {
  hero: HeroContent
  about: AboutContent
  contact: ContactContent
  seo: SeoContent
  settings: SettingsContent
  skills: SkillItem[]
  projects: ProjectItem[]
  process: ProcessStep[]
  navigation: NavItem[]
  source: 'supabase' | 'fallback'
}

export type DashboardOverview = {
  publishedProjects: number
  draftProjects: number
  skillsCount: number
  unreadMessages: number
  totalMessages: number
  mediaCount: number
  lastUpdate: string | null
  sitePublished: boolean
}

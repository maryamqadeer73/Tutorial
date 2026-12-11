import { CONTACT, NAV, PROCESS, PROJECTS, SKILLS } from './content'
import type { PublicPortfolioData, SkillItem, ProjectItem, ProcessStep, NavItem } from '../types/cms'

const defaultSkills: SkillItem[] = SKILLS.flatMap((group, gIdx) =>
  group.items.map((name, iIdx) => ({
    id: `fallback-skill-${gIdx}-${iIdx}`,
    category: group.title,
    name,
    sort_order: gIdx * 10 + iIdx,
    enabled: true,
  }))
)

const defaultProjects: ProjectItem[] = PROJECTS.map((p, idx) => ({
  id: `fallback-project-${p.id}`,
  slug: p.id,
  name: p.name,
  tagline: p.tagline,
  category: p.category,
  short_desc: p.desc,
  detail: p.detail,
  stack: p.stack,
  cover_image_url: null,
  gallery_urls: [],
  live_url: null,
  github_url: null,
  badge_text: 'Concept project',
  featured: idx < 2,
  published: true,
  sort_order: idx,
}))

const defaultProcess: ProcessStep[] = PROCESS.map(([title, description], idx) => ({
  id: `fallback-process-${idx}`,
  title,
  description,
  sort_order: idx,
  enabled: true,
}))

const defaultNav: NavItem[] = NAV.map((label, idx) => ({
  id: `fallback-nav-${idx}`,
  label,
  href: `#${label.toLowerCase()}`,
  sort_order: idx,
  enabled: true,
}))

export const DEFAULT_PORTFOLIO_DATA: PublicPortfolioData = {
  hero: {
    hud: 'SYS.ONLINE — WEBGL / R3F',
    kicker: 'Creative Developer',
    heading: 'Building Digital\nExperiences.',
    subtitle: '',
    description:
      'I design and develop immersive digital experiences through creative technology, thoughtful interfaces, and modern web development.',
    primaryCtaLabel: 'Explore my work',
    primaryCtaLink: '#projects',
    secondaryCtaLabel: 'Let’s connect',
    secondaryCtaLink: '#contact',
    visible: true,
  },
  about: {
    label: 'About',
    heading: 'Beyond Code.\nInto Experiences.',
    lead: 'I’m a fictional developer persona who treats the browser as a stage: interfaces that move, respond and feel spatial, while staying fast and readable.',
    body: 'This site is a portfolio concept. The biography is a placeholder — replace it with your own story, and keep claims you can stand behind. I care about the craft between design and engineering: motion that explains, 3D that serves the idea, and code that stays maintainable.',
    imageUrl: '',
    visible: true,
  },
  contact: {
    label: 'Contact',
    heading: 'Have Something\nInteresting in Mind?',
    lead: 'Let’s create something worth experiencing.',
    email: CONTACT.email,
    github: CONTACT.github,
    linkedin: CONTACT.linkedin,
    availability: 'Available for select projects',
    ctaLabel: 'Start a conversation',
    formEnabled: true,
  },
  seo: {
    siteTitle: 'Creative Developer — Immersive Portfolio',
    metaDescription: 'Immersive 3D creative developer portfolio.',
    homeTitle: 'Creative Developer — Immersive Portfolio',
    homeDescription: 'Immersive 3D creative developer portfolio.',
    ogTitle: 'Creative Developer — Immersive Portfolio',
    ogDescription: 'Immersive 3D creative developer portfolio.',
    ogImage: '',
    canonicalUrl: 'https://tutorial090.vercel.app/',
    allowIndexing: true,
  },
  settings: {
    brandName: 'DEV/FOLIO',
    footerText: 'Creative Developer. Portfolio concept — all projects are fictional.',
    accentColor: '#E5E551',
    projectsHeading: 'Selected Experiments.',
    projectsNote: 'Three fictional concept projects built to demonstrate approach and technique.',
    skillsHeading: 'My Creative Toolkit.',
    processHeading: 'From Concept to Creation.',
    sitePublished: true,
  },
  skills: defaultSkills,
  projects: defaultProjects,
  process: defaultProcess,
  navigation: defaultNav,
  source: 'fallback',
}

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaults'
import { fetchPublicPortfolioData } from '../lib/contentService'
import type { PublicPortfolioData } from '../types/cms'

type ContentContextValue = {
  data: PublicPortfolioData
  loading: boolean
  refresh: () => Promise<void>
}

const ContentContext = createContext<ContentContextValue>({
  data: DEFAULT_PORTFOLIO_DATA,
  loading: false,
  refresh: async () => {},
})

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (!content) return
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function applySeoToDocument(data: PublicPortfolioData) {
  const { seo, settings } = data
  const title = seo.homeTitle || seo.siteTitle
  if (title) document.title = title

  const desc = seo.homeDescription || seo.metaDescription
  if (desc) setMetaTag('name', 'description', desc)
  setMetaTag('property', 'og:title', seo.ogTitle || title)
  setMetaTag('property', 'og:description', seo.ogDescription || desc)
  setMetaTag('property', 'og:type', 'website')
  if (seo.ogImage) setMetaTag('property', 'og:image', seo.ogImage)

  setMetaTag('name', 'robots', seo.allowIndexing ? 'index, follow' : 'noindex, nofollow')

  if (seo.canonicalUrl) {
    let link = document.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'canonical')
      document.head.appendChild(link)
    }
    link.setAttribute('href', seo.canonicalUrl)
  }

  if (settings.accentColor) {
    document.documentElement.style.setProperty('--ac', settings.accentColor)
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicPortfolioData>(DEFAULT_PORTFOLIO_DATA)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async (force = false) => {
    const next = await fetchPublicPortfolioData(force)
    setData(next)
    applySeoToDocument(next)
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh(false)
    const onFocus = () => void refresh(true)
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refresh])

  return (
    <ContentContext.Provider value={{ data, loading, refresh: () => refresh(true) }}>
      {children}
    </ContentContext.Provider>
  )
}

export function usePortfolioContent() {
  return useContext(ContentContext)
}

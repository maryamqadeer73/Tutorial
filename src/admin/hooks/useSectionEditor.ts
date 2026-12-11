import { useCallback, useEffect, useState } from 'react'
import { useAdminAuth } from '../AdminAuthContext'
import type { SaveStatus } from '../components/AdminLayout'
import {
  fetchRevisions,
  fetchSectionRow,
  publishSection,
  saveSectionDraft,
  unpublishSection,
} from '../../lib/contentService'
import type { ContentRevision, SectionDataMap, SectionKey } from '../../types/cms'

export function useSectionEditor<K extends SectionKey>(
  sectionKey: K,
  fallback: SectionDataMap[K],
  onSaveStatus?: (status: SaveStatus, message?: string) => void
) {
  const { user } = useAdminAuth()
  const [form, setForm] = useState<SectionDataMap[K]>(fallback)
  const [baseline, setBaseline] = useState<SectionDataMap[K]>(fallback)
  const [isPublished, setIsPublished] = useState(true)
  const [revisions, setRevisions] = useState<ContentRevision[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [row, revs] = await Promise.all([fetchSectionRow(sectionKey), fetchRevisions(sectionKey)])
      if (row) {
        const merged = { ...fallback, ...(row.draft_data || row.published_data) }
        setForm(merged)
        setBaseline(merged)
        setIsPublished(row.is_published)
      }
      setRevisions(revs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load section data.')
    } finally {
      setLoading(false)
    }
  }, [sectionKey, fallback])

  useEffect(() => {
    void load()
  }, [load])

  const hasUnsavedChanges = JSON.stringify(form) !== JSON.stringify(baseline)

  const saveDraft = async () => {
    setBusy(true)
    setError(null)
    onSaveStatus?.('saving')
    try {
      await saveSectionDraft(sectionKey, form, user?.id)
      setBaseline(form)
      onSaveStatus?.('draft', 'Draft Saved')
      setRevisions(await fetchRevisions(sectionKey))
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save draft.'
      setError(msg)
      onSaveStatus?.('error', msg)
    } finally {
      setBusy(false)
    }
  }

  const publish = async () => {
    setBusy(true)
    setError(null)
    onSaveStatus?.('saving')
    try {
      await publishSection(sectionKey, form, user?.id)
      setBaseline(form)
      setIsPublished(true)
      onSaveStatus?.('saved', 'Published Live')
      setRevisions(await fetchRevisions(sectionKey))
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to publish.'
      setError(msg)
      onSaveStatus?.('error', msg)
    } finally {
      setBusy(false)
    }
  }

  const unpublish = async () => {
    setBusy(true)
    setError(null)
    onSaveStatus?.('saving')
    try {
      await unpublishSection(sectionKey, user?.id)
      setIsPublished(false)
      onSaveStatus?.('draft', 'Unpublished')
      setRevisions(await fetchRevisions(sectionKey))
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to unpublish.'
      setError(msg)
      onSaveStatus?.('error', msg)
    } finally {
      setBusy(false)
    }
  }

  const discardDraft = () => {
    setForm(baseline)
    onSaveStatus?.('idle')
  }

  const restoreRevision = (rev: ContentRevision) => {
    setForm({ ...fallback, ...(rev.snapshot as Partial<SectionDataMap[K]>) })
    onSaveStatus?.('draft', 'Restored to editor (unsaved)')
  }

  return {
    form,
    setForm,
    isPublished,
    hasUnsavedChanges,
    loading,
    busy,
    error,
    revisions,
    saveDraft,
    publish,
    unpublish,
    discardDraft,
    restoreRevision,
  }
}

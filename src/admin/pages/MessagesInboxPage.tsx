import { useCallback, useEffect, useMemo, useState } from 'react'
import { Archive, Check, MailOpen, Search, Trash2 } from 'lucide-react'
import { deleteContactMessage, fetchContactMessages, updateMessageStatus } from '../../lib/contentService'
import type { ContactMessage } from '../../types/cms'
import type { SaveStatus } from '../components/AdminLayout'

export default function MessagesInboxPage({
  onSaveStatus,
}: {
  onSaveStatus: (status: SaveStatus, message?: string) => void
}) {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [selected, setSelected] = useState<ContactMessage | null>(null)
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const list = await fetchContactMessages()
      setMessages(list)
      setSelected((prev) => (prev ? list.find((m) => m.id === prev.id) || null : list[0] || null))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return messages.filter((m) => {
      if (filter !== 'all' && m.status !== filter) return false
      if (!q) return true
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.subject || '').toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      )
    })
  }, [messages, filter, query])

  const setStatus = async (id: string, status: ContactMessage['status']) => {
    onSaveStatus('saving')
    try {
      await updateMessageStatus(id, status)
      onSaveStatus('saved', `Marked ${status}`)
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Failed to update message')
    }
  }

  const remove = async (id: string) => {
    onSaveStatus('saving')
    try {
      await deleteContactMessage(id)
      onSaveStatus('saved', 'Message deleted')
      await load()
    } catch (err) {
      onSaveStatus('error', err instanceof Error ? err.message : 'Failed to delete message')
    }
  }

  return (
    <>
      {error && <div className="adm-alert error">{error}</div>}
      <div className="adm-card">
        <div className="adm-card-head">
          <h2>Contact Inbox ({messages.length})</h2>
          <div className="adm-row">
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#a0a0a0' }}
              />
              <input
                className="adm-input"
                style={{ paddingLeft: '2rem', width: 220 }}
                placeholder="Search messages..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {(['all', 'unread', 'read', 'archived'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`adm-btn sm ${filter === tab ? 'primary' : ''}`}
                onClick={() => setFilter(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading inbox...</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: 'var(--adm-muted)' }}>No messages match this filter.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1rem' }}>
            <div style={{ display: 'grid', gap: '0.5rem', alignContent: 'start' }}>
              {filtered.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelected(m)}
                  className="adm-list-item"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor: selected?.id === m.id ? 'var(--adm-accent)' : undefined,
                  }}
                >
                  <div style={{ width: '100%' }}>
                    <div className="adm-row" style={{ justifyContent: 'space-between' }}>
                      <strong>{m.name}</strong>
                      <span className={`adm-badge ${m.status === 'unread' ? 'accent' : ''}`}>{m.status}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--adm-muted)', marginTop: 4 }}>
                      {m.subject || m.email}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {selected && (
              <div className="adm-card" style={{ background: '#080808' }}>
                <div className="adm-card-head">
                  <div>
                    <h3>{selected.subject || '(No subject)'}</h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--adm-muted)' }}>
                      From {selected.name} &lt;{selected.email}&gt; · {new Date(selected.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className={`adm-badge ${selected.status === 'unread' ? 'accent' : ''}`}>{selected.status}</span>
                </div>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{selected.message}</p>
                <div className="adm-row">
                  {selected.status !== 'read' && (
                    <button type="button" className="adm-btn sm" onClick={() => setStatus(selected.id, 'read')}>
                      <Check size={14} />
                      <span>Mark Read</span>
                    </button>
                  )}
                  {selected.status !== 'unread' && (
                    <button type="button" className="adm-btn sm" onClick={() => setStatus(selected.id, 'unread')}>
                      <MailOpen size={14} />
                      <span>Mark Unread</span>
                    </button>
                  )}
                  {selected.status !== 'archived' && (
                    <button type="button" className="adm-btn sm" onClick={() => setStatus(selected.id, 'archived')}>
                      <Archive size={14} />
                      <span>Archive</span>
                    </button>
                  )}
                  <button type="button" className="adm-btn sm danger" onClick={() => remove(selected.id)}>
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}

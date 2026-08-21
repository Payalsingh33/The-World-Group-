'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, Trash2, Mail, Phone, Building2, FileText, Download, Inbox, Users2, AtSign } from 'lucide-react'
import { card, field, Btn, PageHead, Empty, when } from '@/components/admin/ui'
import { ENQUIRY_STATUSES } from '@/lib/content-schema'
import { cn } from '@/lib/utils'

const LABELS = { new: 'New', contacted: 'Contacted', in_progress: 'In Progress', resolved: 'Resolved' }
const TONES = {
  new: 'bg-royal/10 text-royal dark:bg-white/10 dark:text-white',
  contacted: 'bg-amber-500/15 text-amber-600',
  in_progress: 'bg-blue-500/15 text-blue-600',
  resolved: 'bg-emerald-500/15 text-emerald-600',
}

const Enquiries = () => {
  const [tab, setTab] = useState('enquiries')
  const [status, setStatus] = useState('all')
  const [data, setData] = useState({ enquiries: [], counts: {}, applications: [], subscribers: [] })
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const [e, a, s] = await Promise.all([
      fetch(`/api/admin/enquiries?status=${status}`).then((r) => r.json()),
      fetch('/api/admin/applications').then((r) => r.json()),
      fetch('/api/admin/subscribers').then((r) => r.json()),
    ])
    setData({
      enquiries: e?.enquiries || [],
      counts: e?.counts || {},
      applications: a?.applications || [],
      subscribers: s?.subscribers || [],
    })
    setLoading(false)
  }, [status])

  useEffect(() => {
    load()
  }, [load])

  const setEnquiryStatus = async (id, value) => {
    await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: value }),
    })
    load()
  }

  const remove = async (id) => {
    await fetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' })
    load()
  }

  const total = Object.values(data.counts).reduce((a, b) => a + b, 0)

  return (
    <>
      <PageHead
        title="Contact &amp; Enquiries"
        subtitle={`${total} website enquiries · ${data.applications.length} job applications · ${data.subscribers.length} subscribers`}
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          ['enquiries', 'Enquiries', Inbox],
          ['applications', 'Applications', Users2],
          ['subscribers', 'Subscribers', AtSign],
        ].map(([k, label, Icon]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all',
              tab === k
                ? 'border-gold bg-gold text-navy'
                : 'border-navy/12 text-navy/55 hover:border-navy/30 dark:border-white/12 dark:text-white/55'
            )}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'enquiries' ? (
        <>
          <div className="mt-5 flex flex-wrap gap-2">
            {['all', ...ENQUIRY_STATUSES].map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={cn(
                  'rounded-full border px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-all',
                  status === s
                    ? 'border-royal bg-royal text-white dark:border-gold dark:bg-gold dark:text-navy'
                    : 'border-navy/12 text-navy/50 hover:border-navy/30 dark:border-white/12 dark:text-white/50'
                )}
              >
                {s === 'all' ? `All (${total})` : `${LABELS[s]} (${data.counts[s] || 0})`}
              </button>
            ))}
          </div>

          {loading ? (
            <div className={cn(card, 'mt-6 grid place-items-center p-20 text-navy/40')}>
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : data.enquiries.length === 0 ? (
            <div className="mt-6">
              <Empty>No enquiries in this status.</Empty>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              {data.enquiries.map((e) => (
                <div key={e.id} className={cn(card, 'p-6')}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-[15px] font-semibold text-navy dark:text-white">{e.name}</div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[12px] text-navy/55 dark:text-white/55">
                        <span className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" /> {e.email}
                        </span>
                        {e.company ? (
                          <span className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5" /> {e.company}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <span
                      className={cn(
                        'rounded-full px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em]',
                        TONES[e.status || 'new']
                      )}
                    >
                      {LABELS[e.status || 'new']}
                    </span>
                  </div>

                  <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">{e.subject}</div>
                  <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-navy/65 dark:text-white/65">
                    {e.message}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-navy/8 pt-4 dark:border-white/10">
                    <select
                      value={e.status || 'new'}
                      onChange={(ev) => setEnquiryStatus(e.id, ev.target.value)}
                      className={cn(field, 'w-auto py-2')}
                    >
                      {ENQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {LABELS[s]}
                        </option>
                      ))}
                    </select>
                    <a href={`mailto:${e.email}`}>
                      <Btn variant="ghost" size="sm">
                        <Mail className="h-3.5 w-3.5" /> Reply
                      </Btn>
                    </a>
                    <span className="ml-auto text-[11px] uppercase tracking-[0.14em] text-navy/35 dark:text-white/35">
                      {when(e.createdAt)}
                    </span>
                    <button
                      onClick={() => remove(e.id)}
                      className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-red-500/70 hover:border-red-400 hover:text-red-500 dark:border-white/12"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : null}

      {tab === 'applications' ? (
        <div className="mt-6">
          {data.applications.length === 0 ? (
            <Empty>No job applications yet.</Empty>
          ) : (
            <div className={cn(card, 'divide-y divide-navy/8 overflow-hidden dark:divide-white/10')}>
              {data.applications.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center gap-4 p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-royal to-navy text-[12px] font-bold text-gold">
                    {(a.name || '?').slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-[220px] flex-1">
                    <div className="text-[14px] font-semibold text-navy dark:text-white">{a.name}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-4 text-[12px] text-navy/55 dark:text-white/55">
                      <span className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" /> {a.email}
                      </span>
                      <span>{a.positionTitle || 'General application'}</span>
                    </div>
                    {a.note ? (
                      <p className="mt-2 line-clamp-2 text-[12.5px] text-navy/50 dark:text-white/50">{a.note}</p>
                    ) : null}
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-navy/35 dark:text-white/35">
                    {when(a.createdAt)}
                  </span>
                  {a.cvId ? (
                    <a href={`/api/media/file/${a.cvId}`} target="_blank" rel="noreferrer">
                      <Btn variant="ghost" size="sm">
                        <Download className="h-3.5 w-3.5" /> CV
                      </Btn>
                    </a>
                  ) : (
                    <span className="flex items-center gap-1.5 text-[11px] text-navy/35 dark:text-white/35">
                      <FileText className="h-3.5 w-3.5" /> No CV
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {tab === 'subscribers' ? (
        <div className="mt-6">
          {data.subscribers.length === 0 ? (
            <Empty>No newsletter subscribers yet.</Empty>
          ) : (
            <div className={cn(card, 'p-6')}>
              <div className="flex flex-wrap gap-2.5">
                {data.subscribers.map((s) => (
                  <span
                    key={s.id}
                    className="rounded-full border border-navy/12 bg-ivory px-4 py-2 text-[12.5px] text-navy/70 dark:border-white/12 dark:bg-white/[0.05] dark:text-white/70"
                  >
                    {s.email}
                  </span>
                ))}
              </div>
              <div className="mt-6 border-t border-navy/8 pt-5 dark:border-white/10">
                <a
                  href={`data:text/csv;charset=utf-8,${encodeURIComponent(
                    'email,subscribed\n' + data.subscribers.map((s) => `${s.email},${s.createdAt}`).join('\n')
                  )}`}
                  download="subscribers.csv"
                >
                  <Btn variant="ghost" size="sm">
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </Btn>
                </a>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </>
  )
}

export default Enquiries

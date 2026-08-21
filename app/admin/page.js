'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Building2,
  CheckCircle2,
  EyeOff,
  FileText,
  Images,
  Inbox,
  Newspaper,
  Users2,
  Mail,
  Plus,
  Upload,
  PenLine,
  ArrowUpRight,
  Activity as ActivityIcon,
  Loader2,
} from 'lucide-react'
import { card, PageHead, when } from '@/components/admin/ui'
import { cn } from '@/lib/utils'

const Dashboard = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [])

  const s = data?.stats || {}

  const cards = [
    { label: 'Total companies', value: s.companiesTotal, icon: Building2, tint: 'from-royal to-navy' },
    { label: 'Published', value: s.companiesPublished, icon: CheckCircle2, tint: 'from-emerald-500 to-emerald-700' },
    { label: 'Unpublished', value: s.companiesUnpublished, icon: EyeOff, tint: 'from-navy/70 to-navy' },
    { label: 'Website pages', value: s.pagesTotal, icon: FileText, tint: 'from-gold to-[#b3902a]' },
    { label: 'Uploaded images', value: s.mediaTotal, icon: Images, tint: 'from-royal to-navy' },
    { label: 'News articles', value: s.newsTotal, icon: Newspaper, tint: 'from-gold to-[#b3902a]' },
    { label: 'Enquiries', value: s.enquiriesTotal, icon: Inbox, tint: 'from-royal to-navy' },
    { label: 'Applications', value: s.applicationsTotal, icon: Users2, tint: 'from-emerald-500 to-emerald-700' },
    { label: 'Subscribers', value: s.subscribersTotal, icon: Mail, tint: 'from-gold to-[#b3902a]' },
  ]

  const actions = [
    { label: 'Add Company', href: '/admin/companies?new=1', icon: Plus },
    { label: 'Upload Image', href: '/admin/media', icon: Upload },
    { label: 'Edit Homepage', href: '/admin/content', icon: PenLine, soon: true },
    { label: 'Manage Contacts', href: '/admin/enquiries', icon: Inbox, soon: true },
  ]

  return (
    <>
      <PageHead
        title="Dashboard"
        subtitle={`Welcome back${data?.me?.name ? `, ${data.me.name}` : ''} — here is your group at a glance.`}
      />

      {loading ? (
        <div className={cn(card, 'grid place-items-center p-20 text-navy/40 dark:text-white/40')}>
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => (
              <div
                key={c.label}
                className={cn(card, 'group relative overflow-hidden p-6 transition-all duration-500 hover:-translate-y-1')}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-navy/45 dark:text-white/45">
                      {c.label}
                    </div>
                    <div className="font-display mt-3 text-4xl font-semibold text-navy dark:text-white">
                      {c.value ?? 0}
                    </div>
                  </div>
                  <span className={cn('grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br text-white', c.tint)}>
                    <c.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </span>
                </div>
                <div className="mt-5 h-px w-full bg-gradient-to-r from-gold/70 to-transparent" />
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <h2 className="font-display mt-12 text-xl text-navy dark:text-white">Quick actions</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {actions.map((a) => (
              <Link
                key={a.label}
                href={a.soon ? '#' : a.href}
                onClick={(e) => a.soon && e.preventDefault()}
                className={cn(
                  card,
                  'group flex items-center gap-4 p-5 transition-all duration-400',
                  a.soon ? 'cursor-not-allowed opacity-55' : 'hover:-translate-y-1 hover:border-gold/50'
                )}
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold transition-all duration-400 group-hover:bg-gold group-hover:text-navy">
                  <a.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <span className="text-[13.5px] font-semibold text-navy dark:text-white">{a.label}</span>
                {!a.soon && (
                  <ArrowUpRight className="ml-auto h-4 w-4 text-navy/30 transition-transform duration-400 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-white/30" />
                )}
              </Link>
            ))}
          </div>

          {/* Recent activity */}
          <h2 className="font-display mt-12 text-xl text-navy dark:text-white">Recent activity</h2>
          <div className={cn(card, 'mt-4 overflow-hidden')}>
            {(data?.activity || []).length === 0 ? (
              <div className="p-10 text-center text-[13.5px] text-navy/45 dark:text-white/45">No activity yet.</div>
            ) : (
              <div className="divide-y divide-navy/8 dark:divide-white/10">
                {data.activity.map((a) => (
                  <div key={a.id} className="flex items-center gap-4 px-6 py-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-navy/10 text-gold dark:border-white/10">
                      <ActivityIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-medium text-navy dark:text-white">
                        {a.action}
                        {a.detail ? <span className="text-navy/50 dark:text-white/50"> — {a.detail}</span> : null}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-navy/40 dark:text-white/40">
                        {a.userName} · {a.entity}
                      </div>
                    </div>
                    <div className="shrink-0 text-[11px] uppercase tracking-[0.14em] text-navy/35 dark:text-white/35">
                      {when(a.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </>
  )
}

export default Dashboard

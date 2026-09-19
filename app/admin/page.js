'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Building2,
  Users2,
  Presentation,
  FileText,
  Images,
  Newspaper,
  Link2,
  Inbox,
  Mail,
  Briefcase,
  Plus,
  Upload,
  PenLine,
  ArrowUpRight,
  ExternalLink,
  Activity as ActivityIcon,
  Loader2,
} from 'lucide-react'
import { card, PageHead, Btn, when } from '@/components/admin/ui'
import { cn } from '@/lib/utils'

const STATUS_META = {
  new: { label: 'New', bar: 'bg-gold' },
  contacted: { label: 'Contacted', bar: 'bg-royal' },
  in_progress: { label: 'In progress', bar: 'bg-sky-500' },
  resolved: { label: 'Resolved', bar: 'bg-emerald-500' },
}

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
  const byStatus = s.enquiriesByStatus || {}
  const enquiryTotal = s.enquiriesTotal || 0

  const primary = [
    {
      label: 'Companies',
      value: s.companiesTotal,
      note: `${s.companiesPublished ?? 0} published · ${s.companiesUnpublished ?? 0} hidden`,
      icon: Building2,
      tint: 'from-royal to-navy',
      href: '/admin/companies',
    },
    {
      label: 'News articles',
      value: s.newsTotal,
      note: `${s.newsPublished ?? 0} live on the website`,
      icon: Newspaper,
      tint: 'from-gold to-[#b3902a]',
      href: '/admin/news',
    },
    {
      label: 'Leadership',
      value: s.leadershipTotal,
      note: "Shown under the Chairman's message",
      icon: Users2,
      tint: 'from-emerald-500 to-emerald-700',
      href: '/admin/leadership',
    },
    {
      label: 'Hero slides',
      value: s.heroSlidesTotal,
      note: 'Rotating homepage banners',
      icon: Presentation,
      tint: 'from-navy to-royal',
      href: '/admin/hero',
    },
  ]

  const secondary = [
    { label: 'Website pages', value: s.pagesTotal, icon: FileText, href: '/admin/content' },
    { label: 'Images', value: s.mediaTotal, icon: Images, href: '/admin/media' },
    { label: 'Managed links', value: s.linksTotal, icon: Link2, href: '/admin/links' },
    {
      label: 'Enquiries',
      value: s.enquiriesTotal,
      note: `${s.enquiriesNew ?? 0} new`,
      icon: Inbox,
      href: '/admin/enquiries',
    },
  ]

  const inbox = [
    {
      label: 'Enquiries',
      value: enquiryTotal,
      note: `${s.enquiriesNew ?? 0} awaiting reply`,
      icon: Inbox,
      href: '/admin/enquiries',
    },
    { label: 'Applications', value: s.applicationsTotal, note: 'With CV downloads', icon: Briefcase, href: '/admin/enquiries' },
    { label: 'Subscribers', value: s.subscribersTotal, note: 'Newsletter list', icon: Mail, href: '/admin/enquiries' },
  ]

  const actions = [
    { label: 'Add Company', href: '/admin/companies?new=1', icon: Plus },
    { label: 'Upload Image', href: '/admin/media', icon: Upload },
    { label: 'Edit Homepage', href: '/admin/content', icon: PenLine },
    { label: 'Company Pages', href: '/admin/companies', icon: Building2 },
    { label: 'Leadership Team', href: '/admin/leadership', icon: Users2 },
    { label: 'Hero Slides', href: '/admin/hero', icon: Presentation },
  ]

  return (
    <>
      <PageHead
        title="Dashboard"
        subtitle={`Welcome back${data?.me?.name ? `, ${data.me.name}` : ''} — here is your group at a glance.`}
      >
        <a href="/" target="_blank" rel="noreferrer">
          <Btn variant="ghost" size="sm">
            <ExternalLink className="h-3.5 w-3.5" /> View website
          </Btn>
        </a>
      </PageHead>

      {loading ? (
        <div className={cn(card, 'grid place-items-center p-20 text-navy/40 dark:text-white/40')}>
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <>
          {/* Primary KPIs */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {primary.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className={cn(
                  card,
                  'group relative overflow-hidden p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/50'
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-navy/45 dark:text-white/45">
                      {c.label}
                    </div>
                    <div className="font-display mt-3 text-4xl font-semibold text-navy dark:text-white">
                      {c.value ?? 0}
                    </div>
                  </div>
                  <span
                    className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white', c.tint)}
                  >
                    <c.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </span>
                </div>
                <div className="mt-5 h-px w-full bg-gradient-to-r from-gold/70 to-transparent" />
                <div className="mt-3 flex items-center gap-1.5 text-[11.5px] text-navy/50 dark:text-white/50">
                  {c.note}
                  <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-navy/25 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-white/25" />
                </div>
              </Link>
            ))}
          </div>

          {/* Content & media */}
          <h2 className="font-display mt-11 text-xl text-navy dark:text-white">Content &amp; media</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {secondary.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className={cn(card, 'flex items-center gap-4 p-5 transition-all duration-400 hover:border-gold/50')}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                  <c.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-2xl font-semibold text-navy dark:text-white">
                    {c.value ?? 0}
                  </span>
                  <span className="block text-[11.5px] text-navy/50 dark:text-white/50">
                    {c.label}
                    {c.note ? ` · ${c.note}` : ''}
                  </span>
                </span>
              </Link>
            ))}
          </div>

          {/* Inbox + quick actions */}
          <div className="mt-11 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-xl text-navy dark:text-white">Enquiry inbox</h2>
              <div className={cn(card, 'mt-4 p-6')}>
                <div className="grid gap-4 sm:grid-cols-3">
                  {inbox.map((c) => (
                    <Link key={c.label} href={c.href} className="group rounded-2xl border border-navy/8 p-4 transition-colors hover:border-gold/50 dark:border-white/10">
                      <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-navy/45 dark:text-white/45">
                        <c.icon className="h-3.5 w-3.5 text-gold" /> {c.label}
                      </div>
                      <div className="font-display mt-2 text-3xl font-semibold text-navy dark:text-white">
                        {c.value ?? 0}
                      </div>
                      <div className="mt-1 text-[11.5px] text-navy/45 dark:text-white/45">{c.note}</div>
                    </Link>
                  ))}
                </div>

                <div className="mt-6 border-t border-navy/8 pt-5 dark:border-white/10">
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-navy/45 dark:text-white/45">
                    Enquiries by status
                  </div>
                  {enquiryTotal === 0 ? (
                    <p className="mt-3 text-[13px] text-navy/45 dark:text-white/45">No enquiries received yet.</p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {Object.keys(STATUS_META).map((k) => {
                        const n = byStatus[k] || 0
                        const pct = Math.round((n / enquiryTotal) * 100)
                        return (
                          <div key={k} className="flex items-center gap-3">
                            <span className="w-24 shrink-0 text-[12px] text-navy/60 dark:text-white/60">
                              {STATUS_META[k].label}
                            </span>
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-navy/8 dark:bg-white/10">
                              <span
                                className={cn('block h-full rounded-full transition-all duration-700', STATUS_META[k].bar)}
                                style={{ width: `${pct}%` }}
                              />
                            </span>
                            <span className="w-8 shrink-0 text-right text-[12px] font-semibold text-navy dark:text-white">
                              {n}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <h2 className="font-display text-xl text-navy dark:text-white">Quick actions</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {actions.map((a) => (
                  <Link
                    key={a.label}
                    href={a.href}
                    className={cn(
                      card,
                      'group flex items-center gap-3 p-4 transition-all duration-400 hover:-translate-y-1 hover:border-gold/50'
                    )}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold transition-all duration-400 group-hover:bg-gold group-hover:text-navy">
                      <a.icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
                    </span>
                    <span className="text-[13px] font-semibold text-navy dark:text-white">{a.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Recent activity */}
          <h2 className="font-display mt-11 text-xl text-navy dark:text-white">Recent activity</h2>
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

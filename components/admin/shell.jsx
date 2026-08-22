'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard,
  Presentation,
  Building2,
  Images,
  FileText,
  Users2,
  Inbox,
  Newspaper,
  Settings,
  Link2,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/hero', label: 'Hero Section', icon: Presentation },
  { href: '/admin/companies', label: 'Companies', icon: Building2 },
  { href: '/admin/media', label: 'Image Manager', icon: Images },
  { href: '/admin/content', label: 'Website Content', icon: FileText },
  { href: '/admin/leadership', label: 'Leadership', icon: Users2 },
  { href: '/admin/news', label: 'News & Events', icon: Newspaper },
  { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { href: '/admin/links', label: 'Link Manager', icon: Link2 },
  { href: '/admin/settings', label: 'Settings & Users', icon: Settings },
]

export default function AdminShell({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const [me, setMe] = useState(null)
  const [open, setOpen] = useState(false)

  const isLogin = pathname === '/admin/login'

  useEffect(() => {
    if (isLogin) return
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (!d?.user) router.replace('/admin/login')
        else setMe(d.user)
      })
      .catch(() => router.replace('/admin/login'))
  }, [isLogin, router, pathname])

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.replace('/admin/login')
  }

  if (isLogin) return children

  const Sidebar = (
    <aside className="flex h-full w-[268px] shrink-0 flex-col border-r border-white/10 bg-navy">
      <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
        <img src="/images/logo-crown.webp" alt="" className="h-9 w-9 object-contain" />
        <div>
          <div className="font-display text-[13px] tracking-[0.18em] text-white">THE WORLD GROUP</div>
          <div className="text-[9px] uppercase tracking-[0.3em] text-gold">Control Centre</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {NAV.map((item) => {
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.soon ? '#' : item.href}
              onClick={(e) => {
                if (item.soon) e.preventDefault()
                setOpen(false)
              }}
              className={cn(
                'group mb-1 flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium transition-all duration-300',
                active
                  ? 'bg-gold text-navy'
                  : item.soon
                  ? 'cursor-not-allowed text-white/25'
                  : 'text-white/60 hover:bg-white/[0.07] hover:text-white'
              )}
            >
              <item.icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
              {item.label}
              {item.soon ? (
                <span className="ml-auto rounded-full border border-white/15 px-2 py-0.5 text-[8.5px] uppercase tracking-[0.14em]">
                  soon
                </span>
              ) : null}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/[0.05] px-4 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-gold to-[#b3902a] text-[12px] font-bold text-navy">
            {(me?.name || 'A').slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="truncate text-[12.5px] font-semibold text-white">{me?.name || '—'}</div>
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-gold">
              <ShieldCheck className="h-3 w-3" />
              {(me?.role || '').replace('_', ' ')}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/70 transition-colors hover:border-gold hover:text-gold"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Site
          </a>
          <button
            onClick={logout}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/70 transition-colors hover:border-red-400 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>
    </aside>
  )

  return (
    <div className="flex min-h-screen bg-ivory dark:bg-navy">
      <div className="sticky top-0 hidden h-screen lg:block">{Sidebar}</div>

      {open ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="h-full">{Sidebar}</div>
          <button className="flex-1 bg-navy/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close" />
        </div>
      ) : null}

      <main className="min-w-0 flex-1">
        <div className="flex items-center justify-between border-b border-navy/10 bg-white px-5 py-4 dark:border-white/10 dark:bg-white/[0.03] lg:hidden">
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-navy/15 dark:border-white/15">
            <Menu className="h-4 w-4" />
          </button>
          <span className="font-display text-[13px] tracking-[0.18em] text-navy dark:text-white">CONTROL CENTRE</span>
          <img src="/images/logo-crown.webp" alt="" className="h-8 w-8 object-contain" />
        </div>
        <div className="p-6 lg:p-10">{children}</div>
      </main>
    </div>
  )
}

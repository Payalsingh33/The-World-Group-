'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Menu,
  X,
  Search,
  ChevronDown,
  ArrowUpRight,
  Sun,
  Moon,
  Globe2,
  Mountain,
  Building2,
  Hotel,
  Briefcase,
  Wind,
  Home,
  Cpu,
  HeartPulse,
  ShieldCheck,
  TrendingUp,
  Newspaper,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { NAV, COMPANIES } from '@/lib/site-data'
import { GoldButton, Magnetic } from './primitives'
import { cn } from '@/lib/utils'

const ICONS = { Mountain, Building2, Hotel, Briefcase, Wind, Home, Cpu, HeartPulse }

const UTILITY_LINKS = [
  { label: 'Investor Relations', href: '#companies', icon: TrendingUp },
  { label: 'Newsroom', href: '#news', icon: Newspaper },
  { label: 'Global Presence', href: '#presence', icon: Globe2 },
]

const LANGS = [
  { code: 'EN', label: 'English' },
  { code: 'FR', label: 'Français' },
  { code: 'AR', label: 'العربية' },
  { code: 'JA', label: '日本語' },
]

export function Logo({ tone = 'light' }) {
  return (
    <a href="#home" className="group flex items-center gap-3" aria-label="The World Group home">
      <span className="relative grid h-14 w-14 place-items-center">
        <span className="absolute inset-0 rounded-full bg-gold/20 blur-xl opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        <img
          src="/images/logo-crown.webp"
          alt="The World Group crown emblem"
          className="relative h-[52px] w-[52px] object-contain drop-shadow-[0_4px_14px_rgba(212,175,55,0.45)] transition-transform duration-700 group-hover:-translate-y-0.5 group-hover:scale-105"
        />
      </span>
      <span className="leading-none">
        <span
          className={cn(
            'font-display block text-[15px] font-semibold tracking-[0.2em]',
            tone === 'light' ? 'text-white' : 'text-navy dark:text-white'
          )}
        >
          THE WORLD
        </span>
        <span
          className={cn(
            'mt-1 block text-[9px] font-medium tracking-[0.46em]',
            tone === 'light' ? 'text-white/60' : 'text-navy/50 dark:text-white/55'
          )}
        >
          G R O U P
        </span>
      </span>
    </a>
  )
}

function MegaMenu({ onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="absolute left-0 right-0 top-full hidden pt-3 lg:block"
      onMouseLeave={onClose}
    >
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="overflow-hidden rounded-[24px] border border-white/12 bg-navy/85 shadow-[0_40px_100px_-30px_rgba(8,27,51,0.8)] backdrop-blur-2xl">
          <div className="grid grid-cols-12">
            <div className="col-span-8 grid grid-cols-2 gap-1 p-6">
              {COMPANIES.map((c, i) => {
                const Icon = ICONS[c.icon] || Building2
                return (
                  <motion.a
                    key={c.id}
                    href="#companies"
                    onClick={onClose}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.04, duration: 0.4 }}
                    className="group flex items-start gap-4 rounded-2xl p-4 transition-colors duration-300 hover:bg-white/[0.06]"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold transition-all duration-300 group-hover:bg-gold group-hover:text-navy">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    </span>
                    <span>
                      <span className="block text-[13px] font-semibold text-white">{c.name}</span>
                      <span className="mt-1 block text-[11px] uppercase tracking-[0.18em] text-gold/80">{c.sector}</span>
                      <span className="mt-1.5 block text-[12.5px] leading-relaxed text-white/45">{c.tagline}</span>
                    </span>
                  </motion.a>
                )
              })}
            </div>
            <div className="col-span-4 relative flex flex-col justify-between border-l border-white/10 bg-gradient-to-br from-royal/40 to-navy p-8">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">Portfolio</div>
                <h4 className="font-display mt-4 text-2xl leading-snug text-white">
                  Eight industries. One standard of excellence.
                </h4>
                <p className="mt-4 text-[13px] leading-relaxed text-white/55">
                  $46 billion in group revenue, 128,000 colleagues and operations across 34 countries — united by a
                  single promise of trust.
                </p>
              </div>
              <a
                href="#companies"
                onClick={onClose}
                className="mt-8 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:text-white"
              >
                View full portfolio <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function SearchDialog({ open, setOpen }) {
  const [q, setQ] = useState('')
  const index = useMemo(
    () => [
      ...NAV.map((n) => ({ label: n.label, sub: 'Section', href: n.href })),
      ...COMPANIES.map((c) => ({ label: c.name, sub: c.sector, href: '#companies' })),
      { label: 'ESG & Net Zero 2040', sub: 'Sustainability', href: '#sustainability' },
      { label: 'Open positions', sub: 'Careers', href: '#careers' },
      { label: 'Press releases', sub: 'Newsroom', href: '#news' },
      { label: 'Global offices', sub: 'Presence', href: '#presence' },
    ],
    []
  )
  const results = q
    ? index.filter((i) => (i.label + i.sub).toLowerCase().includes(q.toLowerCase())).slice(0, 8)
    : index.slice(0, 6)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl overflow-hidden rounded-3xl border-navy/10 p-0">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search companies, sections, reports…"
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.map((r) => (
            <a
              key={r.label}
              href={r.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl px-4 py-3 transition-colors hover:bg-muted"
            >
              <span className="text-sm font-medium">{r.label}</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{r.sub}</span>
            </a>
          ))}
          {results.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">No results for “{q}”</div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mega, setMega] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [search, setSearch] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [lang, setLang] = useState('EN')
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const solid = scrolled

  return (
    <header
      className={cn(
        'fixed left-0 right-0 top-0 z-[130] transition-all duration-500',
        solid
          ? 'border-b border-white/10 bg-navy/92 py-2 shadow-[0_18px_40px_-24px_rgba(8,27,51,0.9)] backdrop-blur-xl dark:bg-navy/95'
          : 'border-b border-transparent bg-transparent py-4'
      )}
    >
      {/* Thin utility bar (top of hero only, collapses on scroll) */}
      <AnimatePresence initial={false}>
        {!solid && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative hidden overflow-hidden md:block"
          >
            <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 pb-3">
              <div className="flex items-center gap-3 text-[10.5px] font-medium uppercase tracking-[0.24em] text-white/45">
                <ShieldCheck className="h-3.5 w-3.5 text-gold/80" />
                <span>Fortune Global 500 · Est. 1978</span>
              </div>

              <div className="flex items-center gap-5 text-[10.5px] font-medium uppercase tracking-[0.22em]">
                {UTILITY_LINKS.map((u, i) => (
                  <div key={u.label} className="flex items-center gap-5">
                    {i > 0 && <span className="h-3 w-px bg-white/15" />}
                    <a
                      href={u.href}
                      className="flex items-center gap-1.5 text-white/50 transition-colors duration-300 hover:text-gold"
                    >
                      <u.icon className="h-3 w-3" />
                      {u.label}
                    </a>
                  </div>
                ))}

                <span className="h-3 w-px bg-white/15" />

                <div className="relative" onMouseLeave={() => setLangOpen(false)}>
                  <button
                    onMouseEnter={() => setLangOpen(true)}
                    onClick={() => setLangOpen((v) => !v)}
                    className="flex items-center gap-1.5 text-white/50 transition-colors duration-300 hover:text-gold"
                  >
                    <Globe2 className="h-3 w-3" />
                    {lang}
                    <ChevronDown className="h-3 w-3 opacity-70" />
                  </button>
                  <AnimatePresence>
                    {langOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25 }}
                        className="absolute right-0 top-full z-10 mt-2 w-32 overflow-hidden rounded-xl border border-white/12 bg-navy/90 py-1 backdrop-blur-xl"
                      >
                        {LANGS.map((l) => (
                          <button
                            key={l.code}
                            onClick={() => {
                              setLang(l.code)
                              setLangOpen(false)
                            }}
                            className={cn(
                              'block w-full px-4 py-2 text-left text-[10.5px] uppercase tracking-[0.18em] transition-colors',
                              lang === l.code ? 'text-gold' : 'text-white/55 hover:text-white'
                            )}
                          >
                            {l.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
            <div className="mx-auto max-w-[1400px] px-6">
              <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/45 to-transparent" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-6 pt-3 md:pt-4">
        <Logo tone="light" />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <li
              key={item.label}
              onMouseEnter={() => setMega(!!item.mega)}
              className="relative"
            >
              <a
                href={item.href}
                className="group relative flex items-center gap-1.5 px-4 py-2.5 text-[12.5px] font-medium uppercase tracking-[0.13em] text-white/75 transition-colors hover:text-white"
              >
                {item.label}
                {item.mega && <ChevronDown className="h-3.5 w-3.5 opacity-60" />}
                <span className="absolute bottom-1 left-4 right-4 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearch(true)}
            aria-label="Search"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/80 transition-all duration-300 hover:border-gold/60 hover:text-gold"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/80 transition-all duration-300 hover:border-gold/60 hover:text-gold"
          >
            {mounted && theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Magnetic className="hidden lg:inline-block">
            <GoldButton href="#companies" className="px-6 py-3 text-[11.5px]">
              Explore Portfolio
            </GoldButton>
          </Magnetic>
          <button
            onClick={() => setMobile(true)}
            aria-label="Open menu"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white lg:hidden"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
        </div>
      </nav>

      <AnimatePresence>{mega && <MegaMenu onClose={() => setMega(false)} />}</AnimatePresence>

      <AnimatePresence>
        {mobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[140] bg-navy/95 backdrop-blur-xl lg:hidden"
          >
            <div className="flex items-center justify-between px-6 py-6">
              <Logo tone="light" />
              <button onClick={() => setMobile(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-6 pt-6">
              {NAV.map((item, i) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobile(false)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i }}
                  className="font-display block border-b border-white/10 py-5 text-2xl text-white"
                >
                  {item.label}
                </motion.a>
              ))}
              <div className="mt-8">
                <GoldButton href="#companies" onClick={() => setMobile(false)}>
                  Explore Portfolio
                </GoldButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchDialog open={search} setOpen={setSearch} />
    </header>
  )
}

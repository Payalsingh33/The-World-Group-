'use client'

import { useState } from 'react'
import { ArrowRight, Check, Linkedin, Twitter, Youtube, Instagram, Facebook } from 'lucide-react'
import { COMPANIES, NAV, SITE } from '@/lib/site-data'
import { Logo } from './navbar'

export default function Footer({ content, settings, links = [] }) {
  const c = content || {}
  const st = { ...SITE.contact, ...(settings || {}) }
  const companyLinks = links.filter((l) => l.group === 'Company websites')
  const quickLinks = links.filter((l) => l.group === 'Quick links')
  const legalLinks = links.filter((l) => l.group === 'Legal')
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const subscribe = async (e) => {
    e.preventDefault()
    try {
      await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      setDone(true)
      setEmail('')
    } catch {
      setDone(true)
    }
  }

  return (
    <footer className="relative overflow-hidden bg-charcoal pt-20">
      <div className="absolute inset-0 bg-gradient-to-b from-navy to-charcoal" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />

      <div className="relative mx-auto max-w-[1400px] px-6">
        {/* Newsletter */}
        <div className="grid gap-10 border-b border-white/10 pb-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <h3 className="font-display text-[clamp(1.5rem,3vw,2.3rem)] leading-tight text-white">
              {c.newsletterTitle || 'The World Quarterly'}
            </h3>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/50">
              {c.newsletterText ||
                'Institutional insight on infrastructure, energy transition and emerging markets — delivered four times a year to 90,000 decision makers.'}
            </p>
          </div>
          <form onSubmit={subscribe} className="lg:col-span-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your professional email"
                className="w-full rounded-full border border-white/15 bg-white/[0.06] px-6 py-4 text-[14px] text-white outline-none backdrop-blur-md transition-all duration-300 placeholder:text-white/35 focus:border-gold focus:ring-4 focus:ring-gold/15"
              />
              <button
                type="submit"
                className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-navy transition-all duration-500 hover:shadow-[0_16px_40px_-14px_rgba(212,175,55,0.9)]"
              >
                {done ? (
                  <>
                    <Check className="h-4 w-4" /> Subscribed
                  </>
                ) : (
                  <>
                    Subscribe <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Columns */}
        <div className="grid gap-12 py-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo tone="light" />
            <p className="mt-6 max-w-xs text-[13.5px] leading-relaxed text-white/45">
              {c.about || settings?.footerText || 'A multinational conglomerate operating eight industry-leading companies across 34 countries. Founded 1978.'}
            </p>
            <div className="mt-7 flex gap-3">
              {[
                [Linkedin, st.socials?.linkedin],
                [Twitter, st.socials?.twitter],
                [Youtube, st.socials?.youtube],
                [Instagram, st.socials?.instagram],
                [Facebook, st.socials?.facebook],
              ].map(([Icon, href], i) => (
                <a
                  key={i}
                  href={href || '#'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Social link"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-white/60 transition-all duration-500 hover:border-gold hover:bg-gold hover:text-navy"
                >
                  <Icon className="h-[15px] w-[15px]" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">Quick links</div>
            <ul className="mt-5 space-y-3">
              {NAV.map((n) => (
                <li key={n.label}>
                  <a href={n.href} className="text-[13.5px] text-white/50 transition-colors hover:text-white">
                    {n.label}
                  </a>
                </li>
              ))}
              {quickLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[13.5px] text-white/50 transition-colors hover:text-white"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">Business divisions</div>
            <ul className="mt-5 space-y-3">
              {(companyLinks.length ? companyLinks : COMPANIES).map((x) => (
                <li key={x.id}>
                  <a
                    href={x.url || '#companies'}
                    {...(x.url ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="text-[13.5px] text-white/50 transition-colors hover:text-white"
                  >
                    {x.label || x.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">Group office</div>
            <div className="mt-5 space-y-3 text-[13.5px] text-white/50">
              <p>{st.address || SITE.contact.hq}</p>
              <p>{st.phone}</p>
              <p>{st.email}</p>
            </div>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">{c.revenueLabel || 'Group revenue FY25'}</div>
              <div className="font-display mt-1 text-2xl text-gold">{c.revenueValue || '$46.2B'}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-8 text-[12px] text-white/35 sm:flex-row">
          <div>
            &copy; {new Date().getFullYear()} {settings?.copyright || 'The World Group. All rights reserved.'}
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="/admin" className="inline-flex items-center gap-1.5 text-gold/80 transition-colors hover:text-gold">
              Media Library
            </a>
            <a href="/privacy" className="transition-colors hover:text-white/70">Privacy Policy</a>
            <a href="/terms" className="transition-colors hover:text-white/70">Terms &amp; Conditions</a>
            {legalLinks.map((l) => (
              <a key={l.id} href={l.url} target="_blank" rel="noreferrer" className="transition-colors hover:text-white/70">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

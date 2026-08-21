'use client'

import { Quote } from 'lucide-react'
import { SITE, IMAGES } from '@/lib/site-data'
import { Reveal, Eyebrow } from './primitives'

export default function Chairman({ content, leadership = [] }) {
  const c = { ...SITE.chairman, ...(content || {}) }
  return (
    <section id="leadership" className="relative overflow-hidden bg-navy py-24 lg:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_75%_10%,rgba(18,60,105,0.6),transparent_65%)]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

      <div className="relative mx-auto max-w-[1400px] px-6">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Portrait */}
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-3 rounded-[30px] border border-gold/25" />
              <div className="relative overflow-hidden rounded-[26px]">
                <img
                  src={c.image || IMAGES.chairman}
                  alt={c.name}
                  loading="lazy"
                  className="h-[480px] w-full object-cover object-top grayscale-[25%] transition-all duration-[1200ms] hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="font-display text-2xl text-white">{c.name}</div>
                  <div className="mt-1 text-[11px] uppercase tracking-[0.22em] text-gold">{c.title}</div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-4 rounded-2xl border border-white/12 bg-white/[0.07] px-5 py-4 backdrop-blur-xl">
                <div className="font-display text-2xl text-gold">{c.yearsBadge || '21'}</div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-white/55">{c.badgeLabel || 'Years as chairman'}</div>
              </div>
            </div>
          </Reveal>

          {/* Message */}
          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <Eyebrow tone="light">Chairman&rsquo;s message</Eyebrow>
            </Reveal>
            <Reveal delay={0.14}>
              <div className="mt-8 rounded-[26px] border border-white/12 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl sm:p-12">
                <Quote className="h-9 w-9 text-gold/70" strokeWidth={1.4} />
                <blockquote className="font-display mt-6 text-[clamp(1.4rem,2.6vw,2.15rem)] font-medium leading-[1.32] tracking-[-0.015em] text-white">
                  &ldquo;{c.quote}&rdquo;
                </blockquote>
                <div className="mt-8 space-y-4">
                  {(Array.isArray(c.body) ? c.body : []).map((p, i) => (
                    <p key={i} className="text-[14.5px] leading-relaxed text-white/60">
                      {p}
                    </p>
                  ))}
                </div>
                <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-8">
                  <div>
                    <div
                      className="text-[30px] italic text-gold"
                      style={{ fontFamily: 'var(--font-signature, Georgia), serif' }}
                    >
                      {c.signature || 'A. J. Whitmore'}
                    </div>
                    <div className="mt-2 text-[11px] uppercase tracking-[0.22em] text-white/45">{c.tenure}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl text-white">Est. {SITE.established}</div>
                    <div className="text-[10px] uppercase tracking-[0.24em] text-white/40">Third generation stewardship</div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Leadership grid (managed in admin) */}
        {leadership.length > 0 ? (
          <div className="mt-20">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <Eyebrow tone="light">Leadership</Eyebrow>
                  <h3 className="font-display mt-4 text-[clamp(1.5rem,3vw,2.3rem)] text-white">
                    The people entrusted with the Group
                  </h3>
                </div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-white/40">
                  {leadership.length} leaders
                </div>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {leadership.map((l, i) => (
                <Reveal key={l.id} delay={0.06 * i}>
                  <div className="group overflow-hidden rounded-[22px] border border-white/12 bg-white/[0.05] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/50">
                    <div className="h-56 overflow-hidden">
                      <img
                        src={l.image}
                        alt={l.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top grayscale-[30%] transition-all duration-700 group-hover:grayscale-0"
                      />
                    </div>
                    <div className="p-5">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-gold">{l.category}</div>
                      <div className="font-display mt-2 text-[17px] text-white">{l.name}</div>
                      <div className="mt-1 text-[12px] text-white/50">{l.role}</div>
                      {l.bio ? (
                        <p className="mt-3 line-clamp-3 text-[12.5px] leading-relaxed text-white/45">{l.bio}</p>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

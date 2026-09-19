'use client'

import { Quote, Linkedin } from 'lucide-react'
import { SITE, IMAGES } from '@/lib/site-data'
import { defaultsFor } from '@/lib/content-schema'
import { Reveal, Eyebrow } from './primitives'

function Portrait({ image, name, title, badge, badgeLabel, align = 'left' }) {
  return (
    <div className="relative mx-auto max-w-md">
      <div className="absolute -inset-3 rounded-[30px] border border-gold/25" />
      <div className="relative overflow-hidden rounded-[26px]">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="h-[480px] w-full object-cover object-top grayscale-[25%] transition-all duration-[1200ms] hover:grayscale-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-6 right-6">
          <div className="font-display text-2xl text-white">{name}</div>
          <div className="mt-1 text-[11px] uppercase tracking-[0.22em] text-gold">{title}</div>
        </div>
      </div>
      {badge ? (
        <div
          className={`absolute -bottom-6 rounded-2xl border border-white/12 bg-white/[0.07] px-5 py-4 backdrop-blur-xl ${
            align === 'left' ? '-right-4' : '-left-4'
          }`}
        >
          <div className="font-display text-2xl text-gold">{badge}</div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-white/55">{badgeLabel}</div>
        </div>
      ) : null}
    </div>
  )
}

function MessageCard({ label, quote, body, signature, name, tenure, footRight }) {
  return (
    <div className="rounded-[26px] border border-white/12 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl sm:p-12">
      <div className="flex items-center gap-3">
        <Quote className="h-9 w-9 text-gold/70" strokeWidth={1.4} />
        <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/40">{label}</span>
      </div>
      <blockquote className="font-display mt-6 text-[clamp(1.4rem,2.6vw,2.15rem)] font-medium leading-[1.32] tracking-[-0.015em] text-white">
        &ldquo;{quote}&rdquo;
      </blockquote>
      <div className="mt-8 space-y-4">
        {(Array.isArray(body) ? body : []).map((p, i) => (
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
            {signature || name}
          </div>
          <div className="mt-2 text-[11px] uppercase tracking-[0.22em] text-white/45">{tenure}</div>
        </div>
        {footRight}
      </div>
    </div>
  )
}

export default function Chairman({ content, md, leadership = [] }) {
  const c = { ...SITE.chairman, ...(content || {}) }
  const m = { ...defaultsFor('md'), ...(md || {}) }

  return (
    <section id="leadership" className="relative overflow-hidden bg-navy py-24 lg:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_75%_10%,rgba(18,60,105,0.6),transparent_65%)]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

      <div className="relative mx-auto max-w-[1400px] px-6">
        <Reveal>
          <div className="text-center">
            <Eyebrow tone="light">Leadership</Eyebrow>
            <h2 className="font-display mx-auto mt-5 max-w-3xl text-[clamp(1.9rem,4vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-white">
              The people entrusted with <span className="italic text-gold">the Group.</span>
            </h2>
          </div>
        </Reveal>

        {/* Chairman */}
        <div className="mt-16 grid items-center gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <Portrait
              image={c.image || IMAGES.chairman}
              name={c.name}
              title={c.title}
              badge={c.yearsBadge || '21'}
              badgeLabel={c.badgeLabel || 'Years as chairman'}
            />
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-7">
            <MessageCard
              label="Chairman’s message"
              quote={c.quote}
              body={c.body}
              signature={c.signature || 'A. J. Whitmore'}
              name={c.name}
              tenure={c.tenure}
              footRight={
                <div className="text-right">
                  <div className="font-display text-xl text-white">Est. {SITE.established}</div>
                  <div className="text-[10px] uppercase tracking-[0.24em] text-white/40">
                    Third generation stewardship
                  </div>
                </div>
              }
            />
          </Reveal>
        </div>

        {/* Managing Director (mirrored) */}
        <div className="mt-24 grid items-center gap-14 lg:grid-cols-12">
          <Reveal delay={0.12} className="order-2 lg:order-1 lg:col-span-7">
            <MessageCard
              label="Managing Director’s message"
              quote={m.quote}
              body={m.body}
              signature={m.signature || m.name}
              name={m.name}
              tenure={m.tenure}
              footRight={
                m.tagline ? (
                  <div className="max-w-[15rem] text-right text-[13px] italic leading-relaxed text-gold/85">
                    {m.tagline}
                  </div>
                ) : null
              }
            />
          </Reveal>
          <Reveal className="order-1 lg:order-2 lg:col-span-5">
            <Portrait image={m.image} name={m.name} title={m.title} align="right" />
            {m.tagline ? (
              <p className="mx-auto mt-10 max-w-md text-center text-[13.5px] leading-relaxed text-white/55">
                {m.tagline}
              </p>
            ) : null}
          </Reveal>
        </div>

        {/* Leadership grid (managed in admin) */}
        {leadership.length > 0 ? (
          <div className="mt-24">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <Eyebrow tone="light">Leadership team</Eyebrow>
                  <h3 className="font-display mt-4 text-[clamp(1.5rem,3vw,2.3rem)] text-white">
                    Directors and senior management
                  </h3>
                </div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-white/40">
                  {leadership.length} {leadership.length === 1 ? 'leader' : 'leaders'}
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
                      {l.linkedin ? (
                        <a
                          href={l.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/45 transition-colors hover:text-gold"
                        >
                          <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                        </a>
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

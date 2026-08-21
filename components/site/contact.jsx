'use client'

import { useState } from 'react'
import { Mail, Phone, MapPin, Send, Check, Linkedin, Twitter, Youtube, Instagram, Loader2 } from 'lucide-react'
import { SITE, OFFICES } from '@/lib/site-data'
import { SectionHeading, Reveal, Eyebrow } from './primitives'

const SUBJECTS = ['General enquiry', 'Investor relations', 'Partnership', 'Media & press', 'Careers']

export default function Contact({ content, settings }) {
  const c = content || {}
  const st = { ...SITE.contact, ...(settings || {}) }
  const [form, setForm] = useState({ name: '', email: '', company: '', subject: SUBJECTS[0], message: '' })
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setState('loading')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Something went wrong')
      setState('done')
      setForm({ name: '', email: '', company: '', subject: SUBJECTS[0], message: '' })
    } catch (err) {
      setError(err.message)
      setState('idle')
    }
  }

  const field =
    'w-full rounded-2xl border border-navy/10 bg-white px-5 py-3.5 text-[14px] text-navy outline-none transition-all duration-300 placeholder:text-navy/35 focus:border-gold focus:ring-4 focus:ring-gold/15 dark:border-white/12 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-white/30'

  return (
    <section id="contact" className="relative bg-white py-24 dark:bg-navy lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6">
        <SectionHeading
          eyebrow="Contact"
          title={
            <>
              {c.title || 'Let\u2019s begin a'}{' '}
              <span className="italic text-royal dark:text-gold">{c.highlight || 'conversation.'}</span>
            </>
          }
          lead={c.lead}
        />

        <div className="mt-14 grid gap-7 lg:grid-cols-12">
          {/* Form */}
          <Reveal className="lg:col-span-7">
            <form
              onSubmit={submit}
              className="rounded-[26px] border border-navy/8 bg-ivory p-7 dark:border-white/10 dark:bg-white/[0.04] sm:p-10"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/50 dark:text-white/50">
                    Full name
                  </label>
                  <input required value={form.name} onChange={set('name')} placeholder="Jane Whitfield" className={field} />
                </div>
                <div>
                  <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/50 dark:text-white/50">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    placeholder="jane@company.com"
                    className={field}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/50 dark:text-white/50">
                    Organisation
                  </label>
                  <input value={form.company} onChange={set('company')} placeholder="Company / Institution" className={field} />
                </div>
                <div>
                  <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/50 dark:text-white/50">
                    Enquiry type
                  </label>
                  <select value={form.subject} onChange={set('subject')} className={field}>
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-5">
                <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/50 dark:text-white/50">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={set('message')}
                  placeholder="Tell us how we can help…"
                  className={field + ' resize-none'}
                />
              </div>

              {error ? <div className="mt-4 text-[13px] text-red-500">{error}</div> : null}

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <button
                  type="submit"
                  disabled={state !== 'idle'}
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gold px-8 py-4 text-[12.5px] font-semibold uppercase tracking-[0.16em] text-navy shadow-[0_12px_34px_-12px_rgba(212,175,55,0.8)] transition-all duration-500 disabled:opacity-70"
                >
                  <span className="absolute inset-0 -translate-x-full bg-white/50 transition-transform duration-700 group-hover:translate-x-full" />
                  <span className="relative flex items-center gap-2">
                    {state === 'loading' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Sending
                      </>
                    ) : state === 'done' ? (
                      <>
                        <Check className="h-4 w-4" /> Message received
                      </>
                    ) : (
                      <>
                        Send enquiry <Send className="h-4 w-4" />
                      </>
                    )}
                  </span>
                </button>
                {state === 'done' && (
                  <span className="text-[13px] text-navy/60 dark:text-white/60">
                    Thank you — our group office will respond shortly.
                  </span>
                )}
              </div>
            </form>
          </Reveal>

          {/* Info + map */}
          <div className="grid gap-6 lg:col-span-5">
            <Reveal delay={0.08}>
              <div className="rounded-[26px] border border-navy/8 bg-gradient-to-br from-navy to-royal p-8 text-white dark:border-white/10">
                <Eyebrow tone="light">Group headquarters</Eyebrow>
                <div className="mt-6 space-y-5 text-[13.5px]">
                  <div className="flex gap-3.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <span className="text-white/75">{st.address || SITE.contact.hq}</span>
                  </div>
                  <div className="flex gap-3.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <span className="text-white/75">{st.phone}</span>
                  </div>
                  <div className="flex gap-3.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <span className="text-white/75">
                      {st.email}
                      <br />
                      {st.pressEmail || SITE.contact.press}
                    </span>
                  </div>
                </div>
                <div className="mt-8 flex gap-3 border-t border-white/12 pt-6">
                  {[
                    [Linkedin, st.socials?.linkedin],
                    [Twitter, st.socials?.twitter],
                    [Youtube, st.socials?.youtube],
                    [Instagram, st.socials?.instagram],
                  ].map(([Icon, href], i) => (
                    <a
                      key={i}
                      href={href || '#'}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Social link"
                      className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/70 transition-all duration-400 hover:border-gold hover:bg-gold hover:text-navy"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="overflow-hidden rounded-[26px] border border-navy/8 dark:border-white/10">
                <iframe
                  title="Group headquarters map"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(st.mapsQuery || 'Mayfair,London,UK')}&output=embed`}
                  className="h-[260px] w-full grayscale-[35%] transition-all duration-700 hover:grayscale-0"
                  loading="lazy"
                />
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="rounded-[26px] border border-navy/8 bg-ivory p-6 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-royal dark:text-gold">
                  Regional offices
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {OFFICES.map((o) => (
                    <span
                      key={o.id}
                      className="rounded-full border border-navy/10 bg-white px-3 py-1.5 text-[11.5px] text-navy/60 dark:border-white/12 dark:bg-white/[0.05] dark:text-white/60"
                    >
                      {o.city}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

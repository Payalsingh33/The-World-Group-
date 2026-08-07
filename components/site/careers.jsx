'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  MapPin,
  GraduationCap,
  Heart,
  TrendingUp,
  ShieldCheck,
  Quote,
  Paperclip,
  Loader2,
  Check,
} from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { POSITIONS, EMPLOYEE_STORIES, BENEFITS, IMAGES } from '@/lib/site-data'
import { SectionHeading, Reveal, Stagger, staggerItem, GoldButton, Eyebrow } from './primitives'

const ICONS = { GraduationCap, Heart, TrendingUp, ShieldCheck }

function ApplyDialog({ job, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', note: '' })
  const [cv, setCv] = useState(null)
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const field =
    'w-full rounded-2xl border border-navy/12 bg-white px-4 py-3 text-[14px] text-navy outline-none transition-all focus:border-gold focus:ring-4 focus:ring-gold/15 dark:border-white/12 dark:bg-white/[0.06] dark:text-white'

  const submit = async (e) => {
    e.preventDefault()
    setState('loading')
    setError('')
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('email', form.email)
      fd.append('note', form.note)
      fd.append('positionId', job?.id || '')
      fd.append('positionTitle', job?.title || '')
      if (cv) fd.append('cv', cv)
      const res = await fetch('/api/applications', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Application failed')
      setState('done')
    } catch (err) {
      setError(err.message)
      setState('idle')
    }
  }

  return (
    <Dialog open={!!job} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg rounded-3xl">
        <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">Apply</div>
        <h3 className="font-display mt-2 text-xl leading-snug text-navy dark:text-white">{job?.title}</h3>
        <div className="mt-1 text-[12px] text-navy/50 dark:text-white/50">
          {job?.company} · {job?.location}
        </div>

        {state === 'done' ? (
          <div className="mt-8 rounded-2xl border border-gold/30 bg-gold/10 p-6 text-center">
            <Check className="mx-auto h-6 w-6 text-gold" />
            <div className="font-display mt-3 text-lg text-navy dark:text-white">Application received</div>
            <div className="mt-1.5 text-[13px] text-navy/55 dark:text-white/55">
              Our talent team will be in touch within five business days.
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <input required placeholder="Full name" value={form.name} onChange={set('name')} className={field} />
            <input
              required
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={set('email')}
              className={field}
            />
            <textarea
              rows={3}
              placeholder="Why this role? (optional)"
              value={form.note}
              onChange={set('note')}
              className={field + ' resize-none'}
            />
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-navy/20 px-4 py-4 text-[13px] text-navy/60 transition-colors hover:border-gold dark:border-white/20 dark:text-white/60">
              <Paperclip className="h-4 w-4 text-gold" />
              {cv ? cv.name : 'Attach CV (PDF, up to 10MB)'}
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setCv(e.target.files?.[0] || null)}
              />
            </label>
            {error ? <div className="text-[13px] text-red-500">{error}</div> : null}
            <button
              type="submit"
              disabled={state === 'loading'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-[12.5px] font-semibold uppercase tracking-[0.16em] text-navy transition-all hover:shadow-[0_16px_40px_-14px_rgba(212,175,55,0.9)] disabled:opacity-70"
            >
              {state === 'loading' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting
                </>
              ) : (
                <>Submit application</>
              )}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function Careers({ positions = POSITIONS }) {
  const jobs = positions?.length ? positions : POSITIONS
  const [applyJob, setApplyJob] = useState(null)

  return (
    <section id="careers" className="relative bg-ivory py-24 dark:bg-[#04101f] lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6">
        <SectionHeading
          eyebrow="Careers"
          title={
            <>
              Work that outlives <span className="italic text-royal dark:text-gold">your résumé.</span>
            </>
          }
          lead="128,000 colleagues across 112 nationalities. We hire for judgement, we develop for decades, and we promote from within."
        />

        {/* Employee stories */}
        <Stagger className="mt-14 grid gap-6 lg:grid-cols-3">
          {EMPLOYEE_STORIES.map((s) => (
            <motion.div
              key={s.id}
              variants={staggerItem}
              whileHover={{ y: -8 }}
              className="group rounded-[24px] border border-navy/8 bg-white p-7 transition-shadow duration-500 hover:shadow-[0_36px_70px_-42px_rgba(8,27,51,0.5)] dark:border-white/10 dark:bg-white/[0.03]"
            >
              <Quote className="h-7 w-7 text-gold/70" strokeWidth={1.5} />
              <p className="font-display mt-5 text-[17px] leading-[1.5] text-navy dark:text-white">&ldquo;{s.quote}&rdquo;</p>
              <div className="mt-7 flex items-center gap-4 border-t border-navy/8 pt-5 dark:border-white/10">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-royal to-navy text-[13px] font-semibold text-gold">
                  {s.name.split(' ').map((n) => n[0]).join('')}
                </span>
                <span>
                  <span className="block text-[13.5px] font-semibold text-navy dark:text-white">{s.name}</span>
                  <span className="block text-[11.5px] text-navy/50 dark:text-white/50">{s.role}</span>
                </span>
                <span className="ml-auto text-[10px] uppercase tracking-[0.18em] text-gold">{s.tenure}</span>
              </div>
            </motion.div>
          ))}
        </Stagger>

        {/* Benefits + positions */}
        <div className="mt-8 grid gap-7 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="grid h-full gap-5 sm:grid-cols-2">
              {BENEFITS.map((b) => {
                const Icon = ICONS[b.icon] || Heart
                return (
                  <div
                    key={b.title}
                    className="group rounded-[22px] border border-navy/8 bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/40 dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <Icon className="h-5 w-5 text-gold" strokeWidth={1.7} />
                    <div className="mt-4 text-[14px] font-semibold text-navy dark:text-white">{b.title}</div>
                    <div className="mt-2 text-[12.5px] leading-relaxed text-navy/55 dark:text-white/55">{b.body}</div>
                  </div>
                )
              })}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="overflow-hidden rounded-[24px] border border-navy/8 bg-white dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between border-b border-navy/8 px-7 py-5 dark:border-white/10">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-royal dark:text-gold">
                  Open positions
                </div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-navy/40 dark:text-white/40">
                  {jobs.length} roles · Updated weekly
                </div>
              </div>
              <div className="divide-y divide-navy/8 dark:divide-white/10">
                {jobs.map((j) => (
                  <button
                    key={j.id}
                    onClick={() => setApplyJob(j)}
                    className="group flex w-full items-center justify-between gap-4 px-7 py-5 text-left transition-colors duration-300 hover:bg-ivory dark:hover:bg-white/[0.04]"
                  >
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-semibold text-navy transition-colors group-hover:text-royal dark:text-white dark:group-hover:text-gold">
                        {j.title}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-navy/50 dark:text-white/50">
                        <span>{j.company}</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {j.location}
                        </span>
                        <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] dark:bg-white/10">
                          {j.level}
                        </span>
                      </div>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-navy/12 text-navy/50 transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-navy dark:border-white/15 dark:text-white/50">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Join CTA band */}
        <Reveal delay={0.08}>
          <div className="relative mt-8 overflow-hidden rounded-[28px]">
            <img src={IMAGES.careers} alt="Join The World Group" loading="lazy" className="h-[320px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/40" />
            <div className="absolute inset-0 flex flex-col justify-center px-8 sm:px-14">
              <Eyebrow tone="light">Join our team</Eyebrow>
              <h3 className="font-display mt-5 max-w-xl text-[clamp(1.6rem,3.2vw,2.6rem)] leading-[1.15] text-white">
                Build something that will still matter in fifty years.
              </h3>
              <div className="mt-8">
                <GoldButton onClick={() => setApplyJob(jobs[0])}>
                  Apply with your CV <ArrowUpRight className="h-4 w-4" />
                </GoldButton>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <ApplyDialog job={applyJob} onClose={() => setApplyJob(null)} />
    </section>
  )
}

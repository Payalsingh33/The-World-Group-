'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Award, Globe2, Users, Building } from 'lucide-react'
import { STATS, IMAGES } from '@/lib/site-data'
import { Counter, Reveal, SectionHeading, Eyebrow } from './primitives'

const ICONS = { years: Award, countries: Globe2, people: Users, projects: Building }

export default function Heritage({ content }) {
  const c = content || {}
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  return (
    <section id="about" className="relative bg-white py-24 dark:bg-navy lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow={c.eyebrow || 'Our heritage'}
              title={
                <>
                  {c.title || 'Forty-seven years of'}
                  <br />
                  <span className="italic text-royal dark:text-gold">{c.highlight || 'quiet, deliberate'}</span>{' '}
                  {c.titleEnd || 'excellence.'}
                </>
              }
              lead={c.lead}
            />
            <Reveal delay={0.24}>
              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {[
                  { t: c.point1Title || 'Governance first', d: c.point1Text || 'Independent-majority board, unified global code of conduct.' },
                  { t: c.point2Title || 'Patient capital', d: c.point2Text || 'Average holding period of our platforms exceeds 18 years.' },
                ].map((x) => (
                  <div
                    key={x.t}
                    className="rounded-2xl border border-navy/8 bg-ivory p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(8,27,51,0.4)] dark:border-white/10 dark:bg-white/[0.04]"
                  >
                    <div className="h-px w-8 bg-gold" />
                    <div className="mt-4 font-semibold text-navy dark:text-white">{x.t}</div>
                    <div className="mt-2 text-[13.5px] leading-relaxed text-navy/55 dark:text-white/55">{x.d}</div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6" ref={ref}>
            <Reveal delay={0.1}>
              <div className="relative overflow-hidden rounded-[28px]">
                <motion.img
                  style={{ y }}
                  src={c.image || IMAGES.heritage}
                  alt="The World Group headquarters"
                  className="h-[300px] w-full scale-110 object-cover sm:h-[360px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent" />
                <div className="absolute bottom-6 left-6">
                  <Eyebrow tone="light">{c.hqLabel || 'Global Headquarters'}</Eyebrow>
                  <div className="font-display mt-2 text-2xl text-white">{c.hqName || 'Sovereign Court, London'}</div>
                </div>
              </div>
            </Reveal>

            <div className="mt-6 grid grid-cols-2 gap-5">
              {STATS.map((s, idx) => {
                const Icon = ICONS[s.id] || Award
                return (
                  <Reveal key={s.id} delay={0.14 + idx * 0.08}>
                    <div className="group h-full rounded-[22px] border border-navy/8 bg-gradient-to-br from-ivory to-white p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-[0_30px_60px_-35px_rgba(8,27,51,0.55)] dark:border-white/10 dark:from-white/[0.05] dark:to-transparent">
                      <Icon className="h-5 w-5 text-gold" strokeWidth={1.6} />
                      <div className="font-display mt-5 text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-none text-navy dark:text-white">
                        <Counter value={s.value} suffix={s.suffix} />
                      </div>
                      <div className="mt-3 text-[12.5px] font-medium text-navy/70 dark:text-white/65">{s.label}</div>
                      <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-navy/35 dark:text-white/35">
                        {s.caption}
                      </div>
                    </div>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

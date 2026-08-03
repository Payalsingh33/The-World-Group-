'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Award, Globe2, Users, Building } from 'lucide-react'
import { STATS, IMAGES } from '@/lib/site-data'
import { Counter, Reveal, SectionHeading, Eyebrow } from './primitives'

const ICONS = { years: Award, countries: Globe2, people: Users, projects: Building }

const LOGOS = ['FORTUNE 500', 'S&P GLOBAL', 'MSCI AAA', 'DOW JONES INDEX', 'FTSE4GOOD', 'CDP A-LIST']

export default function Heritage() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  return (
    <section id="about" className="relative bg-white py-24 dark:bg-navy lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6">
        {/* Trusted by strip */}
        <Reveal>
          <div className="mb-20 border-y border-navy/10 py-7 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">Recognised by</span>
              {LOGOS.map((l) => (
                <span
                  key={l}
                  className="text-[12px] font-semibold uppercase tracking-[0.22em] text-navy/35 transition-colors duration-300 hover:text-navy/70 dark:text-white/30 dark:hover:text-white/70"
                >
                  {l}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow="Our heritage"
              title={
                <>
                  Forty-seven years of
                  <br />
                  <span className="italic text-royal dark:text-gold">quiet, deliberate</span> excellence.
                </>
              }
              lead="Founded as a single mining concession in 1978, The World Group is today a multinational conglomerate of eight industry-leading companies. Our growth has never been accidental — it is the compounding result of patient capital, uncompromising governance and an obsession with building things that endure."
            />
            <Reveal delay={0.24}>
              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {[
                  { t: 'Governance first', d: 'Independent-majority board, unified global code of conduct.' },
                  { t: 'Patient capital', d: 'Average holding period of our platforms exceeds 18 years.' },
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
                  src={IMAGES.heritage}
                  alt="The World Group headquarters"
                  className="h-[300px] w-full scale-110 object-cover sm:h-[360px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent" />
                <div className="absolute bottom-6 left-6">
                  <Eyebrow tone="light">Global Headquarters</Eyebrow>
                  <div className="font-display mt-2 text-2xl text-white">Sovereign Court, London</div>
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

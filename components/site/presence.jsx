'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Users2 } from 'lucide-react'
import { OFFICES, REGION_STATS } from '@/lib/site-data'
import { buildDots, project, MAP_W, MAP_H } from '@/lib/world-dots'
import { SectionHeading, Reveal, Counter } from './primitives'
import { cn } from '@/lib/utils'

export default function GlobalPresence() {
  const dots = useMemo(() => buildDots(3.2), [])
  const [active, setActive] = useState(OFFICES[0])

  return (
    <section id="presence" className="relative overflow-hidden bg-white py-24 dark:bg-navy lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6">
        <SectionHeading
          eyebrow="Global presence"
          title={
            <>
              Local conviction, <span className="italic text-royal dark:text-gold">global reach.</span>
            </>
          }
          lead="Ten regional headquarters and operations in thirty-four countries — close to the markets we serve, accountable to the communities we join."
          align="center"
        />

        <Reveal delay={0.1}>
          <div className="relative mt-14 overflow-hidden rounded-[28px] border border-navy/8 bg-gradient-to-b from-ivory to-white p-4 dark:border-white/10 dark:from-white/[0.04] dark:to-transparent sm:p-8">
            <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="h-auto w-full" role="img" aria-label="World map of office locations">
              {dots.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={1.7} className="fill-navy/20 dark:fill-white/20" />
              ))}

              {OFFICES.map((o, i) => {
                const { x, y } = project(o.lat, o.lon)
                const isActive = active?.id === o.id
                return (
                  <g
                    key={o.id}
                    onMouseEnter={() => setActive(o)}
                    className="cursor-pointer"
                  >
                    <motion.circle
                      cx={x}
                      cy={y}
                      r={4}
                      className="fill-gold"
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2 + i * 0.09, type: 'spring', stiffness: 260, damping: 16 }}
                      style={{ originX: `${x}px`, originY: `${y}px` }}
                    />
                    <motion.circle
                      cx={x}
                      cy={y}
                      r={4}
                      className="fill-gold/40"
                      animate={{ r: [4, 16], opacity: [0.55, 0] }}
                      transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.28, ease: 'easeOut' }}
                    />
                    <circle cx={x} cy={y} r={16} fill="transparent" />
                    <text
                      x={x + 11}
                      y={y + 4}
                      className={cn(
                        'text-[11px] font-semibold transition-opacity',
                        isActive ? 'fill-gold opacity-100' : 'fill-navy/45 opacity-0 dark:fill-white/60 sm:opacity-100'
                      )}
                      style={{ fontSize: 12 }}
                    >
                      {o.city}
                    </text>
                  </g>
                )
              })}
            </svg>

            {/* Active office card */}
            <div className="pointer-events-none absolute bottom-6 left-6 right-6 flex justify-start sm:right-auto">
              <motion.div
                key={active?.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="rounded-2xl border border-navy/10 bg-white/85 px-6 py-4 shadow-[0_20px_50px_-25px_rgba(8,27,51,0.5)] backdrop-blur-xl dark:border-white/12 dark:bg-navy/70"
              >
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                  <MapPin className="h-3.5 w-3.5" /> {active?.role}
                </div>
                <div className="font-display mt-2 text-xl text-navy dark:text-white">
                  {active?.city}, {active?.country}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[12px] text-navy/50 dark:text-white/50">
                  <Users2 className="h-3.5 w-3.5" /> {active?.people} colleagues
                </div>
              </motion.div>
            </div>
          </div>
        </Reveal>

        {/* Region stats */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {REGION_STATS.map((r, i) => (
            <Reveal key={r.region} delay={0.06 * i}>
              <div className="group rounded-[22px] border border-navy/8 bg-ivory p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-royal dark:text-gold">{r.region}</div>
                <div className="font-display mt-4 text-3xl font-semibold text-navy dark:text-white">
                  <Counter value={r.countries} /> <span className="text-base font-normal text-navy/40 dark:text-white/40">countries</span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-navy/8 pt-4 text-[12px] dark:border-white/10">
                  <span className="text-navy/55 dark:text-white/55">{r.people} people</span>
                  <span className="font-semibold text-gold">{r.revenue} of revenue</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

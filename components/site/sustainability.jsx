'use client'

import { motion } from 'framer-motion'
import { Leaf, SunMedium, Droplets, Recycle, ArrowUpRight } from 'lucide-react'
import { SUSTAINABILITY, SDGS } from '@/lib/site-data'
import { SectionHeading, Reveal, Stagger, staggerItem, GoldButton } from './primitives'

const ICONS = { Leaf, SunMedium, Droplets, Recycle }

export default function Sustainability() {
  return (
    <section id="sustainability" className="relative overflow-hidden bg-ivory py-24 dark:bg-[#04101f] lg:py-32">
      <div className="pointer-events-none absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[140px]" />
      <div className="relative mx-auto max-w-[1400px] px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            className="lg:col-span-7"
            eyebrow="Sustainability & ESG"
            title={
              <>
                Prosperity that the next
                <br />
                <span className="italic text-royal dark:text-gold">century can inherit.</span>
              </>
            }
            lead="Our ESG framework is not a report — it is a capital allocation discipline. Every project we underwrite is tested against climate, community and governance thresholds before a single dollar is committed."
          />
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="rounded-[24px] border border-navy/8 bg-white p-7 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">Aligned to</div>
              <div className="mt-4 flex flex-wrap gap-2">
                {SDGS.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-navy/10 bg-ivory px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-navy/65 transition-colors hover:border-gold hover:text-navy dark:border-white/12 dark:bg-white/[0.04] dark:text-white/65"
                  >
                    {s}
                  </span>
                ))}
              </div>
              <div className="mt-6 border-t border-navy/8 pt-5 dark:border-white/10">
                <GoldButton href="#news" className="w-full">
                  ESG Report 2025 <ArrowUpRight className="h-4 w-4" />
                </GoldButton>
              </div>
            </div>
          </Reveal>
        </div>

        <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SUSTAINABILITY.map((s) => {
            const Icon = ICONS[s.icon] || Leaf
            return (
              <motion.div
                key={s.id}
                variants={staggerItem}
                whileHover={{ y: -8 }}
                className="group relative overflow-hidden rounded-[24px] border border-navy/8 bg-white p-7 transition-shadow duration-500 hover:shadow-[0_36px_70px_-40px_rgba(8,27,51,0.55)] dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-gold to-transparent transition-transform duration-700 group-hover:scale-x-100" />
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-gold/25 bg-gold/10 text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-navy">
                  <Icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h3 className="font-display mt-6 text-[19px] leading-snug text-navy dark:text-white">{s.title}</h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-navy/55 dark:text-white/55">{s.body}</p>
                <div className="mt-7">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em]">
                    <span className="text-navy/45 dark:text-white/45">Progress</span>
                    <span className="text-gold">{s.metric}</span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-navy/8 dark:bg-white/10">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-royal to-gold"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${s.progress}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

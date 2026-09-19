'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Mountain,
  Building2,
  Hotel,
  Briefcase,
  Wind,
  Home,
  Cpu,
  HeartPulse,
  Wheat,
  Truck,
} from 'lucide-react'
import { COMPANIES } from '@/lib/site-data'
import { SectionHeading, Stagger, staggerItem, GhostButton } from './primitives'
import { cn } from '@/lib/utils'

const ICONS = { Mountain, Building2, Hotel, Briefcase, Wind, Home, Cpu, HeartPulse, Wheat, Truck }

export default function Portfolio({ companies = COMPANIES }) {
  const list = companies?.length ? companies : COMPANIES
  const sectors = ['All', ...list.map((c) => c.sector)]
  const [filter, setFilter] = useState('All')
  const visible = filter === 'All' ? list : list.filter((c) => c.sector === filter)

  return (
    <section id="companies" className="relative overflow-hidden bg-ivory py-24 dark:bg-[#04101f] lg:py-32">
      <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-royal/10 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-[380px] w-[380px] rounded-full bg-gold/10 blur-[130px]" />

      <div className="relative mx-auto max-w-[1400px] px-6">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Companies"
            title={
              <>
                A portfolio built to
                <br />
                <span className="italic text-royal dark:text-gold">outlast cycles.</span>
              </>
            }
            lead="Ten operating companies, each a leader in its industry, each governed to the same uncompromising standard. Select any company to open its page."
            className="max-w-2xl"
          />
          <div className="shrink-0">
            <GhostButton tone="dark" href="#contact">
              Investor relations <ArrowUpRight className="h-4 w-4" />
            </GhostButton>
          </div>
        </div>

        {/* Sector filter */}
        <div className="mt-12 flex flex-wrap gap-2.5">
          {sectors.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                'rounded-full border px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] transition-all duration-400',
                filter === s
                  ? 'border-gold bg-gold text-navy shadow-[0_10px_26px_-12px_rgba(212,175,55,0.8)]'
                  : 'border-navy/12 bg-white/70 text-navy/60 hover:border-navy/30 hover:text-navy dark:border-white/12 dark:bg-white/[0.04] dark:text-white/60 dark:hover:text-white'
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((c) => {
            const Icon = ICONS[c.icon] || Building2
            return (
              <motion.article
                key={c.id}
                variants={staggerItem}
                layout
                whileHover={{ y: -10 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="group relative overflow-hidden rounded-[24px] border border-navy/8 bg-white shadow-[0_2px_10px_-6px_rgba(8,27,51,0.2)] transition-shadow duration-500 hover:shadow-[0_40px_70px_-40px_rgba(8,27,51,0.6)] dark:border-white/10 dark:bg-white/[0.03]"
              >
                <Link href={`/companies/${c.slug || c.id}`} className="block" aria-label={`Open ${c.name} page`}>
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/25 to-transparent opacity-90" />
                  <div className="absolute left-5 top-5 grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-white/10 text-gold backdrop-blur-md transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-navy">
                    <Icon className="h-[19px] w-[19px]" strokeWidth={1.7} />
                  </div>
                  <div className="absolute bottom-4 left-5 right-5">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">{c.sector}</div>
                    <h3 className="font-display mt-1.5 text-[19px] leading-snug text-white">{c.name}</h3>
                  </div>
                </div>

                <div className="p-6">
                  <div className="h-px w-9 bg-gold transition-all duration-500 group-hover:w-20" />
                  <p className="mt-4 text-[13.5px] leading-relaxed text-navy/60 dark:text-white/55">{c.description}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-navy/8 pt-4 dark:border-white/10">
                    <div>
                      <div className="text-[13px] font-semibold text-navy dark:text-white">{c.metric}</div>
                      <div className="text-[10.5px] uppercase tracking-[0.16em] text-navy/40 dark:text-white/40">
                        Since {c.founded}
                      </div>
                    </div>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-navy/12 text-navy/50 transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-navy dark:border-white/15 dark:text-white/50">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-royal opacity-0 transition-opacity duration-500 group-hover:opacity-100 dark:text-gold">
                    View company page
                  </div>
                </div>
                </Link>
              </motion.article>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

'use client'

import { motion } from 'framer-motion'
import { ArrowUpRight, Clock } from 'lucide-react'
import { NEWS } from '@/lib/site-data'
import { SectionHeading, Reveal, GhostButton } from './primitives'

function fmt(d) {
  try {
    return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return d
  }
}

export default function News({ news = NEWS }) {
  const list = news?.length ? news : NEWS
  const featured = list.find((n) => n.featured) || list[0]
  const rest = list.filter((n) => n.id !== featured.id).slice(0, 3)

  return (
    <section id="news" className="relative bg-white py-24 dark:bg-navy lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Newsroom"
            title={
              <>
                Latest from <span className="italic text-royal dark:text-gold">the Group.</span>
              </>
            }
            className="max-w-xl"
          />
          <GhostButton tone="dark" href="#contact">
            All press releases <ArrowUpRight className="h-4 w-4" />
          </GhostButton>
        </div>

        <div className="mt-14 grid gap-7 lg:grid-cols-12">
          {/* Featured */}
          <Reveal className="lg:col-span-7">
            <motion.article
              whileHover={{ y: -8 }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
              className="group relative h-full overflow-hidden rounded-[26px] border border-navy/8 dark:border-white/10"
            >
              <div className="relative h-[420px] overflow-hidden">
                <img
                  src={featured.image}
                  alt={featured.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-8">
                <div className="flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.22em]">
                  <span className="rounded-full bg-gold px-3 py-1.5 text-navy">{featured.category}</span>
                  <span className="text-white/60">{fmt(featured.date)}</span>
                </div>
                <h3 className="font-display mt-5 max-w-2xl text-[clamp(1.4rem,2.5vw,2rem)] leading-[1.2] text-white">
                  {featured.title}
                </h3>
                <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-white/60">{featured.excerpt}</p>
                <div className="mt-6 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-gold">
                  Read release <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </div>
            </motion.article>
          </Reveal>

          {/* List */}
          <div className="grid gap-5 lg:col-span-5">
            {rest.map((n, i) => (
              <Reveal key={n.id} delay={0.08 * i}>
                <motion.article
                  whileHover={{ x: 6 }}
                  className="group flex gap-5 rounded-[22px] border border-navy/8 bg-ivory p-4 transition-all duration-500 hover:border-gold/40 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div className="h-24 w-28 shrink-0 overflow-hidden rounded-2xl">
                    <img
                      src={n.image}
                      alt={n.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em]">
                      <span className="text-gold">{n.category}</span>
                      <span className="flex items-center gap-1 text-navy/35 dark:text-white/35">
                        <Clock className="h-3 w-3" /> {n.readTime}
                      </span>
                    </div>
                    <h4 className="font-display mt-2 text-[15.5px] leading-snug text-navy dark:text-white">{n.title}</h4>
                    <div className="mt-2 text-[11.5px] text-navy/40 dark:text-white/40">{fmt(n.date)}</div>
                  </div>
                </motion.article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

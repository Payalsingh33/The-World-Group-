'use client'

import { Eye, Target, Gem, History } from 'lucide-react'
import { Reveal, Eyebrow } from './primitives'

export default function Purpose({ vision, mission, values, history }) {
  const v = vision || {}
  const m = mission || {}
  const val = values || {}
  const h = history || {}
  const items = Array.isArray(val.items) ? val.items : []
  const milestones = Array.isArray(h.milestones) ? h.milestones : []

  return (
    <section id="purpose" className="relative overflow-hidden bg-white py-20 dark:bg-navy lg:py-28">
      <div className="mx-auto max-w-[1400px] px-6">
        {/* Vision / Mission */}
        <div className="grid gap-6 lg:grid-cols-2">
          {[
            { icon: Eye, title: v.title || 'Our Vision', text: v.text },
            { icon: Target, title: m.title || 'Our Mission', text: m.text },
          ].map((x, i) => (
            <Reveal key={x.title} delay={i * 0.08}>
              <div className="group relative h-full overflow-hidden rounded-[26px] border border-navy/8 bg-gradient-to-br from-ivory to-white p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 dark:border-white/10 dark:from-white/[0.05] dark:to-transparent sm:p-10">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-gold/25 bg-gold/10 text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-navy">
                  <x.icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h3 className="font-display mt-6 text-[clamp(1.3rem,2.4vw,1.9rem)] text-navy dark:text-white">{x.title}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-navy/60 dark:text-white/60">{x.text}</p>
                <div className="mt-7 h-px w-full bg-gradient-to-r from-gold/70 to-transparent" />
              </div>
            </Reveal>
          ))}
        </div>

        {/* Values */}
        {items.length > 0 ? (
          <div className="mt-8 rounded-[26px] border border-navy/8 bg-navy p-8 dark:border-white/10 sm:p-10">
            <div className="flex flex-wrap items-center gap-4">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                <Gem className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <h3 className="font-display text-2xl text-white">{val.title || 'Our Values'}</h3>
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, i) => (
                <Reveal key={item} delay={i * 0.05}>
                  <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-md transition-colors duration-400 hover:border-gold/40">
                    <span className="mt-0.5 text-[11px] font-semibold text-gold">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-[13.5px] leading-relaxed text-white/75">{item}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}

        {/* History timeline */}
        {milestones.length > 0 ? (
          <div className="mt-16">
            <Reveal>
              <div className="flex items-center gap-4">
                <History className="h-5 w-5 text-gold" strokeWidth={1.7} />
                <Eyebrow>{h.title || 'Our History'}</Eyebrow>
              </div>
            </Reveal>
            <div className="relative mt-10 pl-6">
              <span className="absolute left-0 top-2 bottom-2 w-px bg-gradient-to-b from-gold via-royal/40 to-transparent" />
              {milestones.map((mile, i) => {
                const [year, ...rest] = String(mile).split('—')
                return (
                  <Reveal key={mile} delay={i * 0.05}>
                    <div className="group relative mb-8 last:mb-0">
                      <span className="absolute -left-[27px] top-2 grid h-3 w-3 place-items-center rounded-full border-2 border-gold bg-white transition-transform duration-400 group-hover:scale-125 dark:bg-navy" />
                      <div className="font-display text-xl text-navy dark:text-white">{year.trim()}</div>
                      {rest.length ? (
                        <div className="mt-1.5 text-[14px] leading-relaxed text-navy/60 dark:text-white/60">
                          {rest.join('—').trim()}
                        </div>
                      ) : null}
                    </div>
                  </Reveal>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

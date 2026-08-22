'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Play, MousePointer2 } from 'lucide-react'
import { HERO_SLIDES } from '@/lib/site-data'
import { GoldButton, GhostButton, Magnetic } from './primitives'

export default function Hero({ content, slides: cmsSlides }) {
  const c = content || {}
  const HERO = Array.isArray(cmsSlides) && cmsSlides.length ? cmsSlides : HERO_SLIDES
  const headline = c.heroHeadline || 'Building a world that'
  const highlight = c.heroHighlight || 'lasts.'
  const words = [...headline.split(' '), highlight]
  const stats = [
    { value: c.statRevenue || '$46B', label: c.statRevenueLabel || 'Group revenue' },
    { value: c.statCountries || '34', label: c.statCountriesLabel || 'Countries' },
    { value: c.statVerticals || '8', label: c.statVerticalsLabel || 'Business verticals' },
  ]
  const [i, setI] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % HERO.length), 6000)
    return () => clearInterval(t)
  }, [HERO.length])

  const slide = HERO[i] || HERO[0]

  return (
    <section id="home" className="relative min-h-[100svh] w-full overflow-hidden bg-navy">
      {/* Cinematic rotating background */}
      <AnimatePresence mode="sync">
        <motion.div
          key={slide?.id || i}
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.6, ease: 'easeInOut' }, scale: { duration: 7.5, ease: 'linear' } }}
          className="absolute inset-0"
        >
          <img src={slide.image} alt={slide.company} className="h-full w-full object-cover" />
        </motion.div>
      </AnimatePresence>

      {/* Luxury overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy/85 via-navy/65 to-navy" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_20%_20%,rgba(18,60,105,0.55),transparent_60%)]" />
      <div className="absolute inset-0 opacity-[0.15] [background-image:linear-gradient(to_right,rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:12.5%_100%]" />

      {/* Content */}
      <div className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-center px-6 pb-28 pt-36">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.7, duration: 0.8 }}
          className="flex items-center gap-4"
        >
          <span className="h-px w-14 bg-gold" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.34em] text-gold">
            {c.heroKicker || 'A multinational conglomerate · Est. 1978'}
          </span>
        </motion.div>

        <h1 className="font-display mt-8 max-w-4xl text-[clamp(2.7rem,7vw,5.6rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-white">
          {words.map((w, idx) => (
            <motion.span
              key={w + idx}
              initial={{ opacity: 0, y: 46 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8 + idx * 0.11, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="mr-[0.28em] inline-block"
            >
              {w === highlight ? (
                <span className="bg-gradient-to-r from-gold via-[#f0dc94] to-gold bg-clip-text italic text-transparent">
                  {w}
                </span>
              ) : (
                w
              )}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.5, duration: 0.9 }}
          className="mt-8 max-w-xl text-[1.0625rem] leading-relaxed text-white/70"
        >
          {c.heroSubtext ||
            'Eight industries, thirty-four countries, one enduring standard. From critical minerals and clean power to landmark infrastructure and intelligent technology — we build the institutions that carry economies forward.'}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.7, duration: 0.9 }}
          className="mt-11 flex flex-wrap items-center gap-4"
        >
          <Magnetic>
            <GoldButton href="#companies">
              {c.ctaPrimary || 'Explore Portfolio'} <ArrowRight className="h-4 w-4" />
            </GoldButton>
          </Magnetic>
          <Magnetic>
            <GhostButton href="#leadership">
              <Play className="h-3.5 w-3.5" /> {c.ctaSecondary || 'Our Story'}
            </GhostButton>
          </Magnetic>
        </motion.div>

        {/* Floating statistics + featured company */}
        <div className="mt-16 grid gap-6 lg:mt-24 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.9, duration: 0.9 }}
            className="lg:col-span-7"
          >
            <div className="grid grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-3xl border border-white/12 bg-white/[0.06] backdrop-blur-xl">
              {stats.map((s) => (
                <div key={s.label} className="px-5 py-6 text-center sm:px-8">
                  <div className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-semibold text-white">{s.value}</div>
                  <div className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-white/50">{s.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 3.05, duration: 0.9 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-white/12 bg-gradient-to-br from-white/[0.09] to-white/[0.02] p-6 backdrop-blur-xl">
              <div className="text-[10px] uppercase tracking-[0.28em] text-gold">Featured company</div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.55 }}
                  className="mt-3"
                >
                  <div className="font-display text-xl text-white">{slide.company}</div>
                  <div className="mt-1 text-[13px] text-white/55">{slide.line}</div>
                </motion.div>
              </AnimatePresence>
              <div className="mt-5 flex items-center gap-2">
                {HERO.map((s, idx) => (
                  <button
                    key={s.id}
                    aria-label={s.company}
                    onClick={() => setI(idx)}
                    className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/15"
                  >
                    <motion.span
                      className="block h-full bg-gold"
                      initial={false}
                      animate={{ width: idx === i ? '100%' : '0%' }}
                      transition={{ duration: idx === i ? 6 : 0.3, ease: 'linear' }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.3, duration: 1 }}
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
      >
        <span className="text-[9px] uppercase tracking-[0.36em] text-white/45">Scroll</span>
        <span className="relative h-12 w-[1px] overflow-hidden bg-white/20">
          <motion.span
            className="absolute inset-x-0 top-0 h-4 bg-gold"
            animate={{ y: [-16, 48] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
        <MousePointer2 className="h-3.5 w-3.5 text-white/40" />
      </motion.a>
    </section>
  )
}

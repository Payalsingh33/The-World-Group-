'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion'
import { cn } from '@/lib/utils'

/* ---------------- Reveal on scroll ---------------- */
export function Reveal({ children, delay = 0, y = 28, className, once = true }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-80px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function Stagger({ children, className, gap = 0.09 }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  )
}

export const staggerItem = {
  hidden: { opacity: 0, y: 34 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
}

/* ---------------- Animated counter ---------------- */
export function Counter({ value, suffix = '', prefix = '', duration = 1900, className }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    let raf
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.floor(eased * value))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setDisplay(value)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration])

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}

/* ---------------- Section heading ---------------- */
export function Eyebrow({ children, tone = 'dark', className }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]',
        tone === 'dark' ? 'text-royal dark:text-gold' : 'text-gold',
        className
      )}
    >
      <span className={cn('h-px w-10', tone === 'dark' ? 'bg-gold' : 'bg-gold/70')} />
      {children}
    </div>
  )
}

export function SectionHeading({ eyebrow, title, lead, tone = 'dark', align = 'left', className }) {
  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      <Reveal>
        {eyebrow ? (
          <Eyebrow tone={tone} className={align === 'center' ? 'justify-center' : ''}>
            {eyebrow}
          </Eyebrow>
        ) : null}
      </Reveal>
      <Reveal delay={0.08}>
        <h2
          className={cn(
            'font-display mt-5 text-[clamp(2rem,4.4vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.02em]',
            tone === 'dark' ? 'text-navy dark:text-white' : 'text-white'
          )}
        >
          {title}
        </h2>
      </Reveal>
      {lead ? (
        <Reveal delay={0.16}>
          <p
            className={cn(
              'mt-5 text-[1.0625rem] leading-relaxed',
              tone === 'dark' ? 'text-navy/65 dark:text-white/65' : 'text-white/70'
            )}
          >
            {lead}
          </p>
        </Reveal>
      ) : null}
    </div>
  )
}

/* ---------------- Magnetic button ---------------- */
export function Magnetic({ children, className, strength = 14 }) {
  const ref = useRef(null)
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })

  const onMove = (e) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    x.set(((e.clientX - (r.left + r.width / 2)) / r.width) * strength * 2)
    y.set(((e.clientY - (r.top + r.height / 2)) / r.height) * strength * 2)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ x, y }}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.div>
  )
}

/* ---------------- Luxury buttons ---------------- */
export function GoldButton({ children, href = '#', onClick, className, type }) {
  const inner = (
    <span
      className={cn(
        'group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gold px-7 py-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] text-navy shadow-[0_10px_30px_-10px_rgba(212,175,55,0.7)] transition-all duration-500 hover:shadow-[0_18px_44px_-12px_rgba(212,175,55,0.85)]',
        className
      )}
    >
      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-[900ms] group-hover:translate-x-full" />
      <span className="relative flex items-center gap-2">{children}</span>
    </span>
  )
  if (onClick || type)
    return (
      <button type={type || 'button'} onClick={onClick} className="appearance-none">
        {inner}
      </button>
    )
  return <a href={href}>{inner}</a>
}

export function GhostButton({ children, href = '#', onClick, tone = 'light', className }) {
  const cls = cn(
    'group inline-flex items-center justify-center gap-2 rounded-full border px-7 py-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md transition-all duration-500',
    tone === 'light'
      ? 'border-white/30 bg-white/10 text-white hover:border-gold/70 hover:bg-white/20'
      : 'border-navy/15 bg-navy/[0.03] text-navy hover:border-gold hover:bg-gold/10 dark:border-white/20 dark:bg-white/5 dark:text-white',
    className
  )
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls}>
        {children}
      </button>
    )
  return (
    <a href={href} className={cls}>
      {children}
    </a>
  )
}

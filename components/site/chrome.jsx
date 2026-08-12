'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'

/* Elegant loading animation */
export function Preloader() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setDone(true), 1650)
    return () => clearTimeout(t)
  }, [])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-navy"
          exit={{ opacity: 0, transition: { duration: 0.7, ease: 'easeInOut' } }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="text-center"
          >
            <img
              src="/images/logo-crown.webp"
              alt="The World Group crown emblem"
              className="mx-auto mb-6 h-14 w-14 object-contain drop-shadow-[0_6px_20px_rgba(212,175,55,0.5)]"
            />
            <div className="font-display text-[clamp(1.6rem,4vw,2.4rem)] tracking-[0.34em] text-white">
              THE WORLD GROUP
            </div>
            <div className="mt-4 text-[10px] uppercase tracking-[0.42em] text-gold">Est. 1978</div>
          </motion.div>
          <div className="mt-9 h-[2px] w-56 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full bg-gradient-to-r from-gold/40 via-gold to-gold/40"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.4, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* Scroll progress rail */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const width = useSpring(scrollYProgress, { stiffness: 120, damping: 25, restDelta: 0.001 })
  return (
    <motion.div
      style={{ scaleX: width }}
      className="fixed left-0 top-0 z-[120] h-[2px] w-full origin-left bg-gradient-to-r from-gold via-gold/80 to-royal"
    />
  )
}

/* Premium cursor (desktop only) */
export function LuxuryCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 })
  const [active, setActive] = useState(false)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    setEnabled(true)
    const move = (e) => {
      setPos({ x: e.clientX, y: e.clientY })
      const el = e.target
      setActive(!!(el && el.closest && el.closest('a,button,[data-cursor]')))
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  if (!enabled) return null

  return (
    <>
      <motion.div
        className="pointer-events-none fixed z-[190] hidden rounded-full border border-gold/70 lg:block"
        animate={{ x: pos.x - (active ? 24 : 14), y: pos.y - (active ? 24 : 14), width: active ? 48 : 28, height: active ? 48 : 28, opacity: active ? 1 : 0.55 }}
        transition={{ type: 'spring', stiffness: 350, damping: 28, mass: 0.4 }}
      />
      <motion.div
        className="pointer-events-none fixed z-[190] hidden h-1.5 w-1.5 rounded-full bg-gold lg:block"
        animate={{ x: pos.x - 3, y: pos.y - 3 }}
        transition={{ type: 'spring', stiffness: 900, damping: 40, mass: 0.2 }}
      />
    </>
  )
}

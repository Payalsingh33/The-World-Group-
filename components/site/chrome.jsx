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

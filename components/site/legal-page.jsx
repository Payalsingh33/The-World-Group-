'use client'

import { useEffect, useState } from 'react'
import { allDefaults } from '@/lib/content-schema'

export default function LegalPage({ sectionKey }) {
  const [data, setData] = useState(allDefaults()[sectionKey])

  useEffect(() => {
    fetch('/api/content')
      .then((r) => r.json())
      .then((d) => d?.content?.[sectionKey] && setData(d.content[sectionKey]))
      .catch(() => {})
  }, [sectionKey])

  const body = Array.isArray(data?.body) ? data.body : []

  return (
    <main className="min-h-screen bg-white dark:bg-navy">
      <div className="relative overflow-hidden bg-navy pb-20 pt-28">
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_0%,rgba(18,60,105,0.7),transparent_65%)]" />
        <div className="relative mx-auto max-w-3xl px-6">
          <a href="/" className="text-[11px] uppercase tracking-[0.24em] text-gold transition-colors hover:text-white">
            ← The World Group
          </a>
          <h1 className="font-display mt-6 text-[clamp(2rem,5vw,3.2rem)] leading-tight text-white">{data?.title}</h1>
          <div className="mt-4 text-[11.5px] uppercase tracking-[0.2em] text-white/45">
            Last updated {data?.updated}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-16">
        <div className="space-y-6">
          {body.map((p, i) => (
            <div key={i} className="border-l-2 border-gold/40 pl-6">
              <p className="text-[15px] leading-relaxed text-navy/70 dark:text-white/70">{p}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 border-t border-navy/10 pt-8 dark:border-white/10">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-navy"
          >
            Back to website
          </a>
        </div>
      </div>
    </main>
  )
}

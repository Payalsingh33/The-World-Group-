'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/site/navbar'
import Hero from '@/components/site/hero'
import Heritage from '@/components/site/heritage'
import Purpose from '@/components/site/purpose'
import Portfolio from '@/components/site/portfolio'
import Chairman from '@/components/site/chairman'
import GlobalPresence from '@/components/site/presence'
import Sustainability from '@/components/site/sustainability'
import News from '@/components/site/news'
import Careers from '@/components/site/careers'
import Contact from '@/components/site/contact'
import Footer from '@/components/site/footer'
import { Preloader, ScrollProgress, LuxuryCursor } from '@/components/site/chrome'
import { COMPANIES, NEWS, POSITIONS } from '@/lib/site-data'
import { allDefaults, DEFAULT_SETTINGS } from '@/lib/content-schema'

const App = () => {
  const [data, setData] = useState({
    companies: COMPANIES,
    news: NEWS,
    positions: POSITIONS,
    content: allDefaults(),
    settings: DEFAULT_SETTINGS,
    leadership: [],
    links: [],
    heroSlides: [],
  })

  useEffect(() => {
    let alive = true
    fetch('/api/site')
      .then((r) => r.json())
      .then((d) => {
        if (!alive || !d) return
        setData((prev) => ({
          companies: d?.companies?.length ? d.companies : prev.companies,
          news: d?.news?.length ? d.news : prev.news,
          positions: d?.positions?.length ? d.positions : prev.positions,
          content: { ...prev.content, ...(d.content || {}) },
          settings: { ...prev.settings, ...(d.settings || {}) },
          leadership: d.leadership || [],
          links: d.links || [],
          heroSlides: d.heroSlides || [],
        }))
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const c = data.content || {}

  if (data.settings?.maintenanceMode) {
    return (
      <main className="relative grid min-h-screen place-items-center bg-navy px-6 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_0%,rgba(18,60,105,0.7),transparent_65%)]" />
        <div className="relative">
          <img src={data.settings.logo || '/images/logo-crown.webp'} alt="" className="mx-auto h-16 w-16 object-contain" />
          <h1 className="font-display mt-8 text-[clamp(1.8rem,5vw,3rem)] text-white">
            {data.settings.siteName || 'The World Group'}
          </h1>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent" />
          <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-white/60">
            {data.settings.maintenanceMessage || 'Our website is undergoing scheduled maintenance.'}
          </p>
          <a
            href={`mailto:${data.settings.email || 'info@theworld.co.in'}`}
            className="mt-8 inline-block rounded-full border border-white/25 px-7 py-3.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white/85 transition-colors hover:border-gold hover:text-gold"
          >
            Contact us
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="relative min-h-screen bg-white antialiased dark:bg-navy">
      <Preloader />
      <ScrollProgress />
      <LuxuryCursor />
      <Navbar />
      <Hero content={c.home} slides={data.heroSlides} />
      <Heritage content={c.about} />
      <Purpose vision={c.vision} mission={c.mission} values={c.values} history={c.history} />
      <Portfolio companies={data.companies} />
      <Chairman content={c.chairman} leadership={data.leadership} />
      <GlobalPresence />
      <Sustainability />
      <News news={data.news} />
      <Careers positions={data.positions} />
      <Contact content={c.contact} settings={data.settings} />
      <Footer content={c.footer} settings={data.settings} links={data.links} />
    </main>
  )
}

export default App

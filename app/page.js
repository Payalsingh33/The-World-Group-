'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/site/navbar'
import Hero from '@/components/site/hero'
import Heritage from '@/components/site/heritage'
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

const App = () => {
  const [data, setData] = useState({ companies: COMPANIES, news: NEWS, positions: POSITIONS })

  useEffect(() => {
    let alive = true
    fetch('/api/site')
      .then((r) => r.json())
      .then((d) => {
        if (!alive || !d) return
        setData({
          companies: d?.companies?.length ? d.companies : COMPANIES,
          news: d?.news?.length ? d.news : NEWS,
          positions: d?.positions?.length ? d.positions : POSITIONS,
        })
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  return (
    <main className="relative min-h-screen bg-white antialiased dark:bg-navy">
      <Preloader />
      <ScrollProgress />
      <LuxuryCursor />
      <Navbar />
      <Hero />
      <Heritage />
      <Portfolio companies={data.companies} />
      <Chairman />
      <GlobalPresence />
      <Sustainability />
      <News news={data.news} />
      <Careers positions={data.positions} />
      <Contact />
      <Footer />
    </main>
  )
}

export default App

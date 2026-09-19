'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Phone,
  Mail,
  Globe,
  Linkedin,
  Twitter,
  Instagram,
  UserRound,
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
import Footer from '@/components/site/footer'
import { Reveal } from '@/components/site/primitives'

const ICONS = { Mountain, Building2, Hotel, Briefcase, Wind, Home, Cpu, HeartPulse, Wheat, Truck }

const CompanyView = ({ company, prev, next, index, total, all, content, settings, links }) => {
  const c = company || {}
  const Icon = ICONS[c.icon] || Building2
  const facts = (c.facts || []).filter((f) => f?.label || f?.value)
  const gallery = (c.gallery || []).filter(Boolean)
  const ct = c.contact || {}
  const socials = [
    [ct.socials?.linkedin, Linkedin, 'LinkedIn'],
    [ct.socials?.twitter, Twitter, 'X / Twitter'],
    [ct.socials?.instagram, Instagram, 'Instagram'],
  ].filter(([href]) => !!href)
  const paragraphs = String(c.about || c.description || '')
    .split(/\n{2,}/)
    .filter(Boolean)

  return (
    <main className="min-h-screen bg-navy antialiased">
      {/* Slim header */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-navy/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3.5">
          <Link href="/" className="flex items-center gap-3">
            <img src="/images/logo-crown.webp" alt="The World Group" className="h-10 w-10 object-contain" />
            <span className="leading-none">
              <span className="font-display block text-[13px] font-semibold tracking-[0.2em] text-white">
                THE WORLD
              </span>
              <span className="mt-1 block text-[8.5px] font-medium tracking-[0.46em] text-white/55">G R O U P</span>
            </span>
          </Link>
          <nav className="flex items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.16em]">
            <Link href="/#companies" className="text-white/60 transition-colors hover:text-gold">
              All companies
            </Link>
            <Link href="/#contact" className="hidden text-white/60 transition-colors hover:text-gold sm:block">
              Contact
            </Link>
            <Link
              href="/"
              className="rounded-full border border-white/20 px-5 py-2.5 text-white/85 transition-colors hover:border-gold hover:text-gold"
            >
              Main site
            </Link>
          </nav>
        </div>
      </header>

      {/* Banner */}
      <section className="relative min-h-[72svh] w-full overflow-hidden">
        <img src={c.image} alt={c.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/85 via-navy/55 to-navy" />
        <div className="relative mx-auto flex min-h-[72svh] max-w-[1400px] flex-col justify-end px-6 pb-16 pt-32">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-wrap items-center gap-4">
              {c.logo ? (
                <span className="grid h-[74px] w-[74px] place-items-center overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-1.5 backdrop-blur-xl">
                  <img src={c.logo} alt={`${c.name} logo`} className="h-full w-full object-contain" />
                </span>
              ) : (
                <span className="grid h-[74px] w-[74px] place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
                  <Icon className="h-8 w-8" strokeWidth={1.6} />
                </span>
              )}
              <span className="rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                {c.sector}
              </span>
            </div>
            <h1 className="font-display mt-7 max-w-4xl text-[clamp(2.1rem,5.5vw,4.1rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-white">
              {c.name}
            </h1>
            {c.tagline ? (
              <p className="mt-5 max-w-2xl text-[1.05rem] italic leading-relaxed text-gold/90">{c.tagline}</p>
            ) : null}
            <div className="mt-8 flex flex-wrap items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
              {c.founded ? <span>Est. {c.founded}</span> : null}
              {c.metric ? (
                <>
                  <span className="h-3 w-px bg-white/20" />
                  <span className="text-gold">{c.metric}</span>
                </>
              ) : null}
              {total ? (
                <>
                  <span className="h-3 w-px bg-white/20" />
                  <span>
                    Company {(index ?? 0) + 1} of {total}
                  </span>
                </>
              ) : null}
            </div>
          </motion.div>
        </div>
      </section>

      {/* About + key facts */}
      <section className="relative border-t border-white/10 py-20">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">About the company</div>
            <div className="mt-7 space-y-5">
              {paragraphs.map((para, i) => (
                <p key={i} className="text-[15.5px] leading-[1.85] text-white/70">
                  {para}
                </p>
              ))}
            </div>
          </Reveal>

          {facts.length ? (
            <Reveal delay={0.12} className="lg:col-span-5">
              <div className="rounded-[26px] border border-white/12 bg-white/[0.04] p-8 backdrop-blur-xl">
                <div className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">Key facts</div>
                <dl className="mt-6 divide-y divide-white/10">
                  {facts.map((f, i) => (
                    <div key={i} className="flex items-baseline justify-between gap-6 py-4">
                      <dt className="text-[11px] uppercase tracking-[0.18em] text-white/45">{f.label}</dt>
                      <dd className="font-display text-right text-[16px] text-white">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* Photo strip */}
      {gallery.length ? (
        <section className="border-t border-white/10 py-16">
          <div className="mx-auto max-w-[1400px] px-6">
            <div className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">Gallery</div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.slice(0, 4).map((g, i) => (
                <Reveal key={i} delay={0.06 * i}>
                  <div className="group overflow-hidden rounded-[22px] border border-white/10">
                    <img
                      src={g}
                      alt={`${c.name} photograph ${i + 1}`}
                      loading="lazy"
                      className="h-64 w-full object-cover transition-transform duration-[1400ms] group-hover:scale-110"
                    />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Contact */}
      <section className="border-t border-white/10 py-20">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">Contact</div>
            <h2 className="font-display mt-5 text-[clamp(1.6rem,3vw,2.4rem)] leading-tight text-white">
              Speak with the {c.name} team.
            </h2>
            {ct.person ? (
              <div className="mt-7 flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-4">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                  <UserRound className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <span>
                  <span className="block text-[14px] font-semibold text-white">{ct.person}</span>
                  <span className="block text-[12px] text-white/50">{ct.personRole}</span>
                </span>
              </div>
            ) : null}
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [MapPin, 'Office location', ct.address, null],
                [Phone, 'Phone number', ct.phone, ct.phone ? `tel:${ct.phone.replace(/\s+/g, '')}` : null],
                [Mail, 'Email address', ct.email, ct.email ? `mailto:${ct.email}` : null],
                [Globe, 'Website', ct.website || c.website, ct.website || c.website || null],
              ]
                .filter(([, , value]) => !!value)
                .map(([RowIcon, label, value, href], i) => (
                  <div key={i} className="rounded-[20px] border border-white/12 bg-white/[0.04] p-6">
                    <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
                      <RowIcon className="h-3.5 w-3.5 text-gold" /> {label}
                    </div>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith('http') ? '_blank' : undefined}
                        rel="noreferrer"
                        className="mt-3 block break-words text-[14.5px] leading-relaxed text-white/80 transition-colors hover:text-gold"
                      >
                        {value}
                      </a>
                    ) : (
                      <div className="mt-3 text-[14.5px] leading-relaxed text-white/80">{value}</div>
                    )}
                  </div>
                ))}
            </div>

            {socials.length ? (
              <div className="mt-5 flex items-center gap-3">
                {socials.map(([href, SIcon, label], i) => (
                  <a
                    key={i}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="grid h-11 w-11 place-items-center rounded-xl border border-white/15 text-white/60 transition-colors hover:border-gold hover:text-gold"
                  >
                    <SIcon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            ) : null}

            <Link
              href="/#contact"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-navy transition-all hover:shadow-[0_16px_40px_-14px_rgba(212,175,55,0.9)]"
            >
              Send an enquiry <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Prev / next */}
      <section className="border-t border-white/10 py-12">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-6 px-6">
          {prev ? (
            <Link href={`/companies/${prev.slug}`} className="group flex items-center gap-3 text-left">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/60 transition-colors group-hover:border-gold group-hover:text-gold">
                <ArrowLeft className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-white/40">Previous</span>
                <span className="font-display block text-[15px] text-white">{prev.name}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}

          <Link
            href="/#companies"
            className="order-first w-full text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-gold transition-colors hover:text-white sm:order-none sm:w-auto"
          >
            Back to all companies
          </Link>

          {next ? (
            <Link href={`/companies/${next.slug}`} className="group flex items-center gap-3 text-right">
              <span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-white/40">Next</span>
                <span className="font-display block text-[15px] text-white">{next.name}</span>
              </span>
              <span className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/60 transition-colors group-hover:border-gold group-hover:text-gold">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ) : (
            <span />
          )}
        </div>
      </section>

      {/* All companies */}
      {all?.length ? (
        <section className="border-t border-white/10 py-14">
          <div className="mx-auto max-w-[1400px] px-6">
            <div className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">Group companies</div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {all.map((x) => (
                <Link
                  key={x.id}
                  href={`/companies/${x.slug}`}
                  className={
                    x.slug === c.slug
                      ? 'rounded-full border border-gold bg-gold px-4 py-2 text-[11.5px] font-semibold text-navy'
                      : 'rounded-full border border-white/12 px-4 py-2 text-[11.5px] text-white/60 transition-colors hover:border-gold/50 hover:text-white'
                  }
                >
                  {x.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Footer content={content?.footer} settings={settings} links={links} />
    </main>
  )
}

export default CompanyView

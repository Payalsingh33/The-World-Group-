import Link from 'next/link'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-navy px-6 text-center">
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_0%,rgba(18,60,105,0.65),transparent_65%)]" />
      <div className="relative">
        <img src="/images/logo-crown.webp" alt="" className="mx-auto h-14 w-14 object-contain" />
        <div className="font-display mt-8 text-[clamp(3.5rem,12vw,7rem)] font-semibold leading-none text-white">
          404
        </div>
        <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent" />
        <h1 className="font-display mt-6 text-2xl text-white">This page does not exist</h1>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-white/55">
          The address you entered was not found. Check the spelling, or use one of the links below.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="rounded-full bg-gold px-7 py-3.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-navy transition-shadow hover:shadow-[0_16px_40px_-14px_rgba(212,175,55,0.9)]"
          >
            Back to home
          </Link>
          <Link
            href="/admin"
            className="rounded-full border border-white/25 px-7 py-3.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur-md transition-colors hover:border-gold hover:text-gold"
          >
            Media library (/admin)
          </Link>
        </div>
      </div>
    </main>
  )
}

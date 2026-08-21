'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, Lock, Mail, ShieldCheck, ArrowRight } from 'lucide-react'

const Login = () => {
  const router = useRouter()
  const params = useSearchParams()
  const [form, setForm] = useState({ email: '', password: '' })
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setState('loading')
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Login failed')
      router.replace(params.get('next') || '/admin')
    } catch (err) {
      setError(err.message)
      setState('idle')
    }
  }

  const field =
    'w-full rounded-2xl border border-white/15 bg-white/[0.06] py-3.5 pl-11 pr-4 text-[14px] text-white outline-none backdrop-blur-md transition-all placeholder:text-white/35 focus:border-gold focus:ring-4 focus:ring-gold/15'

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-navy px-6">
      <div className="absolute inset-0 bg-[radial-gradient(100%_70%_at_50%_0%,rgba(18,60,105,0.75),transparent_65%)]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

      <div className="relative w-full max-w-md">
        <div className="text-center">
          <img src="/images/logo-crown.webp" alt="" className="mx-auto h-14 w-14 object-contain" />
          <div className="font-display mt-6 text-[22px] tracking-[0.3em] text-white">THE WORLD GROUP</div>
          <div className="mt-2 text-[10px] uppercase tracking-[0.4em] text-gold">Control Centre</div>
        </div>

        <form
          onSubmit={submit}
          className="mt-9 rounded-[26px] border border-white/12 bg-white/[0.06] p-8 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
            <ShieldCheck className="h-3.5 w-3.5" /> Secure sign in
          </div>

          <div className="mt-6 space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                required
                type="email"
                autoComplete="username"
                placeholder="admin@theworld.co.in"
                value={form.email}
                onChange={set('email')}
                className={field}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                required
                type="password"
                autoComplete="current-password"
                placeholder="Password"
                value={form.password}
                onChange={set('password')}
                className={field}
              />
            </div>
          </div>

          {error ? (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[12.5px] text-red-300">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={state === 'loading'}
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-navy transition-all hover:shadow-[0_18px_44px_-16px_rgba(212,175,55,0.95)] disabled:opacity-70"
          >
            {state === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Verifying
              </>
            ) : (
              <>
                Sign in <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="mt-6 border-t border-white/10 pt-5 text-center text-[11.5px] leading-relaxed text-white/40">
            Accounts lock for 15 minutes after 5 failed attempts.
            <br />
            Sessions are httpOnly and expire after 7 days.
          </div>
        </form>

        <div className="mt-6 text-center">
          <a href="/" className="text-[11px] uppercase tracking-[0.2em] text-white/40 transition-colors hover:text-gold">
            ← Back to website
          </a>
        </div>
      </div>
    </main>
  )
}

export default Login

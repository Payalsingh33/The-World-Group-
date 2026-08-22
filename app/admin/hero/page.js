'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, AlertTriangle, ArrowUp, ArrowDown, PenLine, Images } from 'lucide-react'
import Link from 'next/link'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import ImagePicker from '@/components/admin/image-picker'
import { card, field, Label, Btn, Toggle, PageHead, Empty } from '@/components/admin/ui'
import { cn } from '@/lib/utils'

const BLANK = { kicker: '', company: '', line: '', image: '/images/hero-1-city-dusk.webp', published: true, order: 0 }

const HeroManager = () => {
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const d = await fetch('/api/admin/hero').then((r) => r.json())
    setSlides(d?.slides || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const isNew = !editing.id
      const res = await fetch(isNew ? '/api/admin/hero' : `/api/admin/hero/${editing.id}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editing, order: Number(editing.order) || 0 }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d?.error || 'Save failed')
      setEditing(null)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const patch = async (s, body) => {
    await fetch(`/api/admin/hero/${s.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    load()
  }

  const move = async (index, dir) => {
    const target = slides[index + dir]
    const current = slides[index]
    if (!target) return
    await Promise.all([
      patch(current, { order: target.order ?? index + dir }),
      patch(target, { order: current.order ?? index }),
    ])
  }

  const remove = async (s) => {
    await fetch(`/api/admin/hero/${s.id}`, { method: 'DELETE' })
    setConfirm(null)
    load()
  }

  const set = (k) => (e) => setEditing((f) => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <PageHead
        title="Hero Section"
        subtitle={`${slides.length} rotating slides — each changes the full-screen background and featured company every 6 seconds`}
      >
        <Link href="/admin/content">
          <Btn variant="ghost">
            <PenLine className="h-4 w-4" /> Edit hero headline &amp; buttons
          </Btn>
        </Link>
        <Btn onClick={() => setEditing({ ...BLANK, order: slides.length })}>
          <Plus className="h-4 w-4" /> Add slide
        </Btn>
      </PageHead>

      <div className={cn(card, 'mb-6 flex items-start gap-3 p-5 text-[12.5px] leading-relaxed text-navy/60 dark:text-white/60')}>
        <Images className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <span>
          Slides rotate automatically on the homepage. The <strong>kicker</strong> shows above the featured company name
          in the glass panel, and the <strong>caption</strong> is the line underneath. Headline, paragraph, button labels
          and the three hero statistics live in <strong>Website Content → Homepage / Hero</strong>.
        </span>
      </div>

      {loading ? (
        <div className={cn(card, 'grid place-items-center p-20 text-navy/40 dark:text-white/40')}>
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : slides.length === 0 ? (
        <Empty>No hero slides. Add at least one so the homepage has a background image.</Empty>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {slides.map((s, i) => (
            <div key={s.id} className={cn(card, 'overflow-hidden')}>
              <div className="relative h-52 overflow-hidden bg-navy">
                <img src={s.image} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/40 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">{s.kicker}</div>
                  <div className="font-display mt-1 text-lg text-white">{s.company}</div>
                  <div className="mt-0.5 text-[12px] text-white/60">{s.line}</div>
                </div>
                <span className="absolute left-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[11px] font-bold text-navy">
                  {i + 1}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 p-5">
                <Toggle on={s.published !== false} onClick={() => patch(s, { published: s.published === false })} labels={['Live', 'Hidden']} />
                <div className="ml-auto flex items-center gap-2">
                  <button
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/55 transition-colors hover:border-gold disabled:opacity-30 dark:border-white/12 dark:text-white/55"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    disabled={i === slides.length - 1}
                    onClick={() => move(i, 1)}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/55 transition-colors hover:border-gold disabled:opacity-30 dark:border-white/12 dark:text-white/55"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setEditing({ ...BLANK, ...s })}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/60 transition-colors hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setConfirm(s)}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-red-500/70 transition-colors hover:border-red-400 hover:text-red-500 dark:border-white/12"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-3xl">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
            {editing?.id ? 'Edit hero slide' : 'New hero slide'}
          </div>
          {editing ? (
            <form onSubmit={save} className="mt-5 grid gap-5 lg:grid-cols-2">
              <div className="lg:col-span-2">
                <Label>Background image *</Label>
                <ImagePicker value={editing.image} onChange={(v) => setEditing((f) => ({ ...f, image: v }))} />
                <div className="mt-2 text-[11px] text-navy/40 dark:text-white/40">
                  Use a wide, dark, cinematic photo (1920px+). A navy overlay is applied automatically.
                </div>
              </div>
              <div>
                <Label>Kicker (small gold label)</Label>
                <input value={editing.kicker} onChange={set('kicker')} className={field} placeholder="Renewable Energy" />
              </div>
              <div>
                <Label>Featured company</Label>
                <input value={editing.company} onChange={set('company')} className={field} placeholder="World Renewables" />
              </div>
              <div className="lg:col-span-2">
                <Label>Caption line</Label>
                <input value={editing.line} onChange={set('line')} className={field} placeholder="Powering nations with clean energy" />
              </div>
              <div>
                <Label>Display order</Label>
                <input type="number" value={editing.order ?? 0} onChange={set('order')} className={field} />
              </div>
              <div className="flex items-end">
                <Toggle
                  on={editing.published !== false}
                  onClick={() => setEditing((f) => ({ ...f, published: f.published === false }))}
                  labels={['Live', 'Hidden']}
                />
              </div>
              {error ? <div className="lg:col-span-2 text-[13px] text-red-500">{error}</div> : null}
              <div className="lg:col-span-2 flex gap-3 border-t border-navy/8 pt-5 dark:border-white/10">
                <Btn type="submit" loading={saving}>
                  {editing.id ? 'Save slide' : 'Add slide'}
                </Btn>
                <Btn type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Btn>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <div className="flex items-center gap-3 text-red-500">
            <AlertTriangle className="h-5 w-5" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">Delete slide</span>
          </div>
          <p className="mt-4 text-[14px] text-navy/70 dark:text-white/70">
            Delete the slide for <strong>{confirm?.company || confirm?.kicker}</strong>?
          </p>
          <div className="mt-7 flex gap-3">
            <Btn variant="danger" onClick={() => remove(confirm)}>
              Yes, delete
            </Btn>
            <Btn variant="ghost" onClick={() => setConfirm(null)}>
              Cancel
            </Btn>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default HeroManager

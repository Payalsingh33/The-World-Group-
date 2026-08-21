'use client'

import { useEffect, useState } from 'react'
import { Images, Search, Check, X } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { BUNDLED_IMAGES } from '@/lib/bundled-images'
import { field, Btn } from './ui'
import { cn } from '@/lib/utils'

export default function ImagePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('bundled')
  const [uploads, setUploads] = useState([])
  const [q, setQ] = useState('')

  useEffect(() => {
    if (!open) return
    fetch('/api/media')
      .then((r) => r.json())
      .then((d) => setUploads((d?.media || []).filter((m) => m.contentType?.startsWith('image/'))))
      .catch(() => {})
  }, [open])

  const list =
    tab === 'bundled'
      ? BUNDLED_IMAGES.filter((p) => p.toLowerCase().includes(q.toLowerCase())).map((p) => ({ url: p, name: p.split('/').pop() }))
      : uploads
          .filter((m) => m.filename.toLowerCase().includes(q.toLowerCase()))
          .map((m) => ({ url: m.url, name: m.filename }))

  return (
    <>
      <div className="flex gap-2">
        <input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/company-mining.webp"
          className={field}
        />
        <Btn type="button" variant="ghost" size="sm" onClick={() => setOpen(true)} className="shrink-0">
          <Images className="h-3.5 w-3.5" /> Browse
        </Btn>
      </div>
      {value ? (
        <div className="mt-3 h-28 w-full overflow-hidden rounded-xl border border-navy/10 dark:border-white/10">
          <img src={value} alt="" className="h-full w-full object-cover" />
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl rounded-3xl">
          <div className="flex flex-wrap items-center gap-3">
            {[
              ['bundled', 'Project images'],
              ['uploads', 'Uploaded library'],
            ].map(([k, label]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={cn(
                  'rounded-full border px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-all',
                  tab === k
                    ? 'border-gold bg-gold text-navy'
                    : 'border-navy/12 text-navy/55 hover:border-navy/30 dark:border-white/12 dark:text-white/55'
                )}
              >
                {label}
              </button>
            ))}
            <div className="relative ml-auto">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/35 dark:text-white/35" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search…"
                className={cn(field, 'w-44 pl-9')}
              />
            </div>
          </div>

          <div className="mt-5 grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-4">
            {list.map((img) => (
              <button
                key={img.url}
                onClick={() => {
                  onChange(img.url)
                  setOpen(false)
                }}
                className={cn(
                  'group relative overflow-hidden rounded-xl border transition-all',
                  value === img.url ? 'border-gold ring-2 ring-gold/30' : 'border-navy/10 hover:border-gold dark:border-white/10'
                )}
              >
                <img src={img.url} alt="" className="h-24 w-full object-cover" />
                <span className="block truncate bg-white px-2 py-1.5 text-[10px] text-navy/60 dark:bg-white/[0.06] dark:text-white/60">
                  {img.name}
                </span>
                {value === img.url ? (
                  <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-gold text-navy">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                ) : null}
              </button>
            ))}
            {list.length === 0 ? (
              <div className="col-span-full py-12 text-center text-[13px] text-navy/45 dark:text-white/45">
                Nothing found. Upload images in the Image Manager.
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

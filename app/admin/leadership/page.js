'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, Linkedin, AlertTriangle, GripVertical } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import ImagePicker from '@/components/admin/image-picker'
import { card, field, Label, Btn, Toggle, PageHead, Empty } from '@/components/admin/ui'
import { LEADERSHIP_CATEGORIES } from '@/lib/content-schema'
import { cn } from '@/lib/utils'

const BLANK = {
  name: '',
  role: '',
  category: 'Directors',
  bio: '',
  image: '/images/vice-chairman.webp',
  linkedin: '',
  published: true,
  order: 0,
}

const Leadership = () => {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const d = await fetch('/api/admin/leadership').then((r) => r.json())
    setList(d?.leadership || [])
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
      const res = await fetch(isNew ? '/api/admin/leadership' : `/api/admin/leadership/${editing.id}`, {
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

  const toggle = async (l) => {
    await fetch(`/api/admin/leadership/${l.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: l.published === false }),
    })
    load()
  }

  const remove = async (l) => {
    await fetch(`/api/admin/leadership/${l.id}`, { method: 'DELETE' })
    setConfirm(null)
    load()
  }

  const set = (k) => (e) => setEditing((f) => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <PageHead title="Leadership Management" subtitle={`${list.length} people — shown on the website Leadership section`}>
        <Btn onClick={() => setEditing({ ...BLANK, order: list.length })}>
          <Plus className="h-4 w-4" /> Add leader
        </Btn>
      </PageHead>

      {loading ? (
        <div className={cn(card, 'grid place-items-center p-20 text-navy/40 dark:text-white/40')}>
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <Empty>
          No leaders yet. Add your Chairman, Managing Director, CEO, Directors and Senior Management — they appear in a
          grid under the Chairman&rsquo;s message on the website.
        </Empty>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((l) => (
            <div key={l.id} className={cn(card, 'overflow-hidden')}>
              <div className="relative h-52 overflow-hidden bg-navy/5 dark:bg-white/5">
                <img src={l.image} alt={l.name} className="h-full w-full object-cover object-top" />
                <span className="absolute left-3 top-3 rounded-full bg-navy/85 px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-gold backdrop-blur">
                  {l.category}
                </span>
                <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-navy">
                  <GripVertical className="h-3 w-3" /> {l.order ?? 0}
                </span>
              </div>
              <div className="p-5">
                <div className="text-[15px] font-semibold text-navy dark:text-white">{l.name}</div>
                <div className="mt-1 text-[12.5px] text-navy/55 dark:text-white/55">{l.role || '—'}</div>
                {l.bio ? (
                  <p className="mt-3 line-clamp-3 text-[12.5px] leading-relaxed text-navy/50 dark:text-white/50">{l.bio}</p>
                ) : null}
                <div className="mt-5 flex items-center justify-between border-t border-navy/8 pt-4 dark:border-white/10">
                  <Toggle on={l.published !== false} onClick={() => toggle(l)} labels={['Visible', 'Hidden']} />
                  <div className="flex items-center gap-2">
                    {l.linkedin ? (
                      <a
                        href={l.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/55 hover:border-gold hover:text-gold dark:border-white/12 dark:text-white/55"
                      >
                        <Linkedin className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                    <button
                      onClick={() => setEditing({ ...BLANK, ...l })}
                      className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/60 hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setConfirm(l)}
                      className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-red-500/70 hover:border-red-400 hover:text-red-500 dark:border-white/12"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-3xl">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
            {editing?.id ? 'Edit leader' : 'Add leader'}
          </div>
          {editing ? (
            <form onSubmit={save} className="mt-5 grid gap-5 lg:grid-cols-2">
              <div>
                <Label>Full name *</Label>
                <input required value={editing.name} onChange={set('name')} className={field} />
              </div>
              <div>
                <Label>Designation</Label>
                <input value={editing.role} onChange={set('role')} className={field} placeholder="Group Chief Executive" />
              </div>
              <div>
                <Label>Category</Label>
                <select value={editing.category} onChange={set('category')} className={field}>
                  {LEADERSHIP_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Display order</Label>
                <input type="number" value={editing.order ?? 0} onChange={set('order')} className={field} />
              </div>
              <div className="lg:col-span-2">
                <Label>Short biography</Label>
                <textarea rows={3} value={editing.bio} onChange={set('bio')} className={cn(field, 'resize-none')} />
              </div>
              <div className="lg:col-span-2">
                <Label>Photograph</Label>
                <ImagePicker value={editing.image} onChange={(v) => setEditing((f) => ({ ...f, image: v }))} />
              </div>
              <div className="lg:col-span-2">
                <Label>LinkedIn URL</Label>
                <input value={editing.linkedin} onChange={set('linkedin')} className={field} placeholder="https://" />
              </div>
              <div className="flex items-end">
                <Toggle
                  on={editing.published !== false}
                  onClick={() => setEditing((f) => ({ ...f, published: f.published === false }))}
                  labels={['Visible', 'Hidden']}
                />
              </div>
              {error ? <div className="lg:col-span-2 text-[13px] text-red-500">{error}</div> : null}
              <div className="lg:col-span-2 flex gap-3 border-t border-navy/8 pt-5 dark:border-white/10">
                <Btn type="submit" loading={saving}>
                  {editing.id ? 'Save changes' : 'Add leader'}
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
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">Remove leader</span>
          </div>
          <p className="mt-4 text-[14px] text-navy/70 dark:text-white/70">
            Remove <strong>{confirm?.name}</strong> from the leadership section?
          </p>
          <div className="mt-7 flex gap-3">
            <Btn variant="danger" onClick={() => remove(confirm)}>
              Yes, remove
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

export default Leadership

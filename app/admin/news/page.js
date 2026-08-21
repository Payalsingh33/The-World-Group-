'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, Star, AlertTriangle, Calendar } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import ImagePicker from '@/components/admin/image-picker'
import { card, field, Label, Btn, Toggle, PageHead, Empty } from '@/components/admin/ui'
import { cn } from '@/lib/utils'

const CATEGORIES = ['Press Release', 'Announcement', 'Results', 'Featured', 'Event', 'Award']

const BLANK = {
  title: '',
  category: 'Press Release',
  excerpt: '',
  date: new Date().toISOString().slice(0, 10),
  readTime: '3 min read',
  image: '/images/news-1-green-hydrogen.webp',
  featured: false,
  published: true,
}

const News = () => {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const d = await fetch('/api/admin/news').then((r) => r.json())
    setList(d?.news || [])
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
      const res = await fetch(isNew ? '/api/admin/news' : `/api/admin/news/${editing.id}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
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

  const patch = async (a, body) => {
    await fetch(`/api/admin/news/${a.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    load()
  }

  const remove = async (a) => {
    await fetch(`/api/admin/news/${a.id}`, { method: 'DELETE' })
    setConfirm(null)
    load()
  }

  const set = (k) => (e) => setEditing((f) => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <PageHead title="News &amp; Events" subtitle={`${list.length} articles — newest first`}>
        <Btn onClick={() => setEditing({ ...BLANK })}>
          <Plus className="h-4 w-4" /> Create article
        </Btn>
      </PageHead>

      {loading ? (
        <div className={cn(card, 'grid place-items-center p-20 text-navy/40 dark:text-white/40')}>
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <Empty>No articles yet — create your first press release.</Empty>
      ) : (
        <div className={cn(card, 'divide-y divide-navy/8 overflow-hidden dark:divide-white/10')}>
          {list.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-5 p-5">
              <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-navy/5 dark:bg-white/5">
                <img src={a.image} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-[240px] flex-1">
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  <span className="text-gold">{a.category}</span>
                  <span className="flex items-center gap-1 text-navy/40 dark:text-white/40">
                    <Calendar className="h-3 w-3" /> {a.date}
                  </span>
                  {a.featured ? (
                    <span className="rounded-full bg-gold px-2 py-0.5 text-[9px] text-navy">Featured</span>
                  ) : null}
                </div>
                <div className="mt-1.5 text-[14.5px] font-semibold text-navy dark:text-white">{a.title}</div>
                <div className="mt-1 line-clamp-1 text-[12.5px] text-navy/50 dark:text-white/50">{a.excerpt}</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => patch(a, { featured: !a.featured })}
                  title="Set as featured"
                  className={cn(
                    'grid h-9 w-9 place-items-center rounded-xl border transition-colors',
                    a.featured
                      ? 'border-gold bg-gold text-navy'
                      : 'border-navy/12 text-navy/50 hover:border-gold dark:border-white/12 dark:text-white/50'
                  )}
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
                <Toggle on={a.published !== false} onClick={() => patch(a, { published: a.published === false })} />
                <button
                  onClick={() => setEditing({ ...BLANK, ...a })}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/60 hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setConfirm(a)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-red-500/70 hover:border-red-400 hover:text-red-500 dark:border-white/12"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-3xl">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
            {editing?.id ? 'Edit article' : 'New article'}
          </div>
          {editing ? (
            <form onSubmit={save} className="mt-5 grid gap-5 lg:grid-cols-2">
              <div className="lg:col-span-2">
                <Label>Headline *</Label>
                <input required value={editing.title} onChange={set('title')} className={field} />
              </div>
              <div>
                <Label>Category</Label>
                <select value={editing.category} onChange={set('category')} className={field}>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Date</Label>
                <input type="date" value={editing.date} onChange={set('date')} className={field} />
              </div>
              <div className="lg:col-span-2">
                <Label>Excerpt</Label>
                <textarea rows={3} value={editing.excerpt} onChange={set('excerpt')} className={cn(field, 'resize-none')} />
              </div>
              <div>
                <Label>Read time</Label>
                <input value={editing.readTime} onChange={set('readTime')} className={field} />
              </div>
              <div className="flex items-end gap-5">
                <Toggle
                  on={editing.published !== false}
                  onClick={() => setEditing((f) => ({ ...f, published: f.published === false }))}
                />
                <Toggle
                  on={!!editing.featured}
                  onClick={() => setEditing((f) => ({ ...f, featured: !f.featured }))}
                  labels={['Featured', 'Standard']}
                />
              </div>
              <div className="lg:col-span-2">
                <Label>Featured image</Label>
                <ImagePicker value={editing.image} onChange={(v) => setEditing((f) => ({ ...f, image: v }))} />
              </div>
              {error ? <div className="lg:col-span-2 text-[13px] text-red-500">{error}</div> : null}
              <div className="lg:col-span-2 flex gap-3 border-t border-navy/8 pt-5 dark:border-white/10">
                <Btn type="submit" loading={saving}>
                  {editing.id ? 'Save changes' : 'Publish article'}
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
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">Delete article</span>
          </div>
          <p className="mt-4 text-[14px] text-navy/70 dark:text-white/70">Delete “{confirm?.title}”?</p>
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

export default News

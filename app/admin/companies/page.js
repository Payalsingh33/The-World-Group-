'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Globe,
  Linkedin,
  Twitter,
  Instagram,
  Building2,
  AlertTriangle,
} from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import ImagePicker from '@/components/admin/image-picker'
import { card, field, Label, Btn, Toggle, PageHead, Empty } from '@/components/admin/ui'
import { cn } from '@/lib/utils'

const SECTORS = [
  'Mining',
  'Infrastructure',
  'Hospitality',
  'Consultancy',
  'Renewable Energy',
  'Real Estate',
  'Technology',
  'Healthcare',
  'Logistics',
  'Financial Services',
]

const ICONS = [
  'Mountain',
  'Building2',
  'Hotel',
  'Briefcase',
  'Wind',
  'Home',
  'Cpu',
  'HeartPulse',
]

const BLANK = {
  name: '',
  sector: 'Infrastructure',
  icon: 'Building2',
  tagline: '',
  description: '',
  metric: '',
  founded: new Date().getFullYear(),
  image: '/images/company-infrastructure.webp',
  website: '',
  socials: { linkedin: '', twitter: '', instagram: '' },
  published: true,
}

const Companies = () => {
  const params = useSearchParams()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    const d = await fetch('/api/admin/companies').then((r) => r.json())
    setList(d?.companies || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (params.get('new')) setEditing({ ...BLANK })
  }, [params])

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const isNew = !editing.id
      const res = await fetch(isNew ? '/api/admin/companies' : `/api/admin/companies/${editing.id}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Save failed')
      setEditing(null)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const togglePublish = async (c) => {
    setList((l) => l.map((x) => (x.id === c.id ? { ...x, published: !c.published } : x)))
    await fetch(`/api/admin/companies/${c.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !c.published }),
    })
    load()
  }

  const remove = async (c) => {
    await fetch(`/api/admin/companies/${c.id}`, { method: 'DELETE' })
    setConfirm(null)
    load()
  }

  const set = (k) => (e) => setEditing((f) => ({ ...f, [k]: e.target.value }))
  const setSocial = (k) => (e) =>
    setEditing((f) => ({ ...f, socials: { ...(f.socials || {}), [k]: e.target.value } }))

  return (
    <>
      <PageHead title="Company Management" subtitle={`${list.length} companies in the group portfolio`}>
        <Btn onClick={() => setEditing({ ...BLANK })}>
          <Plus className="h-4 w-4" /> Add company
        </Btn>
      </PageHead>

      {loading ? (
        <div className={cn(card, 'grid place-items-center p-20 text-navy/40 dark:text-white/40')}>
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <Empty>No companies yet — add your first one.</Empty>
      ) : (
        <div className={cn(card, 'overflow-hidden')}>
          <div className="hidden grid-cols-12 gap-4 border-b border-navy/8 px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/45 dark:border-white/10 dark:text-white/45 lg:grid">
            <div className="col-span-4">Company</div>
            <div className="col-span-2">Sector</div>
            <div className="col-span-2">Key metric</div>
            <div className="col-span-2">Links</div>
            <div className="col-span-2 text-right">Status &amp; actions</div>
          </div>

          <div className="divide-y divide-navy/8 dark:divide-white/10">
            {list.map((c) => (
              <div key={c.id} className="grid grid-cols-1 items-center gap-4 px-6 py-5 lg:grid-cols-12">
                <div className="col-span-4 flex items-center gap-4">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-navy/5 dark:bg-white/5">
                    {c.image ? (
                      <img src={c.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-navy/30">
                        <Building2 className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold text-navy dark:text-white">{c.name}</div>
                    <div className="truncate text-[12px] text-navy/50 dark:text-white/50">{c.tagline || '—'}</div>
                  </div>
                </div>

                <div className="col-span-2 text-[12.5px] text-navy/65 dark:text-white/65">{c.sector}</div>
                <div className="col-span-2 text-[12.5px] text-navy/65 dark:text-white/65">{c.metric || '—'}</div>

                <div className="col-span-2 flex items-center gap-2">
                  {[
                    [c.website, Globe],
                    [c.socials?.linkedin, Linkedin],
                    [c.socials?.twitter, Twitter],
                    [c.socials?.instagram, Instagram],
                  ].map(([href, Icon], i) =>
                    href ? (
                      <a
                        key={i}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-navy/12 text-navy/55 transition-colors hover:border-gold hover:text-gold dark:border-white/12 dark:text-white/55"
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span key={i} className="grid h-8 w-8 place-items-center rounded-lg border border-dashed border-navy/10 text-navy/20 dark:border-white/10 dark:text-white/20">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    )
                  )}
                </div>

                <div className="col-span-2 flex items-center justify-end gap-3">
                  <Toggle on={c.published !== false} onClick={() => togglePublish(c)} />
                  <button
                    onClick={() => setEditing({ ...BLANK, ...c, socials: { ...BLANK.socials, ...(c.socials || {}) } })}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/60 transition-colors hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setConfirm(c)}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-red-500/70 transition-colors hover:border-red-400 hover:text-red-500 dark:border-white/12"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit / create dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-3xl">
          <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
            {editing?.id ? 'Edit company' : 'New company'}
          </div>
          <h2 className="font-display mt-2 text-2xl text-navy dark:text-white">
            {editing?.name || 'Add a company'}
          </h2>

          {editing ? (
            <form onSubmit={save} className="mt-6 grid gap-5 lg:grid-cols-2">
              <div>
                <Label>Company name *</Label>
                <input required value={editing.name} onChange={set('name')} className={field} />
              </div>
              <div>
                <Label>Sector / category</Label>
                <select value={editing.sector} onChange={set('sector')} className={field}>
                  {SECTORS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Tagline</Label>
                <input value={editing.tagline} onChange={set('tagline')} className={field} />
              </div>
              <div>
                <Label>Key metric (shown on card)</Label>
                <input value={editing.metric} onChange={set('metric')} className={field} placeholder="9.4 GW live" />
              </div>
              <div className="lg:col-span-2">
                <Label>Description</Label>
                <textarea rows={3} value={editing.description} onChange={set('description')} className={cn(field, 'resize-none')} />
              </div>
              <div>
                <Label>Founded year</Label>
                <input type="number" value={editing.founded} onChange={set('founded')} className={field} />
              </div>
              <div>
                <Label>Card icon</Label>
                <select value={editing.icon} onChange={set('icon')} className={field}>
                  {ICONS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-2">
                <Label>Company image / logo</Label>
                <ImagePicker value={editing.image} onChange={(v) => setEditing((f) => ({ ...f, image: v }))} />
              </div>
              <div className="lg:col-span-2">
                <Label>Website URL</Label>
                <input value={editing.website} onChange={set('website')} className={field} placeholder="https://" />
              </div>
              <div>
                <Label>LinkedIn</Label>
                <input value={editing.socials?.linkedin || ''} onChange={setSocial('linkedin')} className={field} />
              </div>
              <div>
                <Label>Twitter / X</Label>
                <input value={editing.socials?.twitter || ''} onChange={setSocial('twitter')} className={field} />
              </div>
              <div>
                <Label>Instagram</Label>
                <input value={editing.socials?.instagram || ''} onChange={setSocial('instagram')} className={field} />
              </div>
              <div className="flex items-end">
                <Toggle
                  on={editing.published !== false}
                  onClick={() => setEditing((f) => ({ ...f, published: f.published === false }))}
                />
              </div>

              {error ? <div className="lg:col-span-2 text-[13px] text-red-500">{error}</div> : null}

              <div className="lg:col-span-2 flex flex-wrap items-center gap-3 border-t border-navy/8 pt-5 dark:border-white/10">
                <Btn type="submit" loading={saving}>
                  {editing.id ? 'Save changes' : 'Create company'}
                </Btn>
                <Btn type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Btn>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <div className="flex items-center gap-3 text-red-500">
            <AlertTriangle className="h-5 w-5" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">Delete company</span>
          </div>
          <p className="mt-4 text-[14px] text-navy/70 dark:text-white/70">
            Delete <strong>{confirm?.name}</strong>? This removes it from the website permanently.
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

export default Companies

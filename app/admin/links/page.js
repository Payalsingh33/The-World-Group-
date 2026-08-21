'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, ExternalLink, Link2 } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { card, field, Label, Btn, Toggle, PageHead, Empty } from '@/components/admin/ui'
import { LINK_GROUPS } from '@/lib/content-schema'
import { cn } from '@/lib/utils'

const BLANK = { label: '', url: '', group: 'Company websites', companyId: '', published: true, order: 0 }

const Links = () => {
  const [list, setList] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [l, c] = await Promise.all([
      fetch('/api/admin/links').then((r) => r.json()),
      fetch('/api/admin/companies').then((r) => r.json()),
    ])
    setList(l?.links || [])
    setCompanies(c?.companies || [])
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
      const res = await fetch(isNew ? '/api/admin/links' : `/api/admin/links/${editing.id}`, {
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
    await fetch(`/api/admin/links/${l.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: l.published === false }),
    })
    load()
  }

  const remove = async (l) => {
    await fetch(`/api/admin/links/${l.id}`, { method: 'DELETE' })
    load()
  }

  const set = (k) => (e) => setEditing((f) => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <PageHead
        title="Link Manager"
        subtitle="Central place for company websites, quick links, social profiles and legal links"
      >
        <Btn onClick={() => setEditing({ ...BLANK, order: list.length })}>
          <Plus className="h-4 w-4" /> Add link
        </Btn>
      </PageHead>

      {loading ? (
        <div className={cn(card, 'grid place-items-center p-20 text-navy/40')}>
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <Empty>No links yet — add the website URL for each of your companies.</Empty>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {LINK_GROUPS.filter((g) => list.some((l) => l.group === g)).map((g) => (
            <div key={g} className={cn(card, 'overflow-hidden')}>
              <div className="border-b border-navy/8 px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-royal dark:border-white/10 dark:text-gold">
                {g}
              </div>
              <div className="divide-y divide-navy/8 dark:divide-white/10">
                {list
                  .filter((l) => l.group === g)
                  .map((l) => (
                    <div key={l.id} className="flex items-center gap-4 px-6 py-4">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-navy/12 text-gold dark:border-white/12">
                        <Link2 className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13.5px] font-semibold text-navy dark:text-white">{l.label}</div>
                        <div className="truncate text-[11.5px] text-navy/45 dark:text-white/45">{l.url}</div>
                      </div>
                      <Toggle on={l.published !== false} onClick={() => toggle(l)} labels={['Live', 'Hidden']} />
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/55 hover:border-gold hover:text-gold dark:border-white/12 dark:text-white/55"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        onClick={() => setEditing({ ...BLANK, ...l })}
                        className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/60 hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => remove(l)}
                        className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-red-500/70 hover:border-red-400 hover:text-red-500 dark:border-white/12"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg rounded-3xl">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
            {editing?.id ? 'Edit link' : 'Add link'}
          </div>
          {editing ? (
            <form onSubmit={save} className="mt-5 space-y-4">
              <div>
                <Label>Label *</Label>
                <input required value={editing.label} onChange={set('label')} className={field} />
              </div>
              <div>
                <Label>URL *</Label>
                <input required value={editing.url} onChange={set('url')} className={field} placeholder="https://" />
              </div>
              <div>
                <Label>Group</Label>
                <select value={editing.group} onChange={set('group')} className={field}>
                  {LINK_GROUPS.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Attach to company (optional)</Label>
                <select value={editing.companyId} onChange={set('companyId')} className={field}>
                  <option value="">— none —</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between">
                <Toggle
                  on={editing.published !== false}
                  onClick={() => setEditing((f) => ({ ...f, published: f.published === false }))}
                  labels={['Live', 'Hidden']}
                />
                <div className="w-24">
                  <Label>Order</Label>
                  <input type="number" value={editing.order ?? 0} onChange={set('order')} className={field} />
                </div>
              </div>
              {error ? <div className="text-[13px] text-red-500">{error}</div> : null}
              <div className="flex gap-3 border-t border-navy/8 pt-5 dark:border-white/10">
                <Btn type="submit" loading={saving}>
                  {editing.id ? 'Save' : 'Add link'}
                </Btn>
                <Btn type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Btn>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}

export default Links

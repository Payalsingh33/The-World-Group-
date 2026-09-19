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
  ExternalLink,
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
  'Agri & Foods',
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
  'Wheat',
  'Truck',
]

const EMPTY_FACTS = [
  { label: '', value: '' },
  { label: '', value: '' },
  { label: '', value: '' },
  { label: '', value: '' },
  { label: '', value: '' },
]

const EMPTY_CONTACT = {
  person: '',
  personRole: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  socials: { linkedin: '', twitter: '', instagram: '' },
}

const BLANK = {
  name: '',
  slug: '',
  sector: 'Infrastructure',
  icon: 'Building2',
  tagline: '',
  description: '',
  about: '',
  metric: '',
  founded: new Date().getFullYear(),
  image: '/images/company-infrastructure.webp',
  logo: '',
  facts: EMPTY_FACTS,
  gallery: ['', '', '', ''],
  contact: EMPTY_CONTACT,
  website: '',
  socials: { linkedin: '', twitter: '', instagram: '' },
  published: true,
}

// Normalise a company record for the editor form (fixed-length facts + gallery rows)
const toForm = (c = {}) => ({
  ...BLANK,
  ...c,
  facts: EMPTY_FACTS.map((f, i) => ({ ...f, ...((c.facts || [])[i] || {}) })),
  gallery: [0, 1, 2, 3].map((i) => (c.gallery || [])[i] || ''),
  contact: {
    ...EMPTY_CONTACT,
    ...(c.contact || {}),
    socials: { ...EMPTY_CONTACT.socials, ...(c.contact?.socials || {}) },
  },
  socials: { ...BLANK.socials, ...(c.socials || {}) },
})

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
    if (params.get('new')) setEditing(toForm())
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
        body: JSON.stringify({
          ...editing,
          facts: (editing.facts || []).filter((f) => f.label || f.value),
          gallery: (editing.gallery || []).filter(Boolean),
        }),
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
  const setContact = (k) => (e) =>
    setEditing((f) => ({ ...f, contact: { ...(f.contact || {}), [k]: e.target.value } }))
  const setContactSocial = (k) => (e) =>
    setEditing((f) => ({
      ...f,
      contact: { ...(f.contact || {}), socials: { ...(f.contact?.socials || {}), [k]: e.target.value } },
    }))
  const setFact = (i, k) => (e) =>
    setEditing((f) => {
      const facts = [...(f.facts || [])]
      facts[i] = { ...(facts[i] || {}), [k]: e.target.value }
      return { ...f, facts }
    })
  const setGallery = (i) => (v) =>
    setEditing((f) => {
      const gallery = [...(f.gallery || [])]
      gallery[i] = v
      return { ...f, gallery }
    })
  const Section = ({ title, hint }) => (
    <div className="lg:col-span-2 mt-2 border-t border-navy/8 pt-5 dark:border-white/10">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-gold">{title}</div>
      {hint ? <div className="mt-1.5 text-[12px] text-navy/45 dark:text-white/45">{hint}</div> : null}
    </div>
  )

  return (
    <>
      <PageHead title="Company Management" subtitle={`${list.length} companies in the group portfolio`}>
        <Btn onClick={() => setEditing(toForm())}>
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
                  {c.logo ? (
                    <img src={c.logo} alt="" className="h-11 w-11 shrink-0 rounded-xl object-contain" />
                  ) : null}
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold text-navy dark:text-white">{c.name}</div>
                    <div className="truncate text-[12px] text-navy/50 dark:text-white/50">{c.tagline || '—'}</div>
                    {c.slug ? (
                      <a
                        href={`/companies/${c.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-royal hover:underline dark:text-gold"
                      >
                        <ExternalLink className="h-3 w-3" /> /companies/{c.slug}
                      </a>
                    ) : null}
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
                    onClick={() => setEditing(toForm(c))}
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
                <Label>Banner / card photograph</Label>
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
              <Section title="Company page" hint="These fields build the dedicated page at /companies/<address>." />
              <div>
                <Label>Page address (slug)</Label>
                <input
                  value={editing.slug || ''}
                  onChange={set('slug')}
                  className={field}
                  placeholder="world-renewables"
                />
              </div>
              <div>
                <Label>Company logo</Label>
                <ImagePicker value={editing.logo} onChange={(v) => setEditing((f) => ({ ...f, logo: v }))} />
              </div>
              <div className="lg:col-span-2">
                <Label>About the company (60–120 words)</Label>
                <textarea rows={5} value={editing.about || ''} onChange={set('about')} className={cn(field, 'resize-none')} />
              </div>

              <Section title="Key facts strip" hint="Up to five short facts — leave a row blank to skip it." />
              {(editing.facts || []).map((f, i) => (
                <div key={i} className="grid grid-cols-5 gap-3 lg:col-span-2">
                  <input
                    value={f.label || ''}
                    onChange={setFact(i, 'label')}
                    className={cn(field, 'col-span-2')}
                    placeholder={`Fact ${i + 1} label (e.g. Employees)`}
                  />
                  <input
                    value={f.value || ''}
                    onChange={setFact(i, 'value')}
                    className={cn(field, 'col-span-3')}
                    placeholder="Value (e.g. 6,400)"
                  />
                </div>
              ))}

              <Section title="Photo strip" hint="Two to four photographs shown on the company page." />
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <Label>Photo {i + 1}</Label>
                  <ImagePicker value={(editing.gallery || [])[i] || ''} onChange={setGallery(i)} />
                </div>
              ))}

              <Section title="Contact block" hint="Shown at the bottom of the company page." />
              <div>
                <Label>Contact person</Label>
                <input value={editing.contact?.person || ''} onChange={setContact('person')} className={field} />
              </div>
              <div>
                <Label>Person’s role</Label>
                <input value={editing.contact?.personRole || ''} onChange={setContact('personRole')} className={field} />
              </div>
              <div className="lg:col-span-2">
                <Label>Address</Label>
                <textarea
                  rows={2}
                  value={editing.contact?.address || ''}
                  onChange={setContact('address')}
                  className={cn(field, 'resize-none')}
                />
              </div>
              <div>
                <Label>Phone</Label>
                <input value={editing.contact?.phone || ''} onChange={setContact('phone')} className={field} />
              </div>
              <div>
                <Label>Email</Label>
                <input value={editing.contact?.email || ''} onChange={setContact('email')} className={field} />
              </div>
              <div>
                <Label>Company website (page)</Label>
                <input
                  value={editing.contact?.website || ''}
                  onChange={setContact('website')}
                  className={field}
                  placeholder="https://"
                />
              </div>
              <div>
                <Label>LinkedIn (page)</Label>
                <input
                  value={editing.contact?.socials?.linkedin || ''}
                  onChange={setContactSocial('linkedin')}
                  className={field}
                />
              </div>
              <div>
                <Label>Twitter / X (page)</Label>
                <input
                  value={editing.contact?.socials?.twitter || ''}
                  onChange={setContactSocial('twitter')}
                  className={field}
                />
              </div>
              <div>
                <Label>Instagram (page)</Label>
                <input
                  value={editing.contact?.socials?.instagram || ''}
                  onChange={setContactSocial('instagram')}
                  className={field}
                />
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

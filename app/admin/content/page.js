'use client'

import { useEffect, useState } from 'react'
import { Loader2, Save, RotateCcw, Check, FileText } from 'lucide-react'
import ImagePicker from '@/components/admin/image-picker'
import { card, field, Label, Btn, PageHead } from '@/components/admin/ui'
import { cn } from '@/lib/utils'

const ContentManager = () => {
  const [sections, setSections] = useState([])
  const [content, setContent] = useState({})
  const [active, setActive] = useState('home')
  const [draft, setDraft] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState('')

  const load = async () => {
    const d = await fetch('/api/admin/content').then((r) => r.json())
    setSections(d?.sections || [])
    setContent(d?.content || {})
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    setDraft(content[active] ? { ...content[active] } : {})
  }, [active, content])

  const section = sections.find((s) => s.key === active)

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`/api/admin/content/${active}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: draft }),
    })
    const d = await res.json()
    if (res.ok) {
      setContent((c) => ({ ...c, [active]: d.data }))
      setSaved('Saved — live on the website')
      setTimeout(() => setSaved(''), 2600)
    }
    setSaving(false)
  }

  const reset = async () => {
    const res = await fetch(`/api/admin/content/${active}`, { method: 'DELETE' })
    const d = await res.json()
    if (res.ok) {
      setContent((c) => ({ ...c, [active]: d.data }))
      setDraft(d.data)
      setSaved('Reset to default')
      setTimeout(() => setSaved(''), 2600)
    }
  }

  return (
    <>
      <PageHead title="Website Content" subtitle="Edit any section of the public website. Changes go live immediately." />

      {loading ? (
        <div className={cn(card, 'grid place-items-center p-20 text-navy/40 dark:text-white/40')}>
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Section list */}
          <div className="lg:col-span-3">
            <div className={cn(card, 'overflow-hidden')}>
              {sections.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setActive(s.key)}
                  className={cn(
                    'flex w-full items-center gap-3 border-b border-navy/8 px-5 py-3.5 text-left text-[13px] font-medium transition-colors last:border-0 dark:border-white/10',
                    active === s.key
                      ? 'bg-gold/15 text-navy dark:text-white'
                      : 'text-navy/60 hover:bg-navy/[0.03] dark:text-white/60 dark:hover:bg-white/[0.04]'
                  )}
                >
                  <FileText className={cn('h-4 w-4', active === s.key ? 'text-gold' : 'opacity-40')} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-9">
            <form onSubmit={save} className={cn(card, 'p-7')}>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy/8 pb-5 dark:border-white/10">
                <h2 className="font-display text-xl text-navy dark:text-white">{section?.label}</h2>
                <div className="flex items-center gap-3">
                  {saved ? (
                    <span className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-600">
                      <Check className="h-4 w-4" /> {saved}
                    </span>
                  ) : null}
                  <Btn type="button" variant="ghost" size="sm" onClick={reset}>
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </Btn>
                  <Btn type="submit" size="sm" loading={saving}>
                    <Save className="h-3.5 w-3.5" /> Save
                  </Btn>
                </div>
              </div>

              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                {(section?.fields || []).map((f) => {
                  const value = draft?.[f.name]
                  const wide = f.type !== 'text'
                  return (
                    <div key={f.name} className={wide ? 'lg:col-span-2' : ''}>
                      <Label>{f.label}</Label>
                      {f.type === 'text' ? (
                        <input
                          value={value || ''}
                          onChange={(e) => setDraft((d) => ({ ...d, [f.name]: e.target.value }))}
                          className={field}
                        />
                      ) : f.type === 'textarea' ? (
                        <textarea
                          rows={3}
                          value={value || ''}
                          onChange={(e) => setDraft((d) => ({ ...d, [f.name]: e.target.value }))}
                          className={cn(field, 'resize-none')}
                        />
                      ) : f.type === 'list' ? (
                        <textarea
                          rows={Math.max(4, (Array.isArray(value) ? value.length : 1) + 1)}
                          value={Array.isArray(value) ? value.join('\n') : value || ''}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              [f.name]: e.target.value.split('\n').filter((x) => x.trim() !== ''),
                            }))
                          }
                          className={cn(field, 'resize-y font-mono text-[12.5px] leading-relaxed')}
                        />
                      ) : (
                        <ImagePicker value={value} onChange={(v) => setDraft((d) => ({ ...d, [f.name]: v }))} />
                      )}
                      {f.type === 'list' ? (
                        <div className="mt-1.5 text-[11px] text-navy/40 dark:text-white/40">One entry per line</div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default ContentManager

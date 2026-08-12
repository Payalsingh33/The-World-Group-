'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  UploadCloud,
  Loader2,
  Trash2,
  Copy,
  Check,
  Image as ImageIcon,
  FileText,
  ArrowLeft,
  Link2,
  HardDrive,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const CHUNK = 4 * 1024 * 1024 // 4MB chunks -> safe for proxy body limits
const CATEGORIES = ['news', 'portfolio', 'hero', 'people', 'general', 'resumes']

const bytes = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`)

const Admin = () => {
  const [media, setMedia] = useState([])
  const [category, setCategory] = useState('news')
  const [filter, setFilter] = useState('all')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const [targets, setTargets] = useState({ companies: [], news: [] })
  const [drag, setDrag] = useState(false)
  const inputRef = useRef(null)

  const load = useCallback(async () => {
    const [m, s] = await Promise.all([
      fetch('/api/media').then((r) => r.json()).catch(() => ({ media: [] })),
      fetch('/api/site').then((r) => r.json()).catch(() => ({})),
    ])
    setMedia(m?.media || [])
    setTargets({ companies: s?.companies || [], news: s?.news || [] })
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const uploadOne = async (file) => {
    setStatus(`Uploading ${file.name}`)
    if (file.size <= CHUNK) {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('category', category)
      const res = await fetch('/api/media/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Upload failed')
      setProgress(100)
      return data.media
    }

    // Chunked upload for large files
    const uploadId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const total = Math.ceil(file.size / CHUNK)
    let last = null
    for (let i = 0; i < total; i++) {
      const fd = new FormData()
      fd.append('chunk', file.slice(i * CHUNK, (i + 1) * CHUNK))
      fd.append('uploadId', uploadId)
      fd.append('index', String(i))
      fd.append('total', String(total))
      fd.append('filename', file.name)
      fd.append('contentType', file.type)
      fd.append('category', category)
      fd.append('size', String(file.size))
      const res = await fetch('/api/media/chunk', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || `Chunk ${i + 1} failed`)
      setProgress(Math.round(((i + 1) / total) * 100))
      setStatus(`Uploading ${file.name} — part ${i + 1}/${total}`)
      last = data.media || last
    }
    return last
  }

  const handleFiles = async (files) => {
    if (!files?.length) return
    setBusy(true)
    setError('')
    setProgress(0)
    try {
      for (const f of Array.from(files)) {
        setProgress(0)
        await uploadOne(f)
      }
      setStatus('Upload complete')
      await load()
    } catch (e) {
      setError(e.message)
      setStatus('')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const remove = async (id) => {
    await fetch(`/api/media/${id}`, { method: 'DELETE' })
    load()
  }

  const copy = async (url) => {
    const abs = window.location.origin + url
    try {
      await navigator.clipboard.writeText(abs)
    } catch {}
    setCopied(url)
    setTimeout(() => setCopied(''), 1600)
  }

  const assign = async (url, value) => {
    if (!value) return
    const [target, targetId] = value.split('::')
    const res = await fetch('/api/media/assign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, target, targetId }),
    })
    const data = await res.json()
    setStatus(res.ok ? `Image assigned to ${targetId}` : data?.error || 'Assign failed')
    load()
  }

  const visible = filter === 'all' ? media : media.filter((m) => m.category === filter)
  const totalSize = media.reduce((a, m) => a + (m.size || 0), 0)

  return (
    <main className="min-h-screen bg-ivory pb-24 dark:bg-navy">
      {/* Header */}
      <header className="border-b border-navy/10 bg-navy">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-6 py-6">
          <div className="flex items-center gap-4">
            <img src="/images/logo-crown.webp" alt="" className="h-10 w-10 object-contain" />
            <div>
              <div className="font-display text-lg tracking-[0.2em] text-white">MEDIA LIBRARY</div>
              <div className="text-[10px] uppercase tracking-[0.32em] text-gold">The World Group · Admin</div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden items-center gap-2 text-[12px] text-white/50 sm:flex">
              <HardDrive className="h-4 w-4 text-gold" />
              {media.length} files · {bytes(totalSize)} · MongoDB GridFS
            </div>
            <a
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white/80 transition-colors hover:border-gold hover:text-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to site
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-6 pt-10">
        {/* Category selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-navy/45 dark:text-white/45">
            Upload as
          </span>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all',
                category === c
                  ? 'border-gold bg-gold text-navy'
                  : 'border-navy/12 bg-white text-navy/60 hover:border-navy/30 dark:border-white/12 dark:bg-white/[0.05] dark:text-white/60'
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            handleFiles(e.dataTransfer.files)
          }}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'mt-6 cursor-pointer rounded-[26px] border-2 border-dashed p-12 text-center transition-all duration-300',
            drag
              ? 'border-gold bg-gold/10'
              : 'border-navy/15 bg-white hover:border-gold/60 dark:border-white/15 dark:bg-white/[0.04]'
          )}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={category === 'resumes' ? 'application/pdf' : 'image/*'}
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
            {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <UploadCloud className="h-6 w-6" />}
          </div>
          <div className="font-display mt-6 text-xl text-navy dark:text-white">
            {busy ? status : 'Drag & drop files, or click to browse'}
          </div>
          <div className="mt-2 text-[13px] text-navy/50 dark:text-white/50">
            {category === 'resumes'
              ? 'PDF up to 10MB · stored privately'
              : 'JPG · PNG · WEBP · AVIF · SVG up to 15MB · chunked automatically above 4MB'}
          </div>

          {busy && (
            <div className="mx-auto mt-7 h-1.5 w-64 overflow-hidden rounded-full bg-navy/10 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-royal to-gold transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>

        {error ? <div className="mt-4 text-[13px] text-red-500">{error}</div> : null}
        {!busy && status ? <div className="mt-4 text-[13px] text-emerald-600">{status}</div> : null}

        {/* Library */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl text-navy dark:text-white">Library</h2>
          <div className="flex flex-wrap gap-2">
            {['all', ...CATEGORIES].map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-all',
                  filter === c
                    ? 'border-royal bg-royal text-white dark:border-gold dark:bg-gold dark:text-navy'
                    : 'border-navy/12 text-navy/50 hover:border-navy/30 dark:border-white/12 dark:text-white/50'
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-navy/10 bg-white p-16 text-center text-[14px] text-navy/45 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/45">
            No files yet — upload your first image above.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((m) => (
              <div
                key={m.id}
                className="group overflow-hidden rounded-[22px] border border-navy/10 bg-white transition-shadow duration-500 hover:shadow-[0_30px_60px_-38px_rgba(8,27,51,0.55)] dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="relative h-40 overflow-hidden bg-navy/5 dark:bg-white/5">
                  {m.contentType?.startsWith('image/') ? (
                    <img
                      src={m.url}
                      alt={m.filename}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-navy/35 dark:text-white/35">
                      <FileText className="h-8 w-8" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-navy/80 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-gold backdrop-blur">
                    {m.category}
                  </span>
                </div>
                <div className="p-4">
                  <div className="truncate text-[13px] font-semibold text-navy dark:text-white">{m.filename}</div>
                  <div className="mt-1 text-[11px] text-navy/45 dark:text-white/45">
                    {bytes(m.size || 0)} · {m.contentType}
                  </div>

                  {m.contentType?.startsWith('image/') && (
                    <select
                      defaultValue=""
                      onChange={(e) => assign(m.url, e.target.value)}
                      className="mt-3 w-full rounded-xl border border-navy/12 bg-ivory px-3 py-2 text-[11.5px] text-navy outline-none focus:border-gold dark:border-white/12 dark:bg-white/[0.06] dark:text-white"
                    >
                      <option value="">Use this image for…</option>
                      {targets.companies.map((c) => (
                        <option key={c.id} value={`company::${c.id}`}>
                          Company · {c.name}
                        </option>
                      ))}
                      {targets.news.map((n) => (
                        <option key={n.id} value={`news::${n.id}`}>
                          News · {n.title?.slice(0, 40)}
                        </option>
                      ))}
                    </select>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={() => copy(m.url)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-navy/12 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/60 transition-colors hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                    >
                      {copied === m.url ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied === m.url ? 'Copied' : 'URL'}
                    </button>
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noreferrer"
                      className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-navy/50 transition-colors hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/50"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                    </a>
                    <button
                      onClick={() => remove(m.id)}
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

        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-navy/10 bg-white p-5 text-[12.5px] leading-relaxed text-navy/55 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/55">
          <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <span>
            Files are stored in <strong>MongoDB GridFS</strong> — no external provider or API keys required. Every file
            is served from <code>/api/media/file/&lt;id&gt;</code>. Assigning an image instantly updates that company or
            news card on the live site. Swap to S3/Cloudflare R2 later without changing this page.
          </span>
        </div>
      </div>
    </main>
  )
}

export default Admin

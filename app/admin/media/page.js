'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  UploadCloud,
  Loader2,
  Trash2,
  Copy,
  Check,
  FileText,
  Search,
  FolderPlus,
  Replace,
  Pencil,
  Eye,
  X,
} from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { card, field, Label, Btn, PageHead, Empty, bytes, when } from '@/components/admin/ui'
import { cn } from '@/lib/utils'

const CHUNK = 4 * 1024 * 1024
const CATEGORIES = ['news', 'portfolio', 'hero', 'people', 'general', 'resumes']

const MediaManager = () => {
  const [media, setMedia] = useState([])
  const [folders, setFolders] = useState([])
  const [category, setCategory] = useState('news')
  const [folder, setFolder] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [filterFolder, setFilterFolder] = useState('all')
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const [drag, setDrag] = useState(false)
  const [preview, setPreview] = useState(null)
  const [rename, setRename] = useState(null)
  const inputRef = useRef(null)
  const replaceRef = useRef(null)
  const [replaceTarget, setReplaceTarget] = useState(null)

  const load = useCallback(async () => {
    const params = new URLSearchParams()
    if (filterCat !== 'all') params.set('category', filterCat)
    if (filterFolder !== 'all') params.set('folder', filterFolder)
    if (q) params.set('q', q)
    const [m, f] = await Promise.all([
      fetch(`/api/media?${params}`).then((r) => r.json()),
      fetch('/api/media/folders').then((r) => r.json()),
    ])
    setMedia(m?.media || [])
    setFolders(f?.folders || [])
  }, [filterCat, filterFolder, q])

  useEffect(() => {
    const t = setTimeout(load, q ? 350 : 0)
    return () => clearTimeout(t)
  }, [load, q])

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
        const m = await uploadOne(f)
        if (folder && m?.id) {
          await fetch(`/api/media/${m.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ folder }),
          })
        }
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

  const doReplace = async (files) => {
    if (!files?.length || !replaceTarget) return
    setBusy(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', files[0])
      const res = await fetch(`/api/media/${replaceTarget.id}/replace`, { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Replace failed')
      setStatus(`Replaced ${data.media.filename}`)
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
      setReplaceTarget(null)
      if (replaceRef.current) replaceRef.current.value = ''
    }
  }

  const saveRename = async (e) => {
    e.preventDefault()
    await fetch(`/api/media/${rename.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: rename.filename, folder: rename.folder || '', category: rename.category }),
    })
    setRename(null)
    load()
  }

  const remove = async (id) => {
    await fetch(`/api/media/${id}`, { method: 'DELETE' })
    load()
  }

  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(window.location.origin + url)
    } catch {}
    setCopied(url)
    setTimeout(() => setCopied(''), 1600)
  }

  const totalSize = media.reduce((a, m) => a + (m.size || 0), 0)

  return (
    <>
      <PageHead
        title="Image Manager"
        subtitle={`${media.length} files · ${bytes(totalSize)} · stored in MongoDB GridFS`}
      />

      {/* Upload panel */}
      <div className={cn(card, 'p-6')}>
        <div className="grid gap-5 lg:grid-cols-3">
          <div>
            <Label>Upload category</Label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Folder (optional)</Label>
            <input
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              placeholder="e.g. press-2025"
              list="folder-list"
              className={field}
            />
            <datalist id="folder-list">
              {folders.map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
          </div>
          <div className="flex items-end">
            <Btn onClick={() => inputRef.current?.click()} className="w-full" loading={busy}>
              <FolderPlus className="h-4 w-4" /> Choose files
            </Btn>
          </div>
        </div>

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
            'mt-5 cursor-pointer rounded-[20px] border-2 border-dashed p-10 text-center transition-all duration-300',
            drag ? 'border-gold bg-gold/10' : 'border-navy/15 hover:border-gold/60 dark:border-white/15'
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
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
          </div>
          <div className="font-display mt-5 text-lg text-navy dark:text-white">
            {busy ? status : 'Drag & drop files here'}
          </div>
          <div className="mt-1.5 text-[12.5px] text-navy/50 dark:text-white/50">
            {category === 'resumes'
              ? 'PDF up to 10MB · private'
              : 'JPG · PNG · WEBP · AVIF · SVG up to 15MB · chunked above 4MB (max 200MB)'}
          </div>
          {busy ? (
            <div className="mx-auto mt-6 h-1.5 w-56 overflow-hidden rounded-full bg-navy/10 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-royal to-gold transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          ) : null}
        </div>

        {error ? <div className="mt-4 text-[13px] text-red-500">{error}</div> : null}
        {!busy && status ? <div className="mt-4 text-[13px] text-emerald-600">{status}</div> : null}
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/35 dark:text-white/35" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search files…"
            className={cn(field, 'w-64 pl-10')}
          />
        </div>
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className={cn(field, 'w-auto')}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={filterFolder} onChange={(e) => setFilterFolder(e.target.value)} className={cn(field, 'w-auto')}>
          <option value="all">All folders</option>
          {folders.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {media.length === 0 ? (
        <div className="mt-6">
          <Empty>No files match — upload something above.</Empty>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {media.map((m) => (
            <div key={m.id} className={cn(card, 'group overflow-hidden')}>
              <div className="relative h-40 overflow-hidden bg-navy/5 dark:bg-white/5">
                {m.contentType?.startsWith('image/') ? (
                  <img
                    src={m.url}
                    alt={m.alt || m.filename}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-navy/35 dark:text-white/35">
                    <FileText className="h-8 w-8" />
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-navy/80 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-gold backdrop-blur">
                  {m.category}
                </span>
                {m.folder ? (
                  <span className="absolute right-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-navy">
                    {m.folder}
                  </span>
                ) : null}
                <button
                  onClick={() => setPreview(m)}
                  className="absolute inset-0 grid place-items-center bg-navy/0 opacity-0 transition-all duration-300 group-hover:bg-navy/40 group-hover:opacity-100"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-gold text-navy">
                    <Eye className="h-4 w-4" />
                  </span>
                </button>
              </div>

              <div className="p-4">
                <div className="truncate text-[13px] font-semibold text-navy dark:text-white">{m.filename}</div>
                <div className="mt-1 text-[11px] text-navy/45 dark:text-white/45">
                  {bytes(m.size)} · {when(m.createdAt)}
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2">
                  <button
                    onClick={() => copy(m.url)}
                    title="Copy URL"
                    className="grid h-9 place-items-center rounded-xl border border-navy/12 text-navy/60 transition-colors hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                  >
                    {copied === m.url ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => {
                      setReplaceTarget(m)
                      setTimeout(() => replaceRef.current?.click(), 50)
                    }}
                    title="Replace file"
                    className="grid h-9 place-items-center rounded-xl border border-navy/12 text-navy/60 transition-colors hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                  >
                    <Replace className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setRename({ ...m })}
                    title="Rename / move"
                    className="grid h-9 place-items-center rounded-xl border border-navy/12 text-navy/60 transition-colors hover:border-gold hover:text-navy dark:border-white/12 dark:text-white/60"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => remove(m.id)}
                    title="Delete"
                    className="grid h-9 place-items-center rounded-xl border border-navy/12 text-red-500/70 transition-colors hover:border-red-400 hover:text-red-500 dark:border-white/12"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <input
        ref={replaceRef}
        type="file"
        className="hidden"
        accept={replaceTarget?.contentType?.startsWith('image/') ? 'image/*' : 'application/pdf'}
        onChange={(e) => doReplace(e.target.files)}
      />

      {/* Preview */}
      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-w-3xl rounded-3xl">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">Preview</div>
          <h3 className="font-display mt-2 truncate text-xl text-navy dark:text-white">{preview?.filename}</h3>
          <div className="mt-5 overflow-hidden rounded-2xl border border-navy/10 dark:border-white/10">
            {preview?.contentType?.startsWith('image/') ? (
              <img src={preview.url} alt="" className="max-h-[60vh] w-full object-contain" />
            ) : (
              <div className="grid h-56 place-items-center text-navy/40">
                <FileText className="h-10 w-10" />
              </div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-[12px] text-navy/55 dark:text-white/55">
            <span>{bytes(preview?.size)}</span>
            <span>·</span>
            <span>{preview?.contentType}</span>
            <span>·</span>
            <span>{preview?.category}</span>
            {preview?.folder ? (
              <>
                <span>·</span>
                <span>{preview.folder}</span>
              </>
            ) : null}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Btn onClick={() => copy(preview.url)}>
              <Copy className="h-4 w-4" /> Copy URL
            </Btn>
            <a href={preview?.url} target="_blank" rel="noreferrer">
              <Btn variant="ghost">Open original</Btn>
            </a>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rename / move */}
      <Dialog open={!!rename} onOpenChange={(o) => !o && setRename(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">Rename &amp; organise</div>
          {rename ? (
            <form onSubmit={saveRename} className="mt-5 space-y-4">
              <div>
                <Label>File name</Label>
                <input
                  value={rename.filename}
                  onChange={(e) => setRename((r) => ({ ...r, filename: e.target.value }))}
                  className={field}
                />
              </div>
              <div>
                <Label>Folder</Label>
                <input
                  value={rename.folder || ''}
                  onChange={(e) => setRename((r) => ({ ...r, folder: e.target.value }))}
                  placeholder="e.g. press-2025"
                  className={field}
                />
              </div>
              <div>
                <Label>Category</Label>
                <select
                  value={rename.category}
                  onChange={(e) => setRename((r) => ({ ...r, category: e.target.value }))}
                  className={field}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Btn type="submit">Save</Btn>
                <Btn type="button" variant="ghost" onClick={() => setRename(null)}>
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

export default MediaManager

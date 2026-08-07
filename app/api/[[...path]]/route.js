import { NextResponse } from 'next/server'
import { MongoClient, GridFSBucket, ObjectId } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { COMPANIES, NEWS, POSITIONS, STATS, OFFICES } from '@/lib/site-data'

/* ------------------------- Mongo (cached connection) ------------------------- */
let cached = global._mongo
if (!cached) cached = global._mongo = { client: null, promise: null }

async function getDb() {
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL is not configured')
  if (!cached.promise) {
    cached.promise = new MongoClient(process.env.MONGO_URL).connect().then((c) => {
      cached.client = c
      return c
    })
  }
  const client = await cached.promise
  return client.db(process.env.DB_NAME || 'world_group')
}

const json = (data, status = 200) => NextResponse.json(data, { status })

/* ------------------------------ seed on demand ------------------------------ */
async function ensureSeed(db) {
  const companies = db.collection('companies')
  if ((await companies.countDocuments()) === 0) {
    await companies.insertMany(COMPANIES.map((c, i) => ({ ...c, order: i, createdAt: new Date() })))
  }
  const news = db.collection('news')
  if ((await news.countDocuments()) === 0) {
    await news.insertMany(NEWS.map((n) => ({ ...n, createdAt: new Date() })))
  }
  const positions = db.collection('positions')
  if ((await positions.countDocuments()) === 0) {
    await positions.insertMany(POSITIONS.map((p) => ({ ...p, createdAt: new Date() })))
  }
}

const clean = (docs) => docs.map(({ _id, ...rest }) => rest)

/* ------------------------------ media storage ------------------------------ */
/* Files are stored in MongoDB GridFS (no external provider / credentials needed).
   Public URL of any uploaded file: /api/media/file/<id>                        */

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif']
const DOC_TYPES = ['application/pdf']
const MAX_IMAGE = 15 * 1024 * 1024
const MAX_DOC = 10 * 1024 * 1024
const MAX_CHUNKED = 200 * 1024 * 1024 // chunked uploads: large media allowed (200MB)
const CATEGORIES = ['news', 'portfolio', 'hero', 'people', 'resumes', 'general']

function bucketFor(db) {
  return new GridFSBucket(db, { bucketName: 'media' })
}

function badRequest(message) {
  const err = new Error(message)
  err.status = 400
  return err
}

function validateFile(category, contentType, size, { chunked = false } = {}) {
  if (!CATEGORIES.includes(category)) throw badRequest('Invalid category')
  const isResume = category === 'resumes'
  const allowed = isResume ? DOC_TYPES : IMAGE_TYPES
  if (!allowed.includes(contentType)) {
    throw badRequest(`Unsupported file type: ${contentType || 'unknown'}`)
  }
  const max = isResume ? MAX_DOC : chunked ? MAX_CHUNKED : MAX_IMAGE
  if (!size || size > max) throw badRequest(`File too large (max ${Math.round(max / 1048576)}MB)`)
}

function safeName(name) {
  return String(name || 'file').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-120)
}

async function storeBuffer(db, { buffer, filename, contentType, category }) {
  const id = uuidv4()
  const bucket = bucketFor(db)
  await new Promise((resolve, reject) => {
    const stream = bucket.openUploadStream(`${id}-${safeName(filename)}`, {
      contentType,
      metadata: { mediaId: id, category },
    })
    stream.on('error', reject)
    stream.on('finish', resolve)
    stream.end(buffer)
  })
  const doc = {
    id,
    filename: safeName(filename),
    contentType,
    size: buffer.length,
    category,
    visibility: category === 'resumes' ? 'private' : 'public',
    url: `/api/media/file/${id}`,
    createdAt: new Date(),
  }
  await db.collection('media').insertOne({ ...doc })
  return doc
}

/* ---------------------------------- GET ---------------------------------- */
export async function GET(request, ctx) {
  const params = await ctx.params
  const path = (params?.path || []).join('/')
  try {
    if (path === '' || path === 'health') {
      return json({ status: 'ok', service: 'the-world-group-api', time: new Date().toISOString() })
    }

    const db = await getDb()
    await ensureSeed(db)

    if (path === 'site') {
      const [companies, news, positions] = await Promise.all([
        db.collection('companies').find({}).sort({ order: 1 }).toArray(),
        db.collection('news').find({}).sort({ date: -1 }).toArray(),
        db.collection('positions').find({}).toArray(),
      ])
      return json({
        companies: clean(companies),
        news: clean(news),
        positions: clean(positions),
        stats: STATS,
        offices: OFFICES,
      })
    }

    if (path === 'companies') {
      const docs = await db.collection('companies').find({}).sort({ order: 1 }).toArray()
      return json({ companies: clean(docs) })
    }

    if (path === 'news') {
      const docs = await db.collection('news').find({}).sort({ date: -1 }).toArray()
      return json({ news: clean(docs) })
    }

    if (path === 'positions') {
      const docs = await db.collection('positions').find({}).toArray()
      return json({ positions: clean(docs) })
    }

    if (path === 'media') {
      const category = new URL(request.url).searchParams.get('category')
      const q = category ? { category } : {}
      const docs = await db.collection('media').find(q).sort({ createdAt: -1 }).limit(200).toArray()
      return json({ media: clean(docs) })
    }

    if (path.startsWith('media/file/')) {
      const id = path.replace('media/file/', '')
      const meta = await db.collection('media').findOne({ id })
      if (!meta) return json({ error: 'File not found' }, 404)
      const bucket = bucketFor(db)
      const files = await db.collection('media.files').find({ 'metadata.mediaId': id }).toArray()
      if (!files.length) return json({ error: 'File not found in storage' }, 404)
      const stream = bucket.openDownloadStream(files[0]._id)
      const chunks = []
      for await (const chunk of stream) chunks.push(chunk)
      const body = Buffer.concat(chunks)
      return new NextResponse(body, {
        status: 200,
        headers: {
          'Content-Type': meta.contentType || 'application/octet-stream',
          'Content-Length': String(body.length),
          'Cache-Control': 'public, max-age=31536000, immutable',
          'Content-Disposition': `inline; filename="${meta.filename}"`,
        },
      })
    }

    if (path === 'contact') {
      const docs = await db.collection('enquiries').find({}).sort({ createdAt: -1 }).limit(50).toArray()
      return json({ enquiries: clean(docs) })
    }

    if (path === 'newsletter') {
      const docs = await db.collection('subscribers').find({}).sort({ createdAt: -1 }).limit(50).toArray()
      return json({ subscribers: clean(docs) })
    }

    return json({ error: `Unknown route: /api/${path}` }, 404)
  } catch (err) {
    return json({ error: err.message || 'Internal error' }, err.status || 500)
  }
}

/* ---------------------------------- POST ---------------------------------- */
export async function POST(request, ctx) {
  const params = await ctx.params
  const path = (params?.path || []).join('/')
  try {
    const isMultipart = (request.headers.get('content-type') || '').includes('multipart/form-data')
    const body = isMultipart ? {} : await request.json().catch(() => ({}))
    const db = await getDb()

    if (path === 'contact') {
      const { name, email, message, company = '', subject = 'General enquiry' } = body
      if (!name || !email || !message) {
        return json({ error: 'name, email and message are required' }, 400)
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return json({ error: 'A valid email address is required' }, 400)
      }
      const doc = {
        id: uuidv4(),
        name,
        email,
        company,
        subject,
        message,
        status: 'new',
        createdAt: new Date(),
      }
      await db.collection('enquiries').insertOne({ ...doc })
      return json({ ok: true, id: doc.id, message: 'Enquiry received' }, 201)
    }

    if (path === 'newsletter') {
      const { email } = body
      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return json({ error: 'A valid email address is required' }, 400)
      }
      const existing = await db.collection('subscribers').findOne({ email })
      if (existing) return json({ ok: true, message: 'Already subscribed', id: existing.id })
      const doc = { id: uuidv4(), email, createdAt: new Date() }
      await db.collection('subscribers').insertOne({ ...doc })
      return json({ ok: true, id: doc.id, message: 'Subscribed' }, 201)
    }

    /* ---- Single-shot upload (files up to ~8MB, safe for ingress limits) ---- */
    if (path === 'media/upload') {
      const form = await request.formData()
      const file = form.get('file')
      const category = String(form.get('category') || 'general')
      if (!file || typeof file === 'string') return json({ error: 'file is required' }, 400)
      validateFile(category, file.type, file.size)
      const buffer = Buffer.from(await file.arrayBuffer())
      const doc = await storeBuffer(db, {
        buffer,
        filename: file.name,
        contentType: file.type,
        category,
      })
      return json({ ok: true, media: doc }, 201)
    }

    /* ---- Chunked upload (large files, bypasses proxy body limits) ---- */
    if (path === 'media/chunk') {
      const form = await request.formData()
      const chunk = form.get('chunk')
      const uploadId = String(form.get('uploadId') || '')
      const index = Number(form.get('index'))
      const total = Number(form.get('total'))
      const filename = String(form.get('filename') || 'file')
      const contentType = String(form.get('contentType') || 'application/octet-stream')
      const category = String(form.get('category') || 'general')
      const size = Number(form.get('size') || 0)
      if (!chunk || typeof chunk === 'string' || !uploadId || Number.isNaN(index) || !total) {
        return json({ error: 'chunk, uploadId, index and total are required' }, 400)
      }
      validateFile(category, contentType, size, { chunked: true })

      const buf = Buffer.from(await chunk.arrayBuffer())
      await db.collection('upload_chunks').updateOne(
        { uploadId, index },
        { $set: { uploadId, index, data: buf, createdAt: new Date() } },
        { upsert: true }
      )

      const received = await db.collection('upload_chunks').countDocuments({ uploadId })
      if (received < total) {
        return json({ ok: true, received, total, done: false })
      }

      const parts = await db.collection('upload_chunks').find({ uploadId }).sort({ index: 1 }).toArray()
      const buffer = Buffer.concat(parts.map((p) => p.data.buffer ? Buffer.from(p.data.buffer) : Buffer.from(p.data)))
      const doc = await storeBuffer(db, { buffer, filename, contentType, category })
      await db.collection('upload_chunks').deleteMany({ uploadId })
      return json({ ok: true, done: true, media: doc }, 201)
    }

    /* ---- Assign an uploaded image to a company / news item ---- */
    if (path === 'media/assign') {
      const { url, target, targetId } = body
      if (!url || !target || !targetId) return json({ error: 'url, target and targetId are required' }, 400)
      const collection = target === 'news' ? 'news' : 'companies'
      const res = await db.collection(collection).updateOne({ id: targetId }, { $set: { image: url } })
      if (!res.matchedCount) return json({ error: `${target} ${targetId} not found` }, 404)
      return json({ ok: true, target, targetId, image: url })
    }

    /* ---- Job application with CV upload ---- */
    if (path === 'applications') {
      const form = await request.formData()
      const name = String(form.get('name') || '')
      const email = String(form.get('email') || '')
      const positionId = String(form.get('positionId') || '')
      const positionTitle = String(form.get('positionTitle') || '')
      const note = String(form.get('note') || '')
      const cv = form.get('cv')
      if (!name || !email) return json({ error: 'name and email are required' }, 400)
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'A valid email is required' }, 400)

      let media = null
      if (cv && typeof cv !== 'string') {
        validateFile('resumes', cv.type, cv.size)
        media = await storeBuffer(db, {
          buffer: Buffer.from(await cv.arrayBuffer()),
          filename: cv.name,
          contentType: cv.type,
          category: 'resumes',
        })
      }
      const doc = {
        id: uuidv4(),
        name,
        email,
        positionId,
        positionTitle,
        note,
        cvId: media?.id || null,
        cvName: media?.filename || null,
        status: 'received',
        createdAt: new Date(),
      }
      await db.collection('applications').insertOne({ ...doc })
      return json({ ok: true, id: doc.id, cvStored: !!media }, 201)
    }

    // Re-seed content collections from lib/site-data.js (useful after editing content/images locally)
    if (path === 'reseed') {
      await Promise.all([
        db.collection('companies').deleteMany({}),
        db.collection('news').deleteMany({}),
        db.collection('positions').deleteMany({}),
      ])
      await ensureSeed(db)
      return json({ ok: true, message: 'Content re-seeded from lib/site-data.js' })
    }

    return json({ error: `Unknown route: /api/${path}` }, 404)
  } catch (err) {
    return json({ error: err.message || 'Internal error' }, err.status || 500)
  }
}

export async function PUT() {
  return json({ error: 'Method not supported' }, 405)
}

export async function DELETE(request, ctx) {
  const params = await ctx.params
  const path = (params?.path || []).join('/')
  try {
    const db = await getDb()
    if (path.startsWith('media/')) {
      const id = path.replace('media/', '')
      const meta = await db.collection('media').findOne({ id })
      if (!meta) return json({ error: 'File not found' }, 404)
      const files = await db.collection('media.files').find({ 'metadata.mediaId': id }).toArray()
      const bucket = bucketFor(db)
      for (const f of files) await bucket.delete(f._id).catch(() => {})
      await db.collection('media').deleteOne({ id })
      return json({ ok: true, deleted: id })
    }
    return json({ error: `Unknown route: /api/${path}` }, 404)
  } catch (err) {
    return json({ error: err.message || 'Internal error' }, err.status || 500)
  }
}

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

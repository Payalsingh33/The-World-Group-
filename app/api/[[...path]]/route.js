import { NextResponse } from 'next/server'
import { MongoClient, GridFSBucket, ObjectId } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { COMPANIES, NEWS, POSITIONS, STATS, HERO_SLIDES, LEADERSHIP } from '@/lib/site-data'
import {
  CONTENT_SECTIONS,
  DEFAULT_SETTINGS,
  ENQUIRY_STATUSES,
  allDefaults,
  defaultsFor,
} from '@/lib/content-schema'
import {
  COOKIE,
  ROLES,
  login as doLogin,
  logout as doLogout,
  currentUser,
  requireUser,
  changePassword,
  hashPassword,
  ensureSuperAdmin,
  publicUser,
  logActivity,
  cookieOptions,
  httpError,
} from '@/lib/server/auth'

async function mergedContent(db) {
  const overrides = await db.collection('content').find({}).toArray()
  const map = allDefaults()
  for (const o of overrides) {
    if (map[o.key]) map[o.key] = { ...map[o.key], ...(o.data || {}) }
  }
  return map
}

async function mergedSettings(db) {
  const doc = await db.collection('settings').findOne({ key: 'site' })
  return { ...DEFAULT_SETTINGS, ...(doc?.data || {}), socials: { ...DEFAULT_SETTINGS.socials, ...(doc?.data?.socials || {}) } }
}

const tokenOf = (request) => request.cookies?.get?.(COOKIE)?.value || null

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
  // Companies: insert missing seeds and backfill any fields added after the first seed
  const companies = db.collection('companies')
  for (let i = 0; i < COMPANIES.length; i++) {
    const seed = COMPANIES[i]
    const existing = await companies.findOne({ id: seed.id })
    if (!existing) {
      await companies.insertOne({
        ...seed,
        order: i,
        published: true,
        active: true,
        website: seed.contact?.website || '',
        socials: { ...(seed.contact?.socials || { linkedin: '', twitter: '', instagram: '' }) },
        createdAt: new Date(),
      })
      continue
    }
    const patch = {}
    for (const k of ['slug', 'logo', 'about', 'facts', 'gallery', 'contact']) {
      const v = existing[k]
      const empty = v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)
      if (empty) patch[k] = seed[k]
    }
    if (Object.keys(patch).length) await companies.updateOne({ id: seed.id }, { $set: patch })
  }
  const news = db.collection('news')
  if ((await news.countDocuments()) === 0) {
    await news.insertMany(NEWS.map((n) => ({ ...n, published: true, createdAt: new Date() })))
  }
  const hero = db.collection('hero_slides')
  if ((await hero.countDocuments()) === 0) {
    await hero.insertMany(
      HERO_SLIDES.map((h, i) => ({
        id: h.id,
        kicker: h.kicker,
        company: h.company,
        line: h.line,
        image: h.image,
        order: i,
        published: true,
        createdAt: new Date(),
      }))
    )
  }
  const leadership = db.collection('leadership')
  if ((await leadership.countDocuments()) === 0) {
    await leadership.insertMany(
      LEADERSHIP.map((l, i) => ({ ...l, order: i, published: true, createdAt: new Date() }))
    )
  }
  const positions = db.collection('positions')
  if ((await positions.countDocuments()) === 0) {
    await positions.insertMany(POSITIONS.map((p) => ({ ...p, createdAt: new Date() })))
  }
}

const clean = (docs) => docs.map(({ _id, ...rest }) => rest)

const slugify = (v) =>
  String(v || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

const EMPTY_CONTACT = {
  person: '',
  personRole: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  socials: { linkedin: '', twitter: '', instagram: '' },
}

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

    /* ------------------------------ auth ------------------------------ */
    if (path === 'auth/me') {
      const user = await currentUser(db, tokenOf(request))
      return json({ user: publicUser(user) }, user ? 200 : 200)
    }

    /* ---------------------------- admin area ---------------------------- */
    if (path.startsWith('admin/') || path === 'admin') {
      const me = await requireUser(db, tokenOf(request), 'viewer')
      await ensureSeed(db)

      if (path === 'admin/stats') {
        const [
          companies,
          published,
          news,
          newsPublished,
          media,
          enquiries,
          newEnquiries,
          applications,
          subscribers,
          leadershipCount,
          heroSlides,
          links,
        ] = await Promise.all([
          db.collection('companies').countDocuments(),
          db.collection('companies').countDocuments({ published: { $ne: false } }),
          db.collection('news').countDocuments(),
          db.collection('news').countDocuments({ published: { $ne: false } }),
          db.collection('media').countDocuments(),
          db.collection('enquiries').countDocuments(),
          db.collection('enquiries').countDocuments({ status: 'new' }),
          db.collection('applications').countDocuments(),
          db.collection('subscribers').countDocuments(),
          db.collection('leadership').countDocuments(),
          db.collection('hero_slides').countDocuments(),
          db.collection('links').countDocuments(),
        ])
        const byStatus = await db
          .collection('enquiries')
          .aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }])
          .toArray()
        const activity = await db.collection('activity').find({}).sort({ createdAt: -1 }).limit(12).toArray()
        return json({
          stats: {
            companiesTotal: companies,
            companiesPublished: published,
            companiesUnpublished: companies - published,
            newsTotal: news,
            newsPublished,
            mediaTotal: media,
            enquiriesTotal: enquiries,
            enquiriesNew: newEnquiries,
            applicationsTotal: applications,
            subscribersTotal: subscribers,
            leadershipTotal: leadershipCount,
            heroSlidesTotal: heroSlides,
            linksTotal: links,
            pagesTotal: CONTENT_SECTIONS.length,
            enquiriesByStatus: byStatus.reduce((a, r) => ({ ...a, [r._id || 'new']: r.n }), {}),
          },
          activity: clean(activity),
          me: publicUser(me),
        })
      }

      if (path === 'admin/activity') {
        const docs = await db.collection('activity').find({}).sort({ createdAt: -1 }).limit(100).toArray()
        return json({ activity: clean(docs) })
      }

      if (path === 'admin/companies') {
        const docs = await db.collection('companies').find({}).sort({ order: 1 }).toArray()
        return json({ companies: clean(docs) })
      }

      if (path === 'admin/content') {
        return json({ sections: CONTENT_SECTIONS, content: await mergedContent(db) })
      }

      if (path === 'admin/hero') {
        const docs = await db.collection('hero_slides').find({}).sort({ order: 1 }).toArray()
        return json({ slides: clean(docs) })
      }

      if (path === 'admin/leadership') {
        const docs = await db.collection('leadership').find({}).sort({ order: 1 }).toArray()
        return json({ leadership: clean(docs) })
      }

      if (path === 'admin/news') {
        const docs = await db.collection('news').find({}).sort({ date: -1 }).toArray()
        return json({ news: clean(docs) })
      }

      if (path === 'admin/enquiries') {
        const status = new URL(request.url).searchParams.get('status')
        const q = status && status !== 'all' ? { status } : {}
        const docs = await db.collection('enquiries').find(q).sort({ createdAt: -1 }).limit(300).toArray()
        const counts = await db
          .collection('enquiries')
          .aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }])
          .toArray()
        return json({
          enquiries: clean(docs),
          counts: counts.reduce((a, r) => ({ ...a, [r._id || 'new']: r.n }), {}),
        })
      }

      if (path === 'admin/applications') {
        const docs = await db.collection('applications').find({}).sort({ createdAt: -1 }).limit(300).toArray()
        return json({ applications: clean(docs) })
      }

      if (path === 'admin/subscribers') {
        const docs = await db.collection('subscribers').find({}).sort({ createdAt: -1 }).limit(500).toArray()
        return json({ subscribers: clean(docs) })
      }

      if (path === 'admin/links') {
        const docs = await db.collection('links').find({}).sort({ order: 1 }).toArray()
        return json({ links: clean(docs) })
      }

      if (path === 'admin/settings') {
        return json({ settings: await mergedSettings(db) })
      }

      if (path === 'admin/users') {
        await requireUser(db, tokenOf(request), 'super_admin')
        const docs = await db.collection('users').find({}).sort({ createdAt: 1 }).toArray()
        return json({ users: docs.map(publicUser) })
      }

      return json({ error: `Unknown admin route: /api/${path}` }, 404)
    }

    await ensureSeed(db)

    if (path === 'content') {
      return json({ content: await mergedContent(db) })
    }

    if (path === 'settings') {
      return json({ settings: await mergedSettings(db) })
    }

    if (path === 'hero') {
      const docs = await db.collection('hero_slides').find({ published: { $ne: false } }).sort({ order: 1 }).toArray()
      return json({ slides: clean(docs) })
    }

    if (path === 'leadership') {
      const docs = await db.collection('leadership').find({ published: { $ne: false } }).sort({ order: 1 }).toArray()
      return json({ leadership: clean(docs) })
    }

    if (path === 'links') {
      const docs = await db.collection('links').find({ published: { $ne: false } }).sort({ order: 1 }).toArray()
      return json({ links: clean(docs) })
    }

    if (path === 'site') {
      const [companies, news, positions] = await Promise.all([
        db.collection('companies').find({ published: { $ne: false } }).sort({ order: 1 }).toArray(),
        db.collection('news').find({ published: { $ne: false } }).sort({ date: -1 }).toArray(),
        db.collection('positions').find({}).toArray(),
      ])
      const [content, settings, leadership, links, heroSlides] = await Promise.all([
        mergedContent(db),
        mergedSettings(db),
        db.collection('leadership').find({ published: { $ne: false } }).sort({ order: 1 }).toArray(),
        db.collection('links').find({ published: { $ne: false } }).sort({ order: 1 }).toArray(),
        db.collection('hero_slides').find({ published: { $ne: false } }).sort({ order: 1 }).toArray(),
      ])
      return json({
        companies: clean(companies),
        news: clean(news),
        positions: clean(positions),
        stats: STATS,
        content,
        settings,
        leadership: clean(leadership),
        links: clean(links),
        heroSlides: clean(heroSlides),
      })
    }

    if (path === 'companies') {
      const docs = await db.collection('companies').find({ published: { $ne: false } }).sort({ order: 1 }).toArray()
      return json({ companies: clean(docs) })
    }

    if (path.startsWith('companies/')) {
      const slug = path.replace('companies/', '')
      const docs = await db.collection('companies').find({ published: { $ne: false } }).sort({ order: 1 }).toArray()
      const list = clean(docs)
      const idx = list.findIndex((c) => c.slug === slug || c.id === slug)
      if (idx === -1) return json({ error: 'Company not found' }, 404)
      const n = list.length
      return json({
        company: list[idx],
        prev: n > 1 ? list[(idx - 1 + n) % n] : null,
        next: n > 1 ? list[(idx + 1) % n] : null,
        index: idx,
        total: n,
        all: list.map((c) => ({ id: c.id, slug: c.slug, name: c.name, sector: c.sector, logo: c.logo })),
      })
    }

    if (path === 'news') {
      const docs = await db.collection('news').find({ published: { $ne: false } }).sort({ date: -1 }).toArray()
      return json({ news: clean(docs) })
    }

    if (path === 'positions') {
      const docs = await db.collection('positions').find({}).toArray()
      return json({ positions: clean(docs) })
    }

    if (path === 'media') {
      const sp = new URL(request.url).searchParams
      const category = sp.get('category')
      const folder = sp.get('folder')
      const search = sp.get('q')
      const query = {}
      if (category && category !== 'all') query.category = category
      if (folder && folder !== 'all') query.folder = folder
      if (search) query.filename = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
      const docs = await db.collection('media').find(query).sort({ createdAt: -1 }).limit(300).toArray()
      return json({ media: clean(docs) })
    }

    if (path === 'media/folders') {
      const folders = await db.collection('media').distinct('folder')
      return json({ folders: folders.filter(Boolean).sort() })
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

    /* ------------------------------ auth ------------------------------ */
    if (path === 'auth/login') {
      const result = await doLogin(db, {
        email: body.email,
        password: body.password,
        ip: request.headers.get('x-forwarded-for') || '',
        userAgent: request.headers.get('user-agent') || '',
      })
      const res = NextResponse.json({ ok: true, user: result.user })
      res.cookies.set(COOKIE, result.token, cookieOptions(result.expiresAt))
      return res
    }

    if (path === 'auth/logout') {
      const me = await currentUser(db, tokenOf(request))
      if (me) await logActivity(db, me, 'Signed out', 'auth', me.id)
      await doLogout(db, tokenOf(request))
      const res = NextResponse.json({ ok: true })
      res.cookies.set(COOKIE, '', { ...cookieOptions(new Date(0)), maxAge: 0 })
      return res
    }

    if (path === 'auth/password') {
      const me = await requireUser(db, tokenOf(request), 'viewer')
      await changePassword(db, me, { currentPassword: body.currentPassword, newPassword: body.newPassword })
      return json({ ok: true, message: 'Password updated' })
    }

    /* ---------------------------- admin: create ---------------------------- */
    if (path === 'admin/companies') {
      const me = await requireUser(db, tokenOf(request), 'editor')
      if (!body.name) throw httpError(400, 'Company name is required')
      const count = await db.collection('companies').countDocuments()
      let slug = slugify(body.slug || body.name)
      if (!slug) slug = `company-${count + 1}`
      if (await db.collection('companies').findOne({ slug })) slug = `${slug}-${count + 1}`
      const doc = {
        id: uuidv4(),
        slug,
        name: body.name,
        sector: body.sector || 'General',
        icon: body.icon || 'Building2',
        tagline: body.tagline || '',
        description: body.description || '',
        about: body.about || '',
        metric: body.metric || '',
        founded: Number(body.founded) || new Date().getFullYear(),
        image: body.image || '/images/company-infrastructure.webp',
        logo: body.logo || '',
        facts: Array.isArray(body.facts) ? body.facts : [],
        gallery: Array.isArray(body.gallery) ? body.gallery.filter(Boolean) : [],
        contact: { ...EMPTY_CONTACT, ...(body.contact || {}), socials: { ...EMPTY_CONTACT.socials, ...(body.contact?.socials || {}) } },
        website: body.website || '',
        socials: body.socials || { linkedin: '', twitter: '', instagram: '' },
        published: body.published !== false,
        order: count,
        createdAt: new Date(),
      }
      await db.collection('companies').insertOne({ ...doc })
      await logActivity(db, me, 'Created company', 'company', doc.id, doc.name)
      return json({ ok: true, company: doc }, 201)
    }

    if (path === 'admin/hero') {
      const me = await requireUser(db, tokenOf(request), 'editor')
      if (!body.image) throw httpError(400, 'A background image is required')
      const count = await db.collection('hero_slides').countDocuments()
      const doc = {
        id: uuidv4(),
        kicker: body.kicker || '',
        company: body.company || '',
        line: body.line || '',
        image: body.image,
        order: Number.isFinite(body.order) ? body.order : count,
        published: body.published !== false,
        createdAt: new Date(),
      }
      await db.collection('hero_slides').insertOne({ ...doc })
      await logActivity(db, me, 'Added hero slide', 'hero', doc.id, doc.company || doc.kicker)
      return json({ ok: true, slide: doc }, 201)
    }

    if (path === 'admin/leadership') {
      const me = await requireUser(db, tokenOf(request), 'editor')
      if (!body.name) throw httpError(400, 'Name is required')
      const count = await db.collection('leadership').countDocuments()
      const doc = {
        id: uuidv4(),
        name: body.name,
        role: body.role || '',
        category: body.category || 'Senior Management',
        bio: body.bio || '',
        image: body.image || '/images/chairman.webp',
        linkedin: body.linkedin || '',
        published: body.published !== false,
        order: Number.isFinite(body.order) ? body.order : count,
        createdAt: new Date(),
      }
      await db.collection('leadership').insertOne({ ...doc })
      await logActivity(db, me, 'Added leader', 'leadership', doc.id, `${doc.name} — ${doc.category}`)
      return json({ ok: true, leader: doc }, 201)
    }

    if (path === 'admin/news') {
      const me = await requireUser(db, tokenOf(request), 'editor')
      if (!body.title) throw httpError(400, 'Title is required')
      const doc = {
        id: uuidv4(),
        title: body.title,
        category: body.category || 'Press Release',
        excerpt: body.excerpt || '',
        date: body.date || new Date().toISOString().slice(0, 10),
        readTime: body.readTime || '3 min read',
        image: body.image || '/images/news-1-green-hydrogen.webp',
        featured: !!body.featured,
        published: body.published !== false,
        createdAt: new Date(),
      }
      if (doc.featured) await db.collection('news').updateMany({}, { $set: { featured: false } })
      await db.collection('news').insertOne({ ...doc })
      await logActivity(db, me, 'Created news article', 'news', doc.id, doc.title)
      return json({ ok: true, article: doc }, 201)
    }

    if (path === 'admin/links') {
      const me = await requireUser(db, tokenOf(request), 'editor')
      if (!body.label || !body.url) throw httpError(400, 'Label and URL are required')
      const count = await db.collection('links').countDocuments()
      const doc = {
        id: uuidv4(),
        label: body.label,
        url: body.url,
        group: body.group || 'Quick links',
        companyId: body.companyId || '',
        published: body.published !== false,
        order: Number.isFinite(body.order) ? body.order : count,
        createdAt: new Date(),
      }
      await db.collection('links').insertOne({ ...doc })
      await logActivity(db, me, 'Added link', 'link', doc.id, `${doc.label} → ${doc.url}`)
      return json({ ok: true, link: doc }, 201)
    }

    if (path === 'admin/users') {
      const me = await requireUser(db, tokenOf(request), 'super_admin')
      const email = String(body.email || '').toLowerCase().trim()
      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw httpError(400, 'A valid email is required')
      if (!body.password || String(body.password).length < 8) throw httpError(400, 'Password must be at least 8 characters')
      if (!ROLES.includes(body.role)) throw httpError(400, 'Invalid role')
      if (await db.collection('users').findOne({ email })) throw httpError(400, 'That email already exists')
      const doc = {
        id: uuidv4(),
        name: body.name || email.split('@')[0],
        email,
        passwordHash: hashPassword(body.password),
        role: body.role,
        active: true,
        mustChangePassword: false,
        failedAttempts: 0,
        lockedUntil: null,
        createdAt: new Date(),
      }
      await db.collection('users').insertOne({ ...doc })
      await logActivity(db, me, 'Created user', 'user', doc.id, `${doc.email} (${doc.role})`)
      return json({ ok: true, user: publicUser(doc) }, 201)
    }

    /* ---------------------------- media: replace file ---------------------------- */
    if (path.startsWith('media/') && path.endsWith('/replace')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('media/', '').replace('/replace', '')
      const meta = await db.collection('media').findOne({ id })
      if (!meta) throw httpError(404, 'File not found')
      const form = await request.formData()
      const file = form.get('file')
      if (!file || typeof file === 'string') throw httpError(400, 'file is required')
      validateFile(meta.category, file.type, file.size)
      const bucket = bucketFor(db)
      const old = await db.collection('media.files').find({ 'metadata.mediaId': id }).toArray()
      for (const f of old) await bucket.delete(f._id).catch(() => {})
      const buffer = Buffer.from(await file.arrayBuffer())
      await new Promise((resolve, reject) => {
        const stream = bucket.openUploadStream(`${id}-${safeName(file.name)}`, {
          contentType: file.type,
          metadata: { mediaId: id, category: meta.category },
        })
        stream.on('error', reject)
        stream.on('finish', resolve)
        stream.end(buffer)
      })
      await db.collection('media').updateOne(
        { id },
        { $set: { filename: safeName(file.name), contentType: file.type, size: buffer.length, updatedAt: new Date() } }
      )
      await logActivity(db, me, 'Replaced file', 'media', id, file.name)
      const updated = await db.collection('media').findOne({ id })
      return json({ ok: true, media: clean([updated])[0] })
    }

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

export async function PUT(request, ctx) {
  const params = await ctx.params
  const path = (params?.path || []).join('/')
  try {
    const body = await request.json().catch(() => ({}))
    const db = await getDb()

    if (path.startsWith('admin/content/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const key = path.replace('admin/content/', '')
      const section = CONTENT_SECTIONS.find((sec) => sec.key === key)
      if (!section) throw httpError(404, `Unknown content section: ${key}`)
      const allowed = section.fields.map((f) => f.name)
      const data = {}
      for (const k of allowed) if (k in (body.data || body)) data[k] = (body.data || body)[k]
      await db
        .collection('content')
        .updateOne({ key }, { $set: { key, data, updatedAt: new Date(), updatedBy: me.name } }, { upsert: true })
      await logActivity(db, me, 'Updated page content', 'content', key, section.label)
      return json({ ok: true, key, data: { ...defaultsFor(key), ...data } })
    }

    if (path === 'admin/settings') {
      const me = await requireUser(db, tokenOf(request), 'super_admin')
      const current = await mergedSettings(db)
      const data = { ...current, ...(body.settings || body) }
      await db
        .collection('settings')
        .updateOne({ key: 'site' }, { $set: { key: 'site', data, updatedAt: new Date() } }, { upsert: true })
      await logActivity(db, me, 'Updated website settings', 'settings', 'site')
      return json({ ok: true, settings: data })
    }

    if (path.startsWith('admin/hero/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('admin/hero/', '')
      const $set = { updatedAt: new Date() }
      for (const k of ['kicker', 'company', 'line', 'image', 'order', 'published']) if (k in body) $set[k] = body[k]
      const res = await db.collection('hero_slides').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'Slide not found')
      const doc = await db.collection('hero_slides').findOne({ id })
      await logActivity(db, me, 'Updated hero slide', 'hero', id, doc?.company || '')
      return json({ ok: true, slide: clean([doc])[0] })
    }

    if (path.startsWith('admin/leadership/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('admin/leadership/', '')
      const $set = { updatedAt: new Date() }
      for (const k of ['name', 'role', 'category', 'bio', 'image', 'linkedin', 'published', 'order']) {
        if (k in body) $set[k] = body[k]
      }
      const res = await db.collection('leadership').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'Leader not found')
      const doc = await db.collection('leadership').findOne({ id })
      await logActivity(db, me, 'Updated leader', 'leadership', id, doc?.name || '')
      return json({ ok: true, leader: clean([doc])[0] })
    }

    if (path.startsWith('admin/news/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('admin/news/', '')
      const $set = { updatedAt: new Date() }
      for (const k of ['title', 'category', 'excerpt', 'date', 'readTime', 'image', 'featured', 'published']) {
        if (k in body) $set[k] = body[k]
      }
      if (body.featured) await db.collection('news').updateMany({ id: { $ne: id } }, { $set: { featured: false } })
      const res = await db.collection('news').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'Article not found')
      const doc = await db.collection('news').findOne({ id })
      await logActivity(db, me, 'Updated news article', 'news', id, doc?.title || '')
      return json({ ok: true, article: clean([doc])[0] })
    }

    if (path.startsWith('admin/enquiries/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('admin/enquiries/', '')
      const $set = { updatedAt: new Date() }
      if (body.status) {
        if (!ENQUIRY_STATUSES.includes(body.status)) throw httpError(400, 'Invalid status')
        $set.status = body.status
      }
      if ('note' in body) $set.note = body.note
      const res = await db.collection('enquiries').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'Enquiry not found')
      const doc = await db.collection('enquiries').findOne({ id })
      await logActivity(db, me, `Enquiry marked ${$set.status || 'updated'}`, 'enquiry', id, doc?.email || '')
      return json({ ok: true, enquiry: clean([doc])[0] })
    }

    if (path.startsWith('admin/applications/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('admin/applications/', '')
      const $set = { updatedAt: new Date() }
      if (body.status) $set.status = body.status
      const res = await db.collection('applications').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'Application not found')
      await logActivity(db, me, 'Updated application', 'application', id, body.status || '')
      return json({ ok: true })
    }

    if (path.startsWith('admin/links/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('admin/links/', '')
      const $set = { updatedAt: new Date() }
      for (const k of ['label', 'url', 'group', 'companyId', 'published', 'order']) if (k in body) $set[k] = body[k]
      const res = await db.collection('links').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'Link not found')
      const doc = await db.collection('links').findOne({ id })
      await logActivity(db, me, 'Updated link', 'link', id, doc?.label || '')
      return json({ ok: true, link: clean([doc])[0] })
    }

    if (path.startsWith('admin/companies/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('admin/companies/', '')
      const allowed = [
        'name',
        'sector',
        'icon',
        'tagline',
        'description',
        'about',
        'metric',
        'founded',
        'image',
        'logo',
        'facts',
        'gallery',
        'contact',
        'website',
        'socials',
        'published',
        'order',
      ]
      const $set = { updatedAt: new Date() }
      for (const k of allowed) if (k in body) $set[k] = k === 'founded' ? Number(body[k]) : body[k]
      if ('slug' in body) {
        const nextSlug = slugify(body.slug)
        if (!nextSlug) throw httpError(400, 'Invalid page address (slug)')
        const clash = await db.collection('companies').findOne({ slug: nextSlug, id: { $ne: id } })
        if (clash) throw httpError(400, 'That page address is already used by another company')
        $set.slug = nextSlug
      }
      if (Array.isArray($set.gallery)) $set.gallery = $set.gallery.filter(Boolean)
      if ($set.contact) {
        $set.contact = {
          ...EMPTY_CONTACT,
          ...$set.contact,
          socials: { ...EMPTY_CONTACT.socials, ...($set.contact.socials || {}) },
        }
      }
      const res = await db.collection('companies').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'Company not found')
      const doc = await db.collection('companies').findOne({ id })
      await logActivity(
        db,
        me,
        'published' in body ? (body.published ? 'Published company' : 'Unpublished company') : 'Updated company',
        'company',
        id,
        doc?.name || ''
      )
      return json({ ok: true, company: clean([doc])[0] })
    }

    if (path.startsWith('admin/users/')) {
      const me = await requireUser(db, tokenOf(request), 'super_admin')
      const id = path.replace('admin/users/', '')
      const $set = { updatedAt: new Date() }
      if (body.name) $set.name = body.name
      if (body.role) {
        if (!ROLES.includes(body.role)) throw httpError(400, 'Invalid role')
        $set.role = body.role
      }
      if ('active' in body) $set.active = !!body.active
      if (body.password) {
        if (String(body.password).length < 8) throw httpError(400, 'Password must be at least 8 characters')
        $set.passwordHash = hashPassword(body.password)
      }
      if ('unlock' in body) {
        $set.lockedUntil = null
        $set.failedAttempts = 0
      }
      const res = await db.collection('users').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'User not found')
      const doc = await db.collection('users').findOne({ id })
      await logActivity(db, me, 'Updated user', 'user', id, doc?.email || '')
      return json({ ok: true, user: publicUser(doc) })
    }

    if (path.startsWith('media/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('media/', '')
      const $set = { updatedAt: new Date() }
      if (body.filename) $set.filename = String(body.filename).replace(/[^a-zA-Z0-9._-]/g, '-')
      if ('folder' in body) $set.folder = body.folder || ''
      if ('category' in body) $set.category = body.category
      if ('alt' in body) $set.alt = body.alt
      const res = await db.collection('media').updateOne({ id }, { $set })
      if (!res.matchedCount) throw httpError(404, 'File not found')
      const doc = await db.collection('media').findOne({ id })
      await logActivity(db, me, 'Updated file', 'media', id, doc?.filename || '')
      return json({ ok: true, media: clean([doc])[0] })
    }

    return json({ error: `Unknown route: /api/${path}` }, 404)
  } catch (err) {
    return json({ error: err.message || 'Internal error' }, err.status || 500)
  }
}

export async function DELETE(request, ctx) {
  const params = await ctx.params
  const path = (params?.path || []).join('/')
  try {
    const db = await getDb()

    if (path.startsWith('admin/content/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const key = path.replace('admin/content/', '')
      await db.collection('content').deleteOne({ key })
      await logActivity(db, me, 'Reset content to default', 'content', key)
      return json({ ok: true, key, data: defaultsFor(key) })
    }

    const simple = [
      ['admin/hero/', 'hero_slides', 'company', 'Deleted hero slide'],
      ['admin/leadership/', 'leadership', 'name', 'Removed leader'],
      ['admin/news/', 'news', 'title', 'Deleted news article'],
      ['admin/links/', 'links', 'label', 'Deleted link'],
      ['admin/enquiries/', 'enquiries', 'email', 'Deleted enquiry'],
      ['admin/companies/', 'companies', 'name', 'Deleted company'],
    ]
    for (const [prefix, collection, labelField, action] of simple) {
      if (path.startsWith(prefix)) {
        const me = await requireUser(db, tokenOf(request), 'editor')
        const id = path.replace(prefix, '')
        const doc = await db.collection(collection).findOne({ id })
        if (!doc) throw httpError(404, 'Record not found')
        await db.collection(collection).deleteOne({ id })
        await logActivity(db, me, action, collection, id, doc[labelField] || '')
        return json({ ok: true, deleted: id })
      }
    }

    if (path.startsWith('admin/users/')) {
      const me = await requireUser(db, tokenOf(request), 'super_admin')
      const id = path.replace('admin/users/', '')
      if (id === me.id) throw httpError(400, 'You cannot delete your own account')
      const doc = await db.collection('users').findOne({ id })
      if (!doc) throw httpError(404, 'User not found')
      await db.collection('users').deleteOne({ id })
      await db.collection('sessions').deleteMany({ userId: id })
      await logActivity(db, me, 'Deleted user', 'user', id, doc.email)
      return json({ ok: true, deleted: id })
    }

    if (path.startsWith('media/')) {
      const me = await requireUser(db, tokenOf(request), 'editor')
      const id = path.replace('media/', '')
      const meta = await db.collection('media').findOne({ id })
      if (!meta) throw httpError(404, 'File not found')
      const files = await db.collection('media.files').find({ 'metadata.mediaId': id }).toArray()
      const bucket = bucketFor(db)
      for (const f of files) await bucket.delete(f._id).catch(() => {})
      await db.collection('media').deleteOne({ id })
      await logActivity(db, me, 'Deleted file', 'media', id, meta.filename || '')
      return json({ ok: true, deleted: id })
    }

    return json({ error: `Unknown route: /api/${path}` }, 404)
  } catch (err) {
    return json({ error: err.message || 'Internal error' }, err.status || 500)
  }
}
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

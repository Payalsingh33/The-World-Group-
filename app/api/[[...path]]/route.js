import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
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
    return json({ error: err.message || 'Internal error' }, 500)
  }
}

/* ---------------------------------- POST ---------------------------------- */
export async function POST(request, ctx) {
  const params = await ctx.params
  const path = (params?.path || []).join('/')
  try {
    const body = await request.json().catch(() => ({}))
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
    return json({ error: err.message || 'Internal error' }, 500)
  }
}

export async function PUT() {
  return json({ error: 'Method not supported' }, 405)
}

export async function DELETE() {
  return json({ error: 'Method not supported' }, 405)
}

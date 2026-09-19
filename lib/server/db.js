import { MongoClient } from 'mongodb'

// Cached connection shared across hot reloads / server components
let cached = global._mongo
if (!cached) cached = global._mongo = { client: null, promise: null }

export async function getDb() {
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

export const stripIds = (docs) => docs.map(({ _id, ...rest }) => rest)

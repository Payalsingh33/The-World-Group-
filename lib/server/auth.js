// Server-only auth helpers: password hashing, DB-backed sessions, roles, lockout, activity log.
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'

export const COOKIE = 'wg_session'
export const ROLES = ['super_admin', 'editor', 'viewer']
const RANK = { viewer: 1, editor: 2, super_admin: 3 }
const MAX_ATTEMPTS = 5
const LOCK_MINUTES = 15
const TTL_DAYS = Number(process.env.SESSION_TTL_DAYS || 7)

export function httpError(status, message) {
  const e = new Error(message)
  e.status = status
  return e
}

const sha = (v) => crypto.createHash('sha256').update(String(v)).digest('hex')

/* ----------------------------- users ----------------------------- */
export async function ensureSuperAdmin(db) {
  const users = db.collection('users')
  await users.createIndex({ email: 1 }, { unique: true }).catch(() => {})
  const email = (process.env.ADMIN_EMAIL || 'admin@theworld.co.in').toLowerCase()
  const existing = await users.findOne({ email })
  if (existing) return existing
  const doc = {
    id: uuidv4(),
    name: 'Super Admin',
    email,
    passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'TheWorld@2025', 10),
    role: 'super_admin',
    active: true,
    mustChangePassword: true,
    failedAttempts: 0,
    lockedUntil: null,
    lastLoginAt: null,
    createdAt: new Date(),
  }
  await users.insertOne({ ...doc })
  return doc
}

export const publicUser = (u) =>
  u
    ? {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        active: u.active !== false,
        mustChangePassword: !!u.mustChangePassword,
        lastLoginAt: u.lastLoginAt || null,
        createdAt: u.createdAt || null,
      }
    : null

/* ----------------------------- login ----------------------------- */
export async function login(db, { email, password, ip, userAgent }) {
  if (!email || !password) throw httpError(400, 'Email and password are required')
  await ensureSuperAdmin(db)
  const users = db.collection('users')
  const user = await users.findOne({ email: String(email).toLowerCase().trim() })
  if (!user) throw httpError(401, 'Invalid email or password')
  if (user.active === false) throw httpError(403, 'This account has been deactivated')

  if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
    const mins = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000)
    throw httpError(423, `Account locked after ${MAX_ATTEMPTS} failed attempts. Try again in ${mins} minute(s).`)
  }

  if (!bcrypt.compareSync(password, user.passwordHash || '')) {
    const attempts = (user.failedAttempts || 0) + 1
    const lock = attempts >= MAX_ATTEMPTS
    await users.updateOne(
      { id: user.id },
      {
        $set: {
          failedAttempts: lock ? 0 : attempts,
          lockedUntil: lock ? new Date(Date.now() + LOCK_MINUTES * 60000) : user.lockedUntil || null,
        },
      }
    )
    throw httpError(
      401,
      lock
        ? `Too many failed attempts — account locked for ${LOCK_MINUTES} minutes.`
        : `Invalid email or password (${MAX_ATTEMPTS - attempts} attempt(s) left)`
    )
  }

  const raw = crypto.randomBytes(48).toString('hex')
  const expiresAt = new Date(Date.now() + TTL_DAYS * 86400000)
  await db.collection('sessions').insertOne({
    token: sha(raw),
    userId: user.id,
    ip: ip || null,
    userAgent: userAgent || null,
    createdAt: new Date(),
    expiresAt,
  })
  await users.updateOne({ id: user.id }, { $set: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() } })
  await logActivity(db, user, 'Signed in', 'auth', user.id)
  return { token: raw, expiresAt, user: publicUser(user) }
}

export async function logout(db, rawToken) {
  if (!rawToken) return
  await db.collection('sessions').deleteOne({ token: sha(rawToken) })
}

/* --------------------------- guards --------------------------- */
export async function currentUser(db, rawToken) {
  if (!rawToken) return null
  const session = await db.collection('sessions').findOne({ token: sha(rawToken) })
  if (!session) return null
  if (new Date(session.expiresAt) < new Date()) {
    await db.collection('sessions').deleteOne({ token: session.token })
    return null
  }
  const user = await db.collection('users').findOne({ id: session.userId })
  if (!user || user.active === false) return null
  return user
}

export async function requireUser(db, rawToken, minRole = 'viewer') {
  const user = await currentUser(db, rawToken)
  if (!user) throw httpError(401, 'Authentication required')
  if ((RANK[user.role] || 0) < (RANK[minRole] || 0)) throw httpError(403, 'You do not have permission for this action')
  return user
}

export async function changePassword(db, user, { currentPassword, newPassword }) {
  if (!newPassword || String(newPassword).length < 8) throw httpError(400, 'New password must be at least 8 characters')
  if (!bcrypt.compareSync(currentPassword || '', user.passwordHash || '')) {
    throw httpError(400, 'Current password is incorrect')
  }
  await db
    .collection('users')
    .updateOne(
      { id: user.id },
      { $set: { passwordHash: bcrypt.hashSync(newPassword, 10), mustChangePassword: false, updatedAt: new Date() } }
    )
  await logActivity(db, user, 'Changed password', 'auth', user.id)
}

export function hashPassword(pw) {
  return bcrypt.hashSync(pw, 10)
}

/* --------------------------- activity log --------------------------- */
export async function logActivity(db, user, action, entity, entityId, detail = '') {
  await db.collection('activity').insertOne({
    id: uuidv4(),
    userId: user?.id || null,
    userName: user?.name || 'System',
    action,
    entity,
    entityId: entityId || null,
    detail,
    createdAt: new Date(),
  })
}

export const cookieOptions = (expires) => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: String(process.env.NEXT_PUBLIC_BASE_URL || '').startsWith('https'),
  path: '/',
  expires,
})

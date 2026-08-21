'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Loader2,
  Save,
  Check,
  Plus,
  Trash2,
  ShieldCheck,
  Lock,
  Unlock,
  Globe,
  Users2,
  KeyRound,
  AlertTriangle,
} from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import ImagePicker from '@/components/admin/image-picker'
import { card, field, Label, Btn, Toggle, PageHead, when } from '@/components/admin/ui'
import { cn } from '@/lib/utils'

const ROLES = [
  { value: 'super_admin', label: 'Super Admin — full control' },
  { value: 'editor', label: 'Editor — content, companies, news' },
  { value: 'viewer', label: 'Viewer — read only' },
]

const Settings = () => {
  const [tab, setTab] = useState('site')
  const [settings, setSettings] = useState(null)
  const [users, setUsers] = useState([])
  const [me, setMe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState('')
  const [newUser, setNewUser] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [pwMsg, setPwMsg] = useState('')

  const load = useCallback(async () => {
    const [s, u, m] = await Promise.all([
      fetch('/api/admin/settings').then((r) => r.json()),
      fetch('/api/admin/users').then((r) => r.json()).catch(() => ({ users: [] })),
      fetch('/api/auth/me').then((r) => r.json()),
    ])
    setSettings(s?.settings || null)
    setUsers(u?.users || [])
    setMe(m?.user || null)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const saveSettings = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings }),
    })
    const d = await res.json()
    if (res.ok) {
      setSaved('Settings saved — live on the website')
      setTimeout(() => setSaved(''), 2600)
    } else setError(d?.error || 'Save failed')
    setSaving(false)
  }

  const createUser = async (e) => {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    })
    const d = await res.json()
    if (!res.ok) return setError(d?.error || 'Could not create user')
    setNewUser(null)
    load()
  }

  const patchUser = async (id, body) => {
    await fetch(`/api/admin/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    load()
  }

  const removeUser = async (u) => {
    const res = await fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' })
    const d = await res.json()
    if (!res.ok) setError(d?.error || 'Could not delete user')
    setConfirm(null)
    load()
  }

  const changePassword = async (e) => {
    e.preventDefault()
    setPwMsg('')
    if (pw.newPassword !== pw.confirm) return setPwMsg('New passwords do not match')
    const res = await fetch('/api/auth/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: pw.currentPassword, newPassword: pw.newPassword }),
    })
    const d = await res.json()
    setPwMsg(res.ok ? 'Password updated successfully' : d?.error || 'Could not change password')
    if (res.ok) setPw({ currentPassword: '', newPassword: '', confirm: '' })
  }

  const set = (k) => (e) => setSettings((s) => ({ ...s, [k]: e.target.value }))
  const setSocial = (k) => (e) => setSettings((s) => ({ ...s, socials: { ...(s.socials || {}), [k]: e.target.value } }))

  if (loading || !settings)
    return (
      <div className={cn(card, 'grid place-items-center p-20 text-navy/40 dark:text-white/40')}>
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )

  return (
    <>
      <PageHead title="Settings &amp; Users" subtitle="Website configuration, admin accounts and your password" />

      <div className="flex flex-wrap gap-2">
        {[
          ['site', 'Website settings', Globe],
          ['users', 'Admin users', Users2],
          ['password', 'My password', KeyRound],
        ].map(([k, label, Icon]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all',
              tab === k
                ? 'border-gold bg-gold text-navy'
                : 'border-navy/12 text-navy/55 hover:border-navy/30 dark:border-white/12 dark:text-white/55'
            )}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {error ? <div className="mt-5 text-[13px] text-red-500">{error}</div> : null}

      {/* ---------- Website settings ---------- */}
      {tab === 'site' ? (
        <form onSubmit={saveSettings} className={cn(card, 'mt-6 p-7')}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy/8 pb-5 dark:border-white/10">
            <h2 className="font-display text-xl text-navy dark:text-white">Website settings</h2>
            <div className="flex items-center gap-3">
              {saved ? (
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-600">
                  <Check className="h-4 w-4" /> {saved}
                </span>
              ) : null}
              <Btn type="submit" size="sm" loading={saving}>
                <Save className="h-3.5 w-3.5" /> Save
              </Btn>
            </div>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div>
              <Label>Website name</Label>
              <input value={settings.siteName || ''} onChange={set('siteName')} className={field} />
            </div>
            <div>
              <Label>Tagline</Label>
              <input value={settings.tagline || ''} onChange={set('tagline')} className={field} />
            </div>
            <div>
              <Label>Logo</Label>
              <ImagePicker value={settings.logo} onChange={(v) => setSettings((s) => ({ ...s, logo: v }))} />
            </div>
            <div>
              <Label>Favicon</Label>
              <ImagePicker value={settings.favicon} onChange={(v) => setSettings((s) => ({ ...s, favicon: v }))} />
            </div>
            <div>
              <Label>Contact email</Label>
              <input value={settings.email || ''} onChange={set('email')} className={field} />
            </div>
            <div>
              <Label>Press email</Label>
              <input value={settings.pressEmail || ''} onChange={set('pressEmail')} className={field} />
            </div>
            <div>
              <Label>Phone</Label>
              <input value={settings.phone || ''} onChange={set('phone')} className={field} />
            </div>
            <div>
              <Label>Google Maps location (search query)</Label>
              <input value={settings.mapsQuery || ''} onChange={set('mapsQuery')} className={field} />
            </div>
            <div className="lg:col-span-2">
              <Label>Address</Label>
              <input value={settings.address || ''} onChange={set('address')} className={field} />
            </div>

            {['linkedin', 'twitter', 'youtube', 'instagram', 'facebook'].map((k) => (
              <div key={k}>
                <Label>{k}</Label>
                <input value={settings.socials?.[k] || ''} onChange={setSocial(k)} className={field} placeholder="https://" />
              </div>
            ))}

            <div className="lg:col-span-2">
              <Label>Footer text</Label>
              <textarea rows={2} value={settings.footerText || ''} onChange={set('footerText')} className={cn(field, 'resize-none')} />
            </div>
            <div className="lg:col-span-2">
              <Label>Copyright line</Label>
              <input value={settings.copyright || ''} onChange={set('copyright')} className={field} />
            </div>

            <div className="lg:col-span-2 rounded-2xl border border-amber-400/40 bg-amber-50/60 p-5 dark:bg-amber-500/10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="h-4 w-4" /> Maintenance mode
                  </div>
                  <p className="mt-2 max-w-xl text-[12.5px] text-navy/60 dark:text-white/60">
                    When enabled, visitors see a maintenance notice instead of the website. The admin area stays
                    accessible.
                  </p>
                </div>
                <Toggle
                  on={!!settings.maintenanceMode}
                  onClick={() => setSettings((s) => ({ ...s, maintenanceMode: !s.maintenanceMode }))}
                  labels={['Enabled', 'Disabled']}
                />
              </div>
              <div className="mt-4">
                <Label>Maintenance message</Label>
                <input value={settings.maintenanceMessage || ''} onChange={set('maintenanceMessage')} className={field} />
              </div>
            </div>
          </div>
        </form>
      ) : null}

      {/* ---------- Users ---------- */}
      {tab === 'users' ? (
        <>
          <div className="mt-6 flex justify-end">
            <Btn onClick={() => setNewUser({ name: '', email: '', password: '', role: 'editor' })}>
              <Plus className="h-4 w-4" /> Add admin user
            </Btn>
          </div>
          <div className={cn(card, 'mt-4 divide-y divide-navy/8 overflow-hidden dark:divide-white/10')}>
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center gap-4 p-5">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-gold to-[#b3902a] text-[13px] font-bold text-navy">
                  {(u.name || u.email).slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-[200px] flex-1">
                  <div className="text-[14px] font-semibold text-navy dark:text-white">
                    {u.name} {u.id === me?.id ? <span className="text-[11px] text-gold">(you)</span> : null}
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-navy/55 dark:text-white/55">{u.email}</div>
                </div>
                <select
                  value={u.role}
                  onChange={(e) => patchUser(u.id, { role: e.target.value })}
                  disabled={u.id === me?.id}
                  className={cn(field, 'w-auto py-2 disabled:opacity-60')}
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <Toggle
                  on={u.active !== false}
                  onClick={() => u.id !== me?.id && patchUser(u.id, { active: u.active === false })}
                  labels={['Active', 'Disabled']}
                />
                <span className="text-[11px] uppercase tracking-[0.14em] text-navy/35 dark:text-white/35">
                  {u.lastLoginAt ? `Last login ${when(u.lastLoginAt)}` : 'Never signed in'}
                </span>
                <Btn variant="ghost" size="sm" onClick={() => patchUser(u.id, { unlock: true })}>
                  <Unlock className="h-3.5 w-3.5" /> Unlock
                </Btn>
                {u.id !== me?.id ? (
                  <button
                    onClick={() => setConfirm(u)}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-navy/12 text-red-500/70 hover:border-red-400 hover:text-red-500 dark:border-white/12"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </>
      ) : null}

      {/* ---------- My password ---------- */}
      {tab === 'password' ? (
        <form onSubmit={changePassword} className={cn(card, 'mt-6 max-w-lg p-7')}>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
            <ShieldCheck className="h-4 w-4" /> Change your password
          </div>
          <div className="mt-6 space-y-4">
            <div>
              <Label>Current password</Label>
              <input
                required
                type="password"
                value={pw.currentPassword}
                onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))}
                className={field}
              />
            </div>
            <div>
              <Label>New password (min 8 characters)</Label>
              <input
                required
                type="password"
                value={pw.newPassword}
                onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))}
                className={field}
              />
            </div>
            <div>
              <Label>Confirm new password</Label>
              <input
                required
                type="password"
                value={pw.confirm}
                onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
                className={field}
              />
            </div>
          </div>
          {pwMsg ? (
            <div
              className={cn(
                'mt-4 text-[13px]',
                pwMsg.includes('success') ? 'text-emerald-600' : 'text-red-500'
              )}
            >
              {pwMsg}
            </div>
          ) : null}
          <div className="mt-6">
            <Btn type="submit">
              <Lock className="h-4 w-4" /> Update password
            </Btn>
          </div>
        </form>
      ) : null}

      {/* new user dialog */}
      <Dialog open={!!newUser} onOpenChange={(o) => !o && setNewUser(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">New admin user</div>
          {newUser ? (
            <form onSubmit={createUser} className="mt-5 space-y-4">
              <div>
                <Label>Full name</Label>
                <input value={newUser.name} onChange={(e) => setNewUser((u) => ({ ...u, name: e.target.value }))} className={field} />
              </div>
              <div>
                <Label>Email *</Label>
                <input
                  required
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))}
                  className={field}
                />
              </div>
              <div>
                <Label>Password * (min 8 characters)</Label>
                <input
                  required
                  value={newUser.password}
                  onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
                  className={field}
                />
              </div>
              <div>
                <Label>Role</Label>
                <select value={newUser.role} onChange={(e) => setNewUser((u) => ({ ...u, role: e.target.value }))} className={field}>
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Btn type="submit">Create user</Btn>
                <Btn type="button" variant="ghost" onClick={() => setNewUser(null)}>
                  Cancel
                </Btn>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <div className="flex items-center gap-3 text-red-500">
            <AlertTriangle className="h-5 w-5" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">Delete user</span>
          </div>
          <p className="mt-4 text-[14px] text-navy/70 dark:text-white/70">
            Remove <strong>{confirm?.email}</strong>? They will be signed out immediately.
          </p>
          <div className="mt-7 flex gap-3">
            <Btn variant="danger" onClick={() => removeUser(confirm)}>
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

export default Settings

# The World Group — Run locally in VS Code

## 1. Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | 18.18+ (20 LTS recommended) | `node -v` |
| Yarn | 1.22+ | `yarn -v` (install: `npm i -g yarn`) |
| MongoDB | local 6/7 **or** free MongoDB Atlas cluster | `mongod --version` |
| VS Code | latest | — |

## 2. Open the project

```bash
unzip the-world-group-source.zip -d the-world-group
cd the-world-group
code .            # opens VS Code in this folder
```

## 3. Install dependencies (VS Code terminal: Ctrl + `)

```bash
yarn install
```

> Always use **yarn**, not npm — the lockfile is yarn's.

## 4. Configure environment variables

Create / edit `.env` in the project root:

```env
# Local MongoDB
MONGO_URL=mongodb://localhost:27017
DB_NAME=world_group

# Local dev URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000
CORS_ORIGINS=*

# Admin CMS (super admin is created automatically on first login attempt)
ADMIN_EMAIL=admin@theworld.co.in
ADMIN_PASSWORD=TheWorld@2025
SESSION_TTL_DAYS=7
```

> Change ADMIN_PASSWORD before the FIRST run if you want a different password, or change it later
> inside the admin at Settings -> My password.

Using **MongoDB Atlas** instead of a local server? Replace MONGO_URL with your SRV string:

```env
MONGO_URL=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

Start local MongoDB if you use it:

- macOS (brew): `brew services start mongodb-community`
- Windows: MongoDB runs as a service after install, or `net start MongoDB`
- Linux: `sudo systemctl start mongod`
- Docker (any OS): `docker run -d -p 27017:27017 --name mongo mongo:7`

## 5. Run the dev server

```bash
yarn dev
```

Open http://localhost:3000

The database seeds itself automatically on the first request to `/api/site`
(8 companies, 4 news items, 6 open positions).

## 6. Verify the API

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/site
```

## 7. Production build (optional)

```bash
yarn build
yarn start        # serves on http://localhost:3000
```

## 8. Recommended VS Code extensions

- **Tailwind CSS IntelliSense** (bradlc.vscode-tailwindcss)
- **ESLint** (dbaeumer.vscode-eslint)
- **Prettier** (esbenp.prettier-vscode)
- **JavaScript and TypeScript Nightly** (optional)

## 9. Where to edit things

| What | File |
|---|---|
| All site content (companies, stats, chairman, offices, ESG, news, jobs, contact) | `lib/site-data.js` |
| Brand colours / fonts | `tailwind.config.js` |
| CSS variables, light/dark theme | `app/globals.css` |
| Sections | `components/site/*.jsx` |
| Page composition | `app/page.js` |
| SEO metadata | `app/layout.js` |
| Backend API (all routes) | `app/api/[[...path]]/route.js` |
| Logo image | `public/logo-crown.webp` |

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `MONGO_URL is not configured` | `.env` missing/renamed — file must be `.env` in the project root, then restart `yarn dev` |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running (see step 4) |
| Port 3000 busy | `yarn dev --port 3001` (also update `NEXT_PUBLIC_BASE_URL`) |
| Fonts/images missing | Google Fonts + Unsplash images load from the internet — needs an online connection |
| Stale styles after editing `tailwind.config.js` | Stop the server, delete `.next`, run `yarn dev` again |


---

# Running the ADMIN CMS locally

## URLs

| Page | URL |
|---|---|
| Public website | http://localhost:3000 |
| Admin login | http://localhost:3000/admin/login |
| Dashboard | http://localhost:3000/admin |
| Companies | http://localhost:3000/admin/companies |
| Image Manager | http://localhost:3000/admin/media |
| Website Content | http://localhost:3000/admin/content |
| Leadership | http://localhost:3000/admin/leadership |
| News & Events | http://localhost:3000/admin/news |
| Enquiries | http://localhost:3000/admin/enquiries |
| Link Manager | http://localhost:3000/admin/links |
| Settings & Users | http://localhost:3000/admin/settings |
| Privacy / Terms | http://localhost:3000/privacy · /terms |

There is one command for BOTH the website and the admin - they are the same Next.js app:

```bash
yarn dev
```

## First login

1. Open http://localhost:3000/admin  -> you are redirected to /admin/login (middleware protects every /admin route).
2. Sign in with the values from `.env`: `admin@theworld.co.in` / `TheWorld@2025`.
   The super admin account is created in MongoDB automatically on the first login attempt.
3. Go to **Settings -> My password** and set your own password.

## Notes

- Sessions are stored in MongoDB (`sessions`) with an httpOnly cookie `wg_session`, valid 7 days.
- 5 wrong passwords lock an account for 15 minutes. A super admin can unlock it at Settings -> Admin users -> Unlock.
- Roles: `super_admin` (everything), `editor` (content/companies/news/media), `viewer` (read only).
- Everything you edit in the admin is stored in MongoDB and shown on the website immediately
  (`lib/site-data.js` and `lib/content-schema.js` only provide the defaults / "Reset" values).

## Admin folder map

| Path | What it is |
|---|---|
| `middleware.js` | Blocks /admin/* when not signed in |
| `app/admin/login/page.js` | Login screen |
| `app/admin/layout.js` + `components/admin/shell.jsx` | Sidebar shell, current user, logout |
| `app/admin/page.js` | Dashboard (stats, quick actions, activity) |
| `app/admin/companies|media|content|leadership|news|enquiries|links|settings/page.js` | The nine admin screens |
| `components/admin/ui.jsx` | Shared buttons/fields/toggles |
| `components/admin/image-picker.jsx` | Image chooser (project images + uploaded library) |
| `lib/server/auth.js` | Password hashing, sessions, roles, lockout, activity log |
| `lib/content-schema.js` | The 11 editable sections + default settings |
| `app/api/[[...path]]/route.js` | Every API route (public + admin) |

## Troubleshooting the admin

| Problem | Fix |
|---|---|
| /admin keeps redirecting to /admin/login | Cookie not set - make sure NEXT_PUBLIC_BASE_URL is `http://localhost:3000` (http, not https) so the cookie is not marked Secure |
| "Invalid email or password" on a fresh install | Values must match ADMIN_EMAIL / ADMIN_PASSWORD in `.env`; restart `yarn dev` after editing `.env` |
| Locked out | Wait 15 minutes, or in Mongo: `db.users.updateOne({email:'admin@theworld.co.in'},{$set:{lockedUntil:null,failedAttempts:0}})` |
| Admin pages 404 | Old copy of the project - re-download the ZIP (must contain `app/admin/content/page.js`) |
| Website shows a maintenance notice | Settings -> Website settings -> Maintenance mode -> Disabled |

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
```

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

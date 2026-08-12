# Image map — every image on the site

**All images live in this one folder: `public/images/`**
Reference them with a path that starts with `/images/` (never include `public`).

## Where each file appears

| File | Appears in | Controlled by (file → key) |
|---|---|---|
| `logo-crown.webp` | Navbar, footer, preloader, favicon, admin header, 404 page | `components/site/navbar.jsx` (Logo), `chrome.jsx`, `app/layout.js` (icons) |
| `hero-1-city-dusk.webp` | Hero slide 1 — "World Infrastructure" | `lib/site-data.js` → `HERO_SLIDES[0].image` |
| `hero-2-skyline-night.webp` | Hero slide 2 — "World Minerals & Resources" | `HERO_SLIDES[1].image` |
| `hero-3-tower.webp` | Hero slide 3 — "World Renewables" | `HERO_SLIDES[2].image` |
| `hero-4-glass-architecture.webp` | Hero slide 4 — "World Advisory Partners" | `HERO_SLIDES[3].image` |
| `section-about-headquarters.webp` | About/Heritage section (parallax image, "Sovereign Court, London") | `IMAGES.heritage` |
| `section-presence-city.webp` | Reserved for Global Presence band | `IMAGES.presence` |
| `section-careers-band.webp` | Careers "Join our team" CTA band | `IMAGES.careers` |
| `section-cta-glass.webp` | Reserved CTA band image | `IMAGES.cta` |
| `chairman.webp` | Chairman's message portrait | `IMAGES.chairman` |
| `vice-chairman.webp` | Spare leadership portrait | `IMAGES.viceChair` |
| `company-mining.webp` | Company card — World Minerals & Resources | `COMPANIES[0].image` |
| `company-infrastructure.webp` | Company card — World Infrastructure | `COMPANIES[1].image` |
| `company-hospitality.webp` | Company card — World Hotels & Resorts | `COMPANIES[2].image` |
| `company-consultancy.webp` | Company card — World Advisory Partners | `COMPANIES[3].image` |
| `company-renewables.webp` | Company card — World Renewables | `COMPANIES[4].image` |
| `company-real-estate.webp` | Company card — World Realty | `COMPANIES[5].image` |
| `company-technology.webp` | Company card — World Digital | `COMPANIES[6].image` |
| `company-healthcare.webp` | Company card — World Health | `COMPANIES[7].image` |
| `news-1-green-hydrogen.webp` | Newsroom featured article | `NEWS[0].image` |
| `news-2-kyoto-hotel.webp` | Newsroom list card (Kyoto hotel) | `NEWS[1].image` |
| `section-about-headquarters.webp` | Also reused by the FY25 results news card | `NEWS[2].image` |
| `company-technology.webp` | Also reused by the World Digital news card | `NEWS[3].image` |

## How to change any image (2 ways)

### A. Keep the same filename (fastest, no code edits)
1. Delete the old file in `public/images/`.
2. Drop your new image in with **exactly the same name** (e.g. `chairman.webp`).
3. Refresh the browser. For company/news cards also run:
   `curl -X POST http://localhost:3000/api/reseed`

### B. Use a new filename
1. Drop your file into `public/images/` (e.g. `my-hero.jpg`).
2. Open `lib/site-data.js`, set the path: `image: '/images/my-hero.jpg'`.
3. Save. For company/news cards run the reseed command above.

> Company and news images are also stored in MongoDB, which is why the reseed call is needed for those two groups. Hero, chairman, about and careers images update instantly.

## Recommended specs

| Use | Size | Format | Target weight |
|---|---|---|---|
| Hero slides | 1920 × 1080+ | WebP / JPG | < 500 KB |
| Section bands (about, careers) | 1920 wide | WebP / JPG | < 500 KB |
| Company & news cards | 1400 × 900 | WebP / JPG | < 350 KB |
| Portraits (chairman) | 1000 × 1400 (portrait) | WebP / JPG | < 200 KB |
| Logo | square, transparent | WebP / PNG / SVG | < 150 KB |

## Notes

- Avoid spaces in filenames (`hero-1.jpg`, not `hero 1.jpg`).
- Uploads made through `/admin` are **not** stored in this folder — they go into MongoDB GridFS and are served from `/api/media/file/<id>`. Use this folder for images you want committed to git; use `/admin` for images you upload without touching code.

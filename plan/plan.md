# Plan — real content pass + 10 company pages

## What this covers

Two things were asked for:

1. **Ten dedicated company pages.** The Companies section becomes clickable: selecting a company opens its own short page.
2. **Update every section of the website** so it carries real information instead of the invented placeholder content currently on the site.

A third point is treated as a rule for the whole job: **no invented facts.** Every name, number, address, date and photo on the finished site comes from supplied material. Anything not supplied is left out, not filled in with something plausible.

---

## 1. The ten company pages

### How it behaves

- The Companies section keeps its grid of cards and sector filters. Each card becomes a link.
- Clicking a card opens a short page for that company at its own web address (for example `/companies/company-name`), so links can be shared, bookmarked and sent to clients.
- Each page has a "back to all companies" link and a next/previous company link at the bottom, so a visitor can browse all ten without returning to the grid.
- Company pages are reachable directly from the top navigation menu (the Companies dropdown lists all ten by name).
- Every page is editable afterwards from the admin panel — text, photos, facts and contact details — without needing code changes.

### What each short page contains

Fixed layout, same for all ten, so the set looks like one family:

1. **Banner** — company photo, company name, one-line tagline, sector label.
2. **About** — one short paragraph (roughly 60–120 words).
3. **Key facts strip** — three to five short facts (for example: year established, locations, capacity, employees, certifications, notable clients).
4. **What the company does** — three to six bullet points of products or services.
5. **Photo strip** — optional, two to four photos if supplied.
6. **Contact block** — address, phone, email, website link, social links, and optionally a named contact person.

Any of blocks 3–6 that has no supplied content is simply not shown on that company's page. Pages will still look complete and deliberate with only blocks 1, 2 and 6.

### What is needed per company

For each of the ten companies:

- Company name, exactly as it should appear
- One-line tagline
- Sector or category
- Short about paragraph
- Three to five key facts
- Three to six products/services bullets
- Address, phone, email, website, social links
- One wide banner photo (landscape, wider than tall, ideally 1600px or more across)
- Company logo (PNG or SVG with transparent background, if there is one)
- Optionally two to four extra photos

If fewer than ten companies exist, the section will carry however many are real. The grid and filters adapt; nothing is padded out to reach ten.

---

## 2. Section-by-section content pass

Each section below currently shows placeholder content. The table states what real information is needed and what happens if it is not supplied.

| Section | What is needed | If not supplied |
|---|---|---|
| Brand / logo / site name | Group name, logo file, favicon, tagline | Current crown logo and name stay |
| Hero (homepage top) | Headline, one short paragraph, three headline figures, three to four wide photos | Photos and figures removed; headline text kept short and factual |
| About / heritage | Founding year, one to two paragraphs, two highlight points, one photo | Section shortened to what exists |
| Vision / Mission / Values | Vision statement, mission statement, list of values | Any of the three not supplied is hidden |
| History timeline | Year-and-event lines | Section hidden |
| Companies | The ten companies as described above | Grid shows only real companies |
| Chairman's message | Name, title, tenure, quote, message paragraphs, signature, portrait photo | Section hidden until supplied |
| Leadership | Four (or more) people: name, designation, short bio, portrait photo, optional LinkedIn | Grid hidden; the four current stock-photo leaders are removed either way |
| India presence map | Real office cities with state, role, address, and optionally headcount | Map shows only real offices; the current eight invented offices are removed |
| Sustainability / ESG | Four initiatives with title, short text, and a real figure | Section hidden |
| News & events | Real announcements: date, title, short summary, optional photo | Section hidden until the first real item exists |
| Careers | Real open positions: title, company, location, type. The application form with CV upload keeps working regardless | Position list hidden, form kept or hidden as preferred |
| Contact | Head office address, phone, general email, press email, map location, social links | Only supplied channels shown |
| Footer | Short about line, copyright line, link groups | Built from whatever contact and company data exists |
| Privacy & Terms | Real policy text, or confirmation to keep the current generic wording | Current generic wording kept, with a note that it is placeholder legal text |

**Decision worth confirming:** sections with no real content are hidden rather than shown with invented filler. A site with eight strong sections is the outcome, not fifteen half-true ones. Hidden sections stay in the admin panel and reappear the moment content is entered.

---

## 3. How content and photos get handed over

Two routes, usable in combination:

- **Text** — paste it into the chat, in any order, one company or section at a time. A copy-paste template will be provided for the company pages so nothing gets missed.
- **Photos** — either attach them in the chat, or upload them in the admin panel's Image Manager and say which photo belongs where. Photos already uploaded there can be assigned to companies and news items directly.

Work can proceed in instalments: the page structure and the admin screens are built first, then content is loaded as it arrives. Placeholder content is removed as each section's real content lands, so the site is never publicly showing a mix of real and invented facts for the same section.

### Photo guidance

| Use | Shape | Minimum size |
|---|---|---|
| Company banner, hero, section images | Landscape | 1600px wide |
| Leadership and chairman portraits | Portrait (taller than wide), head and shoulders | 800px wide |
| Logos | Transparent PNG or SVG | any |

Photos are stored inside the project so they travel with the code and appear in the repository. Very large files are resized rather than rejected.

---

## 4. What is being removed

To keep the no-invented-facts rule, the following current content is deleted:

- The eight fictional group companies and their descriptions, metrics and founding years
- The four stock-photo leadership profiles and their biographies
- The chairman's name, message and portrait
- The eight invented India office locations and their addresses and headcounts
- All group figures — revenue, employee counts, country counts, project counts, years of operation
- The four fictional news articles
- The six fictional job positions and three employee testimonials
- The ESG figures and progress bars
- The London head office address and UK phone number

The visual design, layout, animation, admin panel and all existing management screens are kept as they are.

---

## Assumptions

- The overall look and feel stays as it is. This job changes content, adds company pages, and hides sections that have no real content — it is not a redesign.
- The group name and crown logo stay unless replacements are supplied.
- The ten company pages are short single pages, not multi-page micro-sites. No separate news, careers or gallery pages per company.
- Company pages are public and indexable, with each page carrying its own browser title and description for search and link previews.
- Existing admin login, roles and permissions are unchanged; whoever manages content will use the same account.
- If a company has no logo, its banner photo and name are used instead.
- Contact and enquiry forms keep working and keep delivering into the admin panel.

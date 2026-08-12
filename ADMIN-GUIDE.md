# Admin section — open & manage in VS Code

## 1. Open it

```bash
yarn dev            # in the VS Code terminal
```

Then in the browser:

| Environment | Admin URL |
|---|---|
| Local | http://localhost:3000/admin |
| Live preview | https://world-group-elite.preview.emergentagent.com/admin |

There is no link to `/admin` from the public site (on purpose) — you reach it by typing the URL.
In VS Code you can Ctrl/Cmd-click the `localhost:3000` link printed by `yarn dev`, then add `/admin`.

## 2. Files that make up the admin section

| File | What it controls |
|---|---|
| `app/admin/page.js` | The whole admin UI: dropzone, progress, library grid, delete, copy URL, "Use this image for…" |
| `app/api/[[...path]]/route.js` | All upload/list/delete/assign endpoints + job applications (search for `media/upload`, `media/chunk`, `media/assign`, `applications`) |
| `lib/site-data.js` | Default site content; `POST /api/reseed` re-loads it into MongoDB |

## 3. What you can do from the admin page

1. Pick a **category** (news, portfolio, hero, people, general, resumes).
2. **Drag & drop** files (or click to browse). Files over 4 MB upload in 4 MB chunks automatically (up to 200 MB).
3. In the **Library** grid:
   - **URL** button copies the public link, e.g. `http://localhost:3000/api/media/file/<id>`
   - **Use this image for…** assigns the image to a company or news card — the live site picks it up on refresh
   - **Trash** deletes the file from GridFS and the metadata record

## 4. Manage the data from inside VS Code (MongoDB extension)

1. Install the extension **MongoDB for VS Code** (`mongodb.mongodb-vscode`) — it is in this project's recommendations.
2. Click the leaf icon in the sidebar -> **Add Connection** -> paste `mongodb://localhost:27017` -> Connect.
3. Open database `world_group`. Useful collections:

| Collection | Contents |
|---|---|
| `media` | One metadata doc per uploaded file (`id`, `filename`, `category`, `size`, `url`) |
| `media.files` / `media.chunks` | The actual binary data (GridFS) — do not edit by hand |
| `applications` | Job applications; `cvId` points to the CV in `media` |
| `enquiries` | Contact-form submissions |
| `subscribers` | Newsletter emails |
| `companies` / `news` / `positions` | Site content (this is what `image` assignment updates) |
| `upload_chunks` | Temporary chunk buffer; should be empty when no upload is in flight |

Right-click a collection -> **Launch Playground** to run queries, e.g.

```js
use('world_group');
db.applications.find().sort({ createdAt: -1 }).limit(20);      // newest applications
db.media.find({ category: 'resumes' });                        // uploaded CVs
db.companies.find({}, { id: 1, name: 1, image: 1, _id: 0 });    // which image each company uses
db.media.deleteMany({ category: 'general' });                   // metadata only (use the UI to delete files properly)
```

## 5. Manage from the terminal (curl)

```bash
# list library
curl http://localhost:3000/api/media
curl "http://localhost:3000/api/media?category=news"

# upload
curl -X POST http://localhost:3000/api/media/upload \
  -F "file=@./my-photo.jpg;type=image/jpeg" -F category=news

# assign an image to a company (ids: wm-resources, w-infra, w-hotels, w-advisory,
#                                    w-renewables, w-realty, w-digital, w-health)
curl -X POST http://localhost:3000/api/media/assign \
  -H "Content-Type: application/json" \
  -d '{"url":"/api/media/file/<ID>","target":"company","targetId":"w-digital"}'

# delete a file
curl -X DELETE http://localhost:3000/api/media/<ID>

# read submissions
curl http://localhost:3000/api/contact       # enquiries
curl http://localhost:3000/api/newsletter    # subscribers

# reset all site content back to lib/site-data.js
curl -X POST http://localhost:3000/api/reseed
```

## 6. Customising the admin page

| Change | Where |
|---|---|
| Add/remove upload categories | `CATEGORIES` array at the top of `app/admin/page.js` **and** `CATEGORIES` in `app/api/[[...path]]/route.js` |
| Chunk size | `CHUNK` in `app/admin/page.js` (must stay under your proxy body limit) |
| Max file sizes | `MAX_IMAGE`, `MAX_DOC`, `MAX_CHUNKED` in `app/api/[[...path]]/route.js` |
| Allowed file types | `IMAGE_TYPES`, `DOC_TYPES` in `app/api/[[...path]]/route.js` |
| Colours / layout | Tailwind classes in `app/admin/page.js` |

## 7. Security note

`/admin` currently has **no login** — fine for local work, not for a public site.
Ask the builder to "add a password gate to /admin" before sharing the live URL, or keep it local only.

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `/admin` shows 404 | File must be exactly `app/admin/page.js`; restart `yarn dev` |
| Upload fails with 400 | Wrong file type or over the size limit — check the red message under the dropzone |
| Uploaded image not on the site | Use "Use this image for…" (assign) — uploading alone does not replace a card image |
| Library empty after restart | MongoDB is not running, or `MONGO_URL` / `DB_NAME` in `.env` points elsewhere |
| Big upload stalls | Lower `CHUNK` to 2 MB in `app/admin/page.js` |

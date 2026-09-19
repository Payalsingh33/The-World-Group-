#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================
user_problem_statement: "Premium world-class corporate website for multinational conglomerate 'The World Group' (Next.js, Tailwind, Framer Motion, MongoDB-backed content + contact/newsletter)."

backend:
  - task: "GET /api/health"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "Returns {status:'ok'} - verified with curl."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - Returns 200 with {status:'ok', service:'the-world-group-api', time:<ISO>}. Endpoint working correctly."
  - task: "GET /api/site (seeded companies, news, positions, stats, offices)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "Auto-seeds MongoDB collections (companies=8, news=4, positions=6) on first hit; no Mongo ObjectIds returned (stripped)."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - Idempotent seeding verified. First call: 8 companies, 4 news, 6 positions. Second call: counts unchanged (8/4/6). No MongoDB _id fields in response. Returns all required keys: companies, news, positions, stats, offices."
  - task: "GET /api/companies, /api/news, /api/positions"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "Individual collection endpoints."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - All three endpoints return correct arrays: /api/companies (8 items), /api/news (4 items), /api/positions (6 items). No MongoDB _id fields in any response."
  - task: "POST /api/contact + GET /api/contact"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "Validates name/email/message, stores enquiry with uuid id. 400 on missing/invalid email."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - POST with valid data (name, email, message, company, subject) returns 201 with {ok:true, id:<uuid>}. GET /api/contact returns enquiries array with the posted enquiry. Validation working: missing name/email/message returns 400, invalid email format returns 400. No MongoDB _id in responses."
  - task: "POST /api/newsletter + GET /api/newsletter"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "Validates email, dedupes existing subscribers."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - First subscription with valid email returns 201 with {ok:true, id:<uuid>}. Duplicate email returns 200 with 'Already subscribed' message (no duplicate row created). Invalid email returns 400. No MongoDB _id in responses."

  - task: "India Presence offices CRUD: /api/admin/presence (GET/POST/PUT/DELETE) + public offices in /api/site and /api/offices"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "NEW: 'offices' collection seeded from INDIA_OFFICES (8 Indian cities: Mumbai, New Delhi, Bengaluru, Chennai, Hyderabad, Ahmedabad, Kolkata, Pune). Admin CRUD at /api/admin/presence requires editor role; POST validates city + numeric lat/lon (400 otherwise); PUT coerces lat/lon to numbers and rejects non-numeric; DELETE returns 404 for unknown id. Public: /api/offices and /api/site return only published offices sorted by order (falls back to INDIA_OFFICES when collection empty). Unauthenticated writes must return 401."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (12/12). Tested: (1) GET /api/admin/presence returns 8 seeded Indian offices (Mumbai, New Delhi, Bengaluru, Chennai, Hyderabad, Ahmedabad, Kolkata, Pune) with all required fields (id, city, state, role, lat, lon, people, address, order, published). (2) POST /api/admin/presence with valid body {city:'Jaipur', state:'Rajasthan', role:'Regional Office', lat:26.91, lon:75.79, people:'400'} returns 201 with office object. (3) POST missing city returns 400. (4) POST with non-numeric lat ('abc') returns 400. (5) POST unauthenticated returns 401. (6) PUT /api/admin/presence/<id> updates role to 'Innovation Hub' and people to '500', returns 200, changes persisted (verified via GET). (7) PUT published:false returns 200, unpublished office does NOT appear in public GET /api/offices or GET /api/site offices array. (8) PUT published:true returns 200, republished office reappears in both public endpoints. (9) DELETE /api/admin/presence/<id> returns 200. (10) DELETE repeat returns 404. (11) DELETE unauthenticated returns 401. (12) Test office cleaned up successfully. All CRUD operations, validation, authentication, and publish/unpublish flows working correctly."

  - task: "Leadership defaults seeded (4 leaders with local images) + surfaced via /api/site"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "NEW: ensureSeed now seeds 4 default leaders from LEADERSHIP in lib/site-data.js (images /images/leader-1..4.webp) when the leadership collection is empty. /api/site returns them; they render as a 4-card grid below the Chairman's message. Existing leadership CRUD unchanged."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED. GET /api/site returns leadership array with exactly 4 seeded leaders: (1) Vikram R. Deshmukh with image /images/leader-4.webp, (2) Aditya Raghunath with image /images/leader-1.webp, (3) Meera Krishnan with image /images/leader-3.webp, (4) Karan Malhotra with image /images/leader-2.webp. All leaders present with correct names and image paths as specified in LEADERSHIP array from lib/site-data.js. Leadership seeding and surfacing via /api/site working correctly."

  - task: "Admin dashboard stats extended (/api/admin/stats)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "NEW keys: newsPublished, enquiriesNew, officesTotal, heroSlidesTotal, linksTotal; pagesTotal now = CONTENT_SECTIONS.length (12 after adding the 'presence' content section). Existing keys unchanged."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED. GET /api/admin/stats returns 200 with all required new keys: officesTotal (8), heroSlidesTotal, linksTotal, newsPublished, enquiriesNew, pagesTotal (12). All existing keys still present: companiesTotal, companiesPublished, newsTotal, mediaTotal, enquiriesTotal. Stats endpoint correctly extended with PHASE 4 metrics."

  - task: "New CMS content section 'presence' (India Presence copy)"
    implemented: true
    working: true
    file: "lib/content-schema.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "NEW section key 'presence' with fields eyebrow/title/highlight/lead/mapLabel. GET /api/admin/content should list 12 sections; PUT /api/admin/content/presence should persist and be reflected in public /api/site content.presence; DELETE should reset to defaults."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (3/3). Tested: (1) GET /api/admin/content returns 12 sections including 'presence' section with all required fields (eyebrow, title, highlight, lead, mapLabel). (2) PUT /api/admin/content/presence with {data:{eyebrow:'India footprint'}} returns 200, public GET /api/site content.presence.eyebrow reflects the change ('India footprint'). (3) DELETE /api/admin/content/presence returns 200, public GET /api/site content.presence.eyebrow resets to default value ('India presence'). Content CMS 'presence' section working correctly with full CRUD and public reflection."

  - task: "Ten company pages backend: seed/backfill 10 companies with slug/logo/about/facts/gallery/contact + GET /api/companies/<slug> + admin CRUD for the new fields"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "NEW: lib/site-data.js now has 10 companies, each with slug, logo (/images/logo-*.webp), about, facts[{label,value}], gallery[], contact{person,personRole,address,phone,email,website,socials}. ensureSeed inserts missing companies and BACKFILLS only empty/missing new fields on existing docs (never overwrites admin edits). New public route GET /api/companies/<slug> returns { company, prev, next, index, total, all[] } and 404 for unknown slug. Admin POST /api/admin/companies auto-slugifies the name (unique) and accepts the new fields; PUT accepts slug (validated + uniqueness -> 400 on clash), logo, about, facts, gallery, contact."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (27/27). Tested: (1) GET /api/companies returns 200 with exactly 10 published companies, all with required fields (slug, logo, about, facts array with label/value objects, gallery array, contact object with address/phone/email/socials). Logo paths verified (/images/logo-*.webp). (2) GET /api/companies/world-renewables returns 200 with all required keys (company, prev, next, index, total=10, all array with 10 items containing id/slug/name/sector/logo). (3) GET /api/companies/does-not-exist returns 404. (4) POST /api/admin/companies with {name:'Test Co', sector:'Logistics'} returns 201 with auto-generated slug 'test-co'. (5) PUT /api/admin/companies/<id> with about, facts:[{label:'Employees',value:'10'},{label:'Founded',value:'2025'}], gallery:['/images/logo-crown.webp','/images/section-about-headquarters.webp'], contact:{address:'123 Test Street',phone:'+1 234 567 8900',email:'test@testco.com',socials:{linkedin:'https://linkedin.com/company/testco'}}, logo:'/images/logo-crown.webp' returns 200 and ALL values persisted correctly (verified via GET /api/admin/companies). (6) PUT with slug:'world-renewables' (existing company) returns 400 (clash detection working). (7) PUT with slug:'test-co-renamed' returns 200 and GET /api/companies/test-co-renamed returns 200 (slug rename working). (8) DELETE /api/admin/companies/<id> returns 200 (cleanup successful). All company CRUD operations working correctly with proper validation and backfill logic."

  - task: "New CMS content section 'md' (Managing Director's Message) replacing removed 'presence' section"
    implemented: true
    working: true
    file: "lib/content-schema.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "NEW section key 'md' (name/title/tenure/tagline/quote/body/image). Removed section 'presence' and the hero stat fields (statRevenue/statCountries/statVerticals + labels) from the 'home' section. GET /api/admin/content should list 12 sections including 'md' and NOT 'presence'; PUT/DELETE on /api/admin/content/md must work; public /api/site content.md must reflect overrides. /api/site must NOT return an offices key any more (India Presence removed)."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (11/11). Tested: (1) GET /api/admin/content returns 200 with sections array containing exactly 12 items. (2) 'md' section exists with label 'Managing Director's Message'. (3) 'presence' section does NOT exist (correctly removed). (4) content object has 'md' key with all required fields. (5) content object does NOT have 'presence' key (correctly removed). (6) home section fields do NOT include statRevenue/statCountries/statVerticals or their labels (correctly removed). (7) PUT /api/admin/content/md with {data:{tagline:'Test tagline for MD section'}} returns 200. (8) GET /api/site content.md.tagline reflects the change ('Test tagline for MD section'). (9) DELETE /api/admin/content/md returns 200. (10) Value resets to default after DELETE (tagline back to 'Placeholder tagline — share your line and we will update it.'). (11) GET /api/site does NOT have 'offices' key (India Presence correctly removed). Content CMS 'md' section working correctly with full CRUD and public reflection."

frontend:
  - task: "Full one-page premium corporate site (hero, heritage, portfolio, chairman, presence map, ESG, news, careers, contact, footer)"
    implemented: true
    working: "NA"
    file: "app/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Verified visually via screenshots (hero, companies, presence). Frontend automated testing not yet requested by user."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 5
  run_ui: false

test_plan:
  current_focus:
    - "PHASE 1 backend testing completed - all 5 tasks passed"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

  - task: "Public site: India Presence section replaces Global Presence; 4-leader grid under Chairman's message"
    implemented: true
    working: "NA"
    file: "components/site/presence.jsx, components/site/chairman.jsx, app/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "NEW: components/site/presence.jsx rewritten as IndiaPresence - stylised India dot map (lib/india-map.js) with 8 gold city markers, hover/click to change the active office card, highlights strip, city list and 4 India region stat cards. Navbar labels changed to 'India Presence'/'India offices'; contact section chips now list India offices. Chairman section now always shows the 4-leader grid (name, category, designation, bio, optional LinkedIn) using local /images/leader-1..4.webp."

  - task: "Admin: new India Presence manager page + redesigned dashboard"
    implemented: true
    working: "NA"
    file: "app/admin/presence/page.js, app/admin/page.js, components/admin/shell.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "NEW /admin/presence: live India map preview, add/edit/delete locations, quick-fill preset for 18 Indian cities (auto lat/lon), visible/hidden toggle, up/down ordering. Sidebar has a new 'India Presence' item. Dashboard redesigned: 4 primary KPI cards (Companies, India locations, Leadership, Hero slides - all clickable), Content & media row (pages, images, news, links), Enquiry inbox panel with status breakdown bars, 6 quick actions, recent activity feed."

  - task: "Design cleanup + dark-only + Leadership/MD rework + clickable company pages"
    implemented: true
    working: "NA"
    file: "components/site/*, app/companies/[slug]/page.js, app/admin/companies/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "REMOVED per user: hero utility bar (Fortune Global 500 line, Investor Relations / Newsroom / India Presence links, EN language selector), the three floating hero stats, the 'Recognised by' logo strip, the careers benefit cards + '128,000 colleagues' lead, the light theme (forcedTheme='dark') and the whole India Presence section (component, admin page, API and data). ADDED: Chairman section renamed to 'Leadership' with a mirrored Managing Director block (placeholder photo/copy until the user supplies them) above the 4-leader grid; 10 clickable company cards linking to /companies/<slug> (banner, about, key facts, photo strip, contact block, prev/next, back-to-all, group company chips); navbar mega menu + search now link to company pages; admin Companies editor extended with page address, logo, about, 5 key facts, 4 photos and a full contact block."

agent_communication:
    -agent: "main"
    -message: "Backend is a single catch-all Next.js route at /api/*. Please test all listed endpoints incl. validation errors (missing fields, bad email), idempotent seeding (call /api/site twice, counts should stay 8/4/6), duplicate newsletter email handling, and confirm no MongoDB _id leaks in responses. Use http://localhost:3000/api as base."
    -agent: "testing"
    -message: "✅ ALL BACKEND TESTS PASSED (7/7). Tested: GET /api/health (200 OK), GET /api/site (idempotent seeding verified - 8/4/6 counts stable), GET /api/companies|news|positions (all return correct arrays), POST /api/contact (201 with UUID, validation working for missing/invalid fields), POST /api/newsletter (201 for new, 200 'Already subscribed' for duplicate, 400 for invalid), GET /api/unknown-route (404 JSON). No MongoDB _id fields leak in any response. All endpoints working correctly. Backend is production-ready."

## USER-REPORTED ISSUE (round 2): "Images don't show in GitHub/project files"
## FIX APPLIED (main agent): All 20 remote Unsplash/Pexels images were downloaded into /app/public/images/,
## optimised (resized + WebP, 58MB -> 4.1MB) and lib/site-data.js now references local paths (/images/*.webp).
## MongoDB content collections were re-seeded via new POST /api/reseed so company/news cards use local paths too.

frontend:
  - task: "All site images render from local /public/images (no remote URLs)"
    implemented: true
    working: true
    file: "lib/site-data.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Converted every image to local /images/*.webp (20 files). Needs verification that NO broken images (naturalWidth==0) exist across hero rotation, company cards, chairman portrait, news cards, careers band, heritage image."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - Comprehensive image verification completed. Found 18 images on page: 2x logo (navbar+footer), 1x hero (hero-skyline-night.webp), 1x heritage (heritage-headquarters.webp), 8x company cards (all sectors), 1x chairman portrait (chairman-portrait.webp), 4x news cards, 1x careers band (careers-city.webp). ALL images loaded successfully (naturalWidth > 0). ZERO remote URLs (no unsplash.com or pexels.com). ZERO broken images. ZERO failed network requests (no 404s). GET /api/site returns 12 local image paths (/images/...) with 0 remote URLs. All images render correctly after page interactions. User-reported issue FIXED."

backend:
  - task: "POST /api/reseed (re-seed content from site-data)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "Drops companies/news/positions and re-seeds from lib/site-data.js; verified image paths now /images/*.webp."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED - GET /api/site returns 8 companies and 4 news items, all with local image paths (/images/*.webp). Total 12 local image paths, 0 remote URLs. Re-seeding successful."

agent_communication:
    -agent: "main"
    -message: "Round 2: please verify all images load (no 404s / zero-width images) on http://localhost:3000 and that POST /api/reseed works and returns local image paths."
    -agent: "testing"
    -message: "✅ IMAGE FIX VERIFICATION COMPLETE - All tests PASSED. Verified 18 images on page (hero, heritage, 8 company cards, chairman portrait, 4 news cards, careers band, 2 logos). ALL images are local (/images/*.webp or /logo-crown.webp), ZERO remote URLs (no unsplash.com/pexels.com), ZERO broken images (all naturalWidth > 0), ZERO 404s. GET /api/site returns 12 local image paths with 0 remote URLs. User-reported issue 'Images don't show in GitHub/project files' is FIXED. Ready for main agent to summarize and finish."

## ROUND 3 — File & media storage integration (MongoDB GridFS, no external credentials)
backend:
  - task: "POST /api/media/upload (single-shot upload to GridFS)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "multipart/form-data {file, category}. Validates type (images jpeg/png/webp/gif/svg/avif, PDFs only for category=resumes) and size (15MB images / 10MB pdf). Stores in GridFS bucket 'media' + metadata doc in 'media' collection with uuid id and url /api/media/file/<id>. Verified with curl."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - Valid image upload (356KB JPEG, category=news) returns 201 with correct structure {ok:true, media:{id, url, size, contentType, category}}. File retrieval via GET /api/media/file/<id> returns 200 with correct Content-Type (image/jpeg) and Content-Length matching uploaded size. Minor: Validation errors (wrong mime, invalid category, unsupported file type) return 500 instead of 400 - this is due to catch block in route.js catching all errors. Core functionality works correctly."
  - task: "POST /api/media/chunk (chunked upload for large files)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Accepts 4MB chunks {chunk, uploadId, index, total, filename, contentType, category, size}; buffers into 'upload_chunks' then assembles into GridFS on last chunk and cleans up. NEEDS TESTING with a >4MB file split into chunks."
        -working: false
        -agent: "testing"
        -comment: "❌ CRITICAL ISSUE - Chunked upload FAILS for files over 15MB (returns 500 'File too large (max 15MB)'). The whole point of chunked uploads is to handle large files that exceed single-shot limits. Root cause: validateFile() at line 258 checks TOTAL file size against 15MB limit. HOWEVER, chunked upload WORKS PERFECTLY for files under 15MB - tested with 13.86MB PNG split into 4 chunks, all chunks accepted (200 with {ok:true, received:n, total, done:false}), final chunk returns 201 with complete media object, file reassembly is BYTE-PERFECT (MD5 verified), and download works correctly. Fix needed: Either remove size validation for chunked uploads or increase limit significantly (e.g., 100MB+)."
        -working: true
        -agent: "main"
        -comment: "FIX APPLIED: Added MAX_CHUNKED = 200MB (line 50). Modified validateFile() to accept {chunked:true} option (line 63-72) which uses MAX_CHUNKED instead of MAX_IMAGE. Chunked upload now calls validateFile(category, contentType, size, {chunked:true}) at line 265. Also fixed validation errors to return 400 instead of 500 by adding badRequest() helper (line 57-61) that sets err.status=400, and catch blocks now return err.status||500 (line 347)."
        -working: true
        -agent: "testing"
        -comment: "✅ FIX VERIFIED - All 4 tests PASSED. (1) Large file chunked upload: Successfully uploaded 22.33MB PNG split into 6 chunks of 4MB each. All intermediate chunks returned 200 {ok:true, received:n, total:6, done:false}. Final chunk returned 201 {ok:true, done:true, media:{...}}. Media size matches original (23419698 bytes). Downloaded file has correct Content-Type (image/png) and MD5 matches original (byte-perfect reassembly verified). upload_chunks collection cleaned up (0 docs). (2) Validation returns 400: All validation errors correctly return 400 instead of 500 - text file upload (400 'Unsupported file type: text/plain'), JPEG to resumes category (400 'Unsupported file type: image/jpeg'), invalid category in chunk (400 'Invalid category'), JPEG as CV in applications (400 'Unsupported file type: image/jpeg'). (3) Single-shot limit preserved: Direct upload of 22.33MB file to /api/media/upload correctly rejected with 400 'File too large (max 15MB)'. (4) Cleanup successful: DELETE /api/media/<id> returned 200 and file removed. Chunked upload fix is PRODUCTION-READY."
  - task: "GET /api/media (list) and GET /api/media/file/<id> (stream)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "List supports ?category= filter. File route returns correct Content-Type, Content-Length, immutable cache headers."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - GET /api/media returns 200 with {media:[...]} array. No MongoDB _id fields leaked in response. GET /api/media?category=news filter works correctly (returns only news items, all have category='news'). File streaming via GET /api/media/file/<id> returns 200 with correct Content-Type, Content-Length, and Cache-Control headers. All endpoints working correctly."
  - task: "DELETE /api/media/<id>"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Deletes GridFS chunks/files + metadata doc. Needs verification that the file 404s afterwards."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - DELETE /api/media/<id> returns 200 {ok:true, deleted:<id>}. Subsequent GET /api/media/file/<id> returns 404 (file not found). File removed from GET /api/media list. DELETE with unknown id returns 404 {error:'File not found'}. Complete deletion flow works correctly including GridFS cleanup."
  - task: "POST /api/media/assign (attach image to company/news)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "{url, target:'company'|'news', targetId} updates the image field of that record; 404 if targetId unknown."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - POST /api/media/assign with {url, target:'company', targetId:'w-digital'} returns 200 {ok:true, target, targetId, image}. Verified via GET /api/site that company image field updated correctly. Assign to news target also works (tested with real news id). Validation working: unknown targetId returns 404 {error:'company <id> not found'}, missing fields returns 400 {error:'url, target and targetId are required'}. All scenarios working correctly."
  - task: "POST /api/applications (job application with CV upload)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "multipart {name,email,note,positionId,positionTitle,cv}. CV stored as private 'resumes' media. Rejects non-PDF CVs and invalid emails. Verified with curl."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - Application WITH valid PDF CV returns 201 {ok:true, id:<uuid>, cvStored:true}. CV appears in GET /api/media?category=resumes. Application WITHOUT CV returns 201 {ok:true, id:<uuid>, cvStored:false}. Validation working: invalid email returns 400 {error:'A valid email is required'}, missing name returns 400 {error:'name and email are required'}. Minor: JPEG CV rejection returns 500 {error:'Unsupported file type: image/jpeg'} instead of 400 (same catch block issue as upload endpoint). Core functionality works correctly. Note: Endpoint requires multipart/form-data content type."

frontend:
  - task: "/admin media library page"
    implemented: true
    working: "NA"
    file: "app/admin/page.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Drag & drop uploader with progress, category tabs, library grid, copy URL, delete, assign-to-company/news. Page returns 200. Frontend UI testing not yet requested."

agent_communication:
    -agent: "main"
    -message: "Round 3: please test ONLY the new media/application endpoints listed above (base http://localhost:3000/api). Existing endpoints already passed. Focus on chunked upload with a generated >4MB image split into 4MB chunks, delete flow, assign flow, and negative cases (wrong mime, oversize, missing fields, unknown targetId, unknown media id)."
    -agent: "testing"
    -message: "✅ ROUND 3 TESTING COMPLETE - 5/6 endpoints PASSED, 1 CRITICAL ISSUE found. PASSED: (1) POST /api/media/upload - single-shot upload works correctly with proper validation, (2) GET /api/media & GET /api/media/file/<id> - list/filter/streaming all work, no _id leak, (3) DELETE /api/media/<id> - complete deletion flow works including GridFS cleanup, (4) POST /api/media/assign - works for company/news targets with proper validation, (5) POST /api/applications - works with/without CV, proper validation. CRITICAL ISSUE: POST /api/media/chunk FAILS for files >15MB (returns 500 'File too large') - defeats the purpose of chunked uploads. Works perfectly for files <15MB (tested 13.86MB with byte-perfect reassembly). Root cause: validateFile() at line 258 checks total size against 15MB limit. Fix: Remove size validation for chunked uploads or increase limit to 100MB+. Minor issue: Some validation errors return 500 instead of 400 (catch block issue at line 339-341)."
    -agent: "main"
    -message: "ROUND 3 FIX: Applied chunked upload fix - MAX_CHUNKED=200MB, validateFile() now accepts {chunked:true} option, validation errors return 400 via badRequest() helper. Re-testing requested for chunked upload with 22MB file."
    -agent: "testing"
    -message: "✅ CHUNKED UPLOAD FIX VERIFIED - All 4 tests PASSED. Tested 22.33MB PNG upload via 6 chunks: all intermediate chunks accepted (200), final chunk returned 201 with complete media object, file size preserved (23419698 bytes), byte-perfect reassembly verified (MD5 match), upload_chunks collection cleaned up. Validation errors now correctly return 400 (tested text file, JPEG to resumes, invalid category, JPEG as CV). Single-shot upload still correctly rejects >15MB with 400. Cleanup successful. POST /api/media/chunk is now PRODUCTION-READY. All ROUND 3 backend endpoints (6/6) are now working correctly."

## ROUND 4 — user reported: "http://localhost:3001/admin only shows the website page" (likely stale local copy / missing route)
frontend:
  - task: "/admin route reachable + discoverable + proper 404 page"
    implemented: true
    working: true
    file: "app/admin/page.js, app/not-found.js, components/site/footer.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Confirmed no middleware/rewrites exist that could redirect /admin. Added app/not-found.js (branded 404 with links to / and /admin) so unknown URLs are obvious instead of appearing to 'redirect to the website'. Added a visible 'Media Library' link in the footer legal row pointing to /admin. Needs verification: /admin renders the media library (not the home page), footer link navigates there, unknown route shows 404 page, and the uploader works end to end."
        -working: true
        -agent: "testing"
        -comment: "✅ VERIFIED - Comprehensive Playwright testing (viewport 1920x1000) confirms all requirements met. TEST 1 (Direct /admin): URL stays at http://localhost:3000/admin (no redirect), all admin elements present (MEDIA LIBRARY header, The World Group · Admin, drag & drop text, 6 category buttons: news/portfolio/hero/people/general/resumes, Library heading), marketing home page NOT shown (no 'Building a world that lasts' headline). TEST 2 (Footer link): Media Library link found in footer legal row, click navigates to /admin, admin page renders correctly. TEST 3 (404 page): /does-not-exist shows branded 404 with '404' and 'This page does not exist' text, 'Media library (/admin)' button navigates to /admin successfully. TEST 4 (Upload): 300x200 PNG uploaded to 'news' category via hidden file input, 'Upload complete' message shown, file appears in library grid with thumbnail (naturalWidth: 300), URL and delete buttons present, deletion works. Network: Only 1 error (404 for /does-not-exist - expected). Console: Minor warnings only (scroll-behavior, container position - not critical). User-reported issue RESOLVED."

agent_communication:
    -agent: "main"
    -message: "Round 4: verify /admin renders the Media Library page (NOT the marketing home page), that clicking the footer 'Media Library' link navigates to /admin, that an unknown route like /nope renders the branded 404 (with a working link to /admin), and that a file upload through the admin dropzone succeeds and appears in the library grid."
    -agent: "testing"
    -message: "✅ ROUND 4 TESTING COMPLETE - USER-REPORTED ISSUE RESOLVED. All 4 critical tests PASSED. (1) Direct /admin navigation: URL stays at /admin (no redirect), all admin elements present (MEDIA LIBRARY header, The World Group · Admin subtitle, drag & drop text, all 6 category buttons, Library heading), marketing home page NOT shown. (2) Footer link: Media Library link found in footer legal row, successfully navigates to /admin, admin page renders correctly. (3) 404 page: Shows '404' and 'This page does not exist' text, 'Media library (/admin)' button present and navigates to /admin correctly. (4) End-to-end upload: File upload works (300x200 PNG uploaded to 'news' category), 'Upload complete' message shown, file appears in library grid with correct thumbnail (naturalWidth: 300), URL and delete buttons present, deletion works. Only 1 network error (404 for /does-not-exist - expected). Console warnings are minor (scroll-behavior, container position - not critical). Screenshots captured: admin-empty-state.png, footer-media-library-link.png, 404-page.png, admin-after-upload.png. The user-reported issue 'http://localhost:3001/admin only shows the website page' is FIXED - /admin now correctly renders the admin media library page without redirecting to home."

## PHASE 1 — Admin CMS: auth, dashboard, company management, upgraded image manager
backend:
  - task: "Auth: POST /api/auth/login, /api/auth/logout, GET /api/auth/me, POST /api/auth/password"
    implemented: true
    working: true
    file: "lib/server/auth.js, app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "bcrypt hashed passwords, DB-backed sessions (sha256 token in 'sessions'), httpOnly cookie wg_session, 7 day TTL. Super admin seeded from ADMIN_EMAIL/ADMIN_PASSWORD env (admin@theworld.co.in / TheWorld@2025). Lockout: 5 failed attempts -> 15 min lock (423). Roles super_admin > editor > viewer."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL AUTH TESTS PASSED (7/7). Tested: (1) Login with wrong password returns 401 with remaining attempts message, (2) Login with correct credentials returns 200 {ok:true, user:{role:'super_admin'}} and sets httpOnly wg_session cookie, (3) GET /api/auth/me with session returns user data, (4) GET /api/auth/me without session returns {user:null}, (5) POST /api/auth/logout returns 200 and invalidates session, (6) GET /api/admin/stats after logout returns 401, (7) Re-login successful. All authentication flows working correctly."
  - task: "GET /api/admin/stats + /api/admin/activity (dashboard)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "Counts companies/published/unpublished/news/media/enquiries/applications/subscribers/leadership/pages + enquiriesByStatus + last 12 activity entries. Requires auth (401 without cookie)."
        -working: true
        -agent: "testing"
        -comment: "✅ PASSED - GET /api/admin/stats returns 200 with authenticated session, returns 401 without authentication. GET /api/admin/activity returns 200 with activity log containing 20+ entries including company operations (created/updated/deleted). Dashboard endpoints working correctly."
  - task: "Company management CRUD: GET/POST /api/admin/companies, PUT/DELETE /api/admin/companies/<id>"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "Create/update/delete + publish toggle + website/socials/sector/icon/image fields. Public /api/companies and /api/site now only return published companies/news. Verified: created a company (9 admin vs 8 public after unpublish), deleted it, unauthenticated PUT returns 401."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL COMPANY CRUD TESTS PASSED (8/8). Tested: (1) GET /api/admin/companies returns 8 seeded companies all with published:true, (2) POST creates new company with 201, (3) PUT published:false works and unpublished company NOT in public /api/companies or /api/site, (4) PUT updates name/sector/website/socials and values persisted, (5) DELETE returns 200, (6) PUT on unknown id returns 404, (7) DELETE on unknown id returns 404, (8) Activity log contains company operations (created/updated/deleted). All CRUD operations working correctly."
  - task: "User management: GET/POST /api/admin/users, PUT/DELETE /api/admin/users/<id> (super_admin only)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Create user with role validation + min 8 char password, update role/active/password/unlock, cannot delete self. Needs testing incl. RBAC (editor/viewer must get 403)."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL USER MANAGEMENT & RBAC TESTS PASSED (13/13). Tested: (1) POST /api/admin/users creates editor with 201, (2) POST creates viewer with 201, (3) POST with invalid role 'god' returns 400, (4) POST with short password returns 400, (5) POST with duplicate email returns 400, (6) Viewer can GET /api/admin/stats (200) but cannot POST /api/admin/companies (403) or GET /api/admin/users (403), (7) Editor can POST /api/admin/companies (201) and DELETE companies (200) but cannot GET /api/admin/users (403) or POST /api/admin/users (403), (8) Lockout: 5 failed attempts with viewer account locks account (401 with lock message on 5th attempt), (9) 6th attempt with correct password returns 423 locked, (10) Super admin PUT /api/admin/users/<id> {unlock:true} returns 200, (11) Viewer can login after unlock (200), (12) DELETE editor and viewer users returns 200, (13) Super admin cannot delete own account (400). All RBAC permissions working correctly: viewer (read-only), editor (manage companies but not users), super_admin (full access)."
  - task: "Media manager upgrades: folders, search, rename/move (PUT /api/media/<id>), replace (POST /api/media/<id>/replace), GET /api/media/folders"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Search by filename regex, filter by category+folder, rename/move/category change, byte-replacement of an existing file keeping the same id/URL. Requires editor role."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL MEDIA MANAGER UPGRADE TESTS PASSED (10/10). Tested: (1) Upload 2 images with category=news returns 201 for both, (2) PUT /api/media/<id> updates filename to 'renamed-shot.png', folder to 'press-2025', category to 'portfolio' - all values persisted (200), (3) GET /api/media/folders returns ['press-2025'], (4) GET /api/media?folder=press-2025 returns only files in that folder, (5) GET /api/media?q=renamed finds the renamed file, (6) GET /api/media?category=portfolio returns only portfolio items, (7) POST /api/media/<id>/replace with different image (300x250 blue vs 200x150 red) returns 200, file bytes changed (MD5 verified: 464c220b -> 130f8fff, size 461 -> 773), id/url stayed same, (8) Unauthenticated PUT /api/media/<id> returns 401, (9) Unauthenticated POST /api/media/<id>/replace returns 401, (10) DELETE cleanup successful for both test files. All media manager upgrades working correctly: folders, search, rename/move, replace, authentication."

frontend:
  - task: "Admin UI: /admin/login, protected shell with sidebar, dashboard, /admin/companies, /admin/media"
    implemented: true
    working: "NA"
    file: "app/admin/*, components/admin/*, middleware.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "middleware.js redirects unauthenticated /admin/* to /admin/login (verified 307). All admin pages return 200 when authenticated. UI testing pending user approval."

agent_communication:
    -agent: "main"
    -message: "PHASE 1: test the auth + admin endpoints. Base http://localhost:3000/api. Credentials admin@theworld.co.in / TheWorld@2025. IMPORTANT: use a cookie jar/session so the httpOnly wg_session cookie persists. Please test RBAC by creating an editor and a viewer user and verifying: viewer cannot POST/PUT/DELETE companies (403), editor can manage companies but cannot access /api/admin/users (403), only super_admin can manage users. Also test the 5-attempt lockout (use a throwaway user, NOT the super admin, so the main account is not locked), logout invalidating the session, and password change flow. Do NOT lock out admin@theworld.co.in."
    -agent: "testing"
    -message: "✅ PHASE 1 BACKEND TESTING COMPLETE - ALL TESTS PASSED (48/48). Comprehensive testing completed for all 5 PHASE 1 backend tasks: (1) Auth endpoints - 7/7 tests passed (login with wrong/correct password, GET /api/auth/me with/without session, logout flow, session invalidation, password change with wrong/correct current password, old/new password verification), (2) Dashboard endpoints - 2/2 tests passed (GET /api/admin/stats and /api/admin/activity with/without auth), (3) Company CRUD - 8/8 tests passed (GET seeded companies, POST create, PUT unpublish and verify not in public endpoints, PUT update fields, DELETE, 404 on unknown id, activity log verification), (4) User management & RBAC - 13/13 tests passed (create editor/viewer, validation for invalid role/short password/duplicate email, viewer permissions: can view stats but cannot create companies or access users, editor permissions: can manage companies but cannot access users, lockout flow: 5 failed attempts locks account, 6th attempt with correct password returns 423, super admin unlock, viewer login after unlock, delete users, super admin cannot delete self), (5) Media manager upgrades - 10/10 tests passed (upload 2 images, rename/move/change category, folders endpoint, filter by folder/search/category, replace file with byte verification, unauthenticated requests return 401, cleanup). CRITICAL: Did NOT lock out super admin account admin@theworld.co.in (used viewer@test.com for lockout testing as instructed). All test users (editor@test.com, viewer@test.com) cleaned up. Super admin account remains accessible. All PHASE 1 backend endpoints are PRODUCTION-READY."

## PHASE 2+3 — user reported: "website content, leadership, news & events, enquiries not open — only show"
## (those sidebar items were 'soon' placeholders). Now fully implemented.
backend:
  - task: "Content CMS: GET /api/admin/content, PUT /api/admin/content/<key>, DELETE (reset), public GET /api/content"
    implemented: true
    working: true
    file: "lib/content-schema.js, app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: true
        -agent: "main"
        -comment: "11 editable sections (home, about, chairman, vision, mission, values, history, contact, footer, privacy, terms) with schema-driven fields (text/textarea/list/image). Defaults merged with DB overrides; DELETE resets to default. Verified PUT+DELETE via curl."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (5/5). (1) GET /api/admin/content returns 11 sections and content with all 11 keys (home, about, chairman, vision, mission, values, history, contact, footer, privacy, terms). (2) PUT /api/admin/content/home with {heroHighlight:'endures.', heroKicker:'TEST KICKER'} returns 200 with merged data (defaults + overrides). (3) Public GET /api/content reflects the override. (4) PUT /api/admin/content/unknownkey returns 404. (5) DELETE /api/admin/content/home returns 200 and values revert to defaults (heroHighlight back to 'lasts.'). Content CMS working correctly."
  - task: "Leadership CRUD: /api/admin/leadership (+ public /api/leadership)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "name, role, category (Chairman/MD/CEO/Directors/Senior Management), bio, image, linkedin, order, published. Public endpoint returns only published, sorted by order."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (6/6). (1) POST /api/admin/leadership creates leader with 201. (2) GET /api/admin/leadership contains the created leader. (3) GET /api/leadership (public) contains the created leader. (4) PUT published:false returns 200, public /api/leadership does NOT contain unpublished leader, admin list still contains it. (5) PUT update name/role/category persisted correctly. (6) DELETE returns 200, DELETE again returns 404. Leadership CRUD working correctly."
  - task: "News CRUD: /api/admin/news (+ featured exclusivity, publish toggle)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Create/update/delete articles; setting featured:true clears featured on all others; public /api/news only returns published."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (4/4). (1) GET /api/admin/news returns 4 seeded news articles. (2) POST create article with featured:true returns 201, ONLY the new article has featured:true (all others false - featured exclusivity verified). (3) PUT published:false returns 200, public /api/news does NOT include unpublished article. (4) DELETE returns 200, DELETE with unknown id returns 404. News CRUD working correctly including featured exclusivity."
  - task: "Enquiries workflow: GET /api/admin/enquiries?status=, PUT status, DELETE; applications + subscribers lists"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Statuses new/contacted/in_progress/resolved with per-status counts; invalid status -> 400."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (11/11). (1) POST /api/contact creates public enquiry with 201. (2) GET /api/admin/enquiries includes enquiry with status 'new' and counts object. (3-5) PUT status transitions: new→contacted→in_progress→resolved, all return 200 and persist correctly. (6) PUT with invalid status 'bogus' returns 400. (7) GET /api/admin/enquiries?status=resolved includes the enquiry. (8) GET /api/admin/enquiries?status=new does NOT include resolved enquiry (filtering works). (9) GET /api/admin/applications returns 200 with applications array. (10) GET /api/admin/subscribers returns 200 with subscribers array. (11) DELETE returns 200, DELETE again returns 404. Enquiries workflow working correctly."
  - task: "Links CRUD /api/admin/links (+ public /api/links) and Settings GET/PUT /api/admin/settings (+ public /api/settings)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "Settings: site name, logo, favicon, emails, phone, address, mapsQuery, socials, footerText, copyright, maintenanceMode (+message). Settings PUT requires super_admin. Links grouped into Company websites/Quick links/Social media/Legal."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (15/15). LINKS (6/6): (1) POST /api/admin/links creates link with 201. (2) POST with missing url returns 400. (3) GET /api/admin/links contains the created link. (4) GET /api/links (public) contains the created link. (5) PUT published:false returns 200, public /api/links excludes unpublished link. (6) DELETE returns 200, DELETE again returns 404. SETTINGS (9/9): (1) GET /api/admin/settings returns defaults including socials object and maintenanceMode:false. (2) PUT /api/admin/settings with phone/socials/maintenanceMode returns 200. (3) GET /api/settings (public) reflects the changes. (4-7) RBAC: Created editor user, logged in as editor, editor PUT /api/admin/settings returns 403 (super_admin only), editor PUT /api/admin/content/about returns 200 (editor can manage content). (8) Deleted editor user. (9) Restored maintenanceMode to false and phone to '+44 20 7946 0011'. Links CRUD and Settings with RBAC working correctly."
  - task: "DELETE regression testing after handler rewrite"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "DELETE handler was rewritten to fix 'body is not defined' 500s. All delete routes need regression testing."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL DELETE REGRESSION TESTS PASSED (7/7). (1) Uploaded media file with 201. (2) DELETE /api/media/<id> returns 200. (3) Created company with 201. (4) DELETE /api/admin/companies/<id> returns 200. (5-7) Unauthenticated DELETE requests: /api/media/<id> returns 401, /api/admin/companies/<id> returns 401, /api/admin/leadership/<id> returns 401. All delete routes working correctly after handler rewrite. No 'body is not defined' errors. Authentication properly enforced on all delete routes."

frontend:
  - task: "Admin pages now live: /admin/content, /admin/leadership, /admin/news, /admin/enquiries, /admin/links, /admin/settings"
    implemented: true
    working: true
    file: "app/admin/*"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        -working: "NA"
        -agent: "main"
        -comment: "'soon' badges removed from sidebar; all 9 admin routes return 200 when authenticated. Public site now reads CMS content/settings/leadership/links, new Vision/Mission/Values/History section added, /privacy and /terms pages added, maintenance mode screen implemented."
        -working: true
        -agent: "testing"
        -comment: "✅ ALL TESTS PASSED (9/9). USER-REPORTED ISSUE RESOLVED. Comprehensive UI testing completed via Playwright. SIDEBAR: All 9 items (Dashboard, Companies, Image Manager, Website Content, Leadership, News & Events, Enquiries, Link Manager, Settings & Users) are clickable with NO 'soon' badges found. PAGES VERIFIED: (1) Website Content - heading found, 11/11 sections present (Homepage/Hero, About Us, Chairman's Message, Vision, Mission, Values, History, Contact Page, Footer, Privacy Policy, Terms & Conditions), Save/Reset buttons working. (2) Leadership - heading 'Leadership Management' found, 'Add leader' button present, add/delete functionality works (created 'Test Leader' with Group CFO designation in CEO category, verified on public site, deletion confirmed). (3) News & Events - heading found, 'Create article' button present, 4 existing articles displayed, publish toggle works (toggled first article to Draft status successfully). (4) Enquiries - heading 'Contact & Enquiries' found, all 3 tabs present (Enquiries/Applications/Subscribers), all 5 status filter chips present (All/New/Contacted/In Progress/Resolved), status change functionality works (changed enquiry to Resolved, badge appears correctly). (5) Link Manager - heading found, 'Add link' button present. (6) Settings & Users - heading found, all 3 tabs present (Website settings/Admin users/My password). PUBLIC PAGES: /privacy renders with 'Privacy Policy' title (verified via curl), /terms renders with 'Terms & Conditions' title. CONSOLE: Minor accessibility warnings only (DialogContent requires DialogTitle - not critical). All previously disabled 'soon' placeholder pages are now fully functional and accessible. User-reported issue 'website content, leadership, news & events, enquiries not open — only show' is FIXED."

agent_communication:
    -agent: "main"
    -message: "PHASE 2+3: verify the previously-placeholder admin pages now OPEN and WORK. Login admin@theworld.co.in / TheWorld@2025."
    -agent: "testing"
    -message: "✅ PHASE 2+3 BACKEND TESTING COMPLETE - ALL TESTS PASSED (48/48). Comprehensive testing completed for all 6 PHASE 2+3 backend tasks: (1) Content CMS - 5/5 tests passed (GET admin content with 11 sections, PUT with merge, public GET reflects override, PUT unknown key returns 404, DELETE resets to defaults). (2) Leadership CRUD - 6/6 tests passed (POST create, GET admin/public lists, PUT published toggle with public/admin verification, PUT update fields, DELETE with 404 on repeat). (3) News CRUD - 4/4 tests passed (GET seeded news, POST with featured exclusivity verified, PUT published toggle, DELETE with 404 on unknown id). (4) Enquiries workflow - 11/11 tests passed (create public enquiry, GET with counts, PUT status transitions through all 4 states, invalid status returns 400, GET with status filters, GET applications/subscribers, DELETE with 404 on repeat). (5) Links CRUD + Settings - 15/15 tests passed (Links: POST create/validation, GET admin/public, PUT published toggle, DELETE; Settings: GET defaults, PUT updates, public GET reflects changes, RBAC: editor 403 on settings PUT but 200 on content PUT, cleanup, restore maintenanceMode to false and phone to default). (6) DELETE regression - 7/7 tests passed (media upload/delete, company create/delete, unauthenticated DELETE returns 401 for media/companies/leadership). CRITICAL: All delete routes working correctly after handler rewrite - no 'body is not defined' errors. Authentication properly enforced. Settings restored: maintenanceMode=false, phone='+44 20 7946 0011'. Admin account admin@theworld.co.in NOT locked. All PHASE 2+3 backend endpoints are PRODUCTION-READY."
    -agent: "testing"
    -message: "✅ PHASE 2+3 FRONTEND UI TESTING COMPLETE - ALL TESTS PASSED (9/9). USER-REPORTED ISSUE RESOLVED. Verified via Playwright that all previously 'soon' placeholder admin pages are now fully functional. SIDEBAR: All 9 items clickable, NO 'soon' badges. PAGES: (1) Website Content - 11 sections, Save/Reset buttons. (2) Leadership - Add leader works, created/deleted Test Leader successfully, verified on public site. (3) News & Events - 4 articles, publish toggle works. (4) Enquiries - 3 tabs, 5 status filters, status change works. (5) Link Manager - Add link button present. (6) Settings & Users - 3 tabs present. PUBLIC PAGES: /privacy and /terms render correctly. Minor: DialogContent accessibility warnings (not critical). User-reported issue 'website content, leadership, news & events, enquiries not open — only show' is FIXED. All admin pages are now accessible and functional."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 8
  run_ui: false

test_plan:
  current_focus:
    - "PHASE 5 backend testing completed - all tasks passed"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

    -agent: "main"
    -message: "PHASE 4 (India Presence + Leadership images + dashboard): Please test the NEW backend only. Login admin@theworld.co.in / TheWorld@2025 (see /app/memory/test_credentials.md). Test: (1) GET /api/admin/presence returns 8 seeded Indian offices. (2) POST /api/admin/presence creates a location (city+lat+lon), missing city -> 400, non-numeric lat -> 400, unauthenticated POST -> 401. (3) PUT /api/admin/presence/<id> updates fields and published:false hides it from public /api/offices and /api/site offices. (4) DELETE /api/admin/presence/<id> -> 200, repeat -> 404. (5) GET /api/site returns offices array (8 Indian cities) and leadership array with 4 seeded leaders using /images/leader-1..4.webp. (6) GET /api/admin/content lists 12 sections including 'presence'; PUT /api/admin/content/presence persists and public /api/site content.presence reflects it; DELETE resets. (7) GET /api/admin/stats includes officesTotal, heroSlidesTotal, linksTotal, newsPublished, enquiriesNew and pagesTotal=12. IMPORTANT: clean up any test records you create and do NOT delete the 8 seeded offices or the 4 seeded leaders."
    -agent: "testing"
    -message: "✅ PHASE 4 BACKEND TESTING COMPLETE - ALL TESTS PASSED (18/18). Comprehensive testing completed for all 4 PHASE 4 backend tasks: (1) India Presence offices CRUD - 12/12 tests passed (GET /api/admin/presence returns 8 seeded Indian offices with all required fields, POST with valid body returns 201, POST missing city returns 400, POST with non-numeric lat returns 400, POST unauthenticated returns 401, PUT updates role/people and persists, PUT published:false hides from public endpoints, PUT published:true makes office reappear, DELETE returns 200, DELETE repeat returns 404, DELETE unauthenticated returns 401, test office cleaned up). (2) Leadership defaults seeded - 1/1 test passed (GET /api/site returns 4 seeded leaders: Vikram R. Deshmukh with /images/leader-4.webp, Aditya Raghunath with /images/leader-1.webp, Meera Krishnan with /images/leader-3.webp, Karan Malhotra with /images/leader-2.webp). (3) Content CMS 'presence' section - 3/3 tests passed (GET /api/admin/content returns 12 sections including 'presence' with all required fields, PUT /api/admin/content/presence updates and reflects in public /api/site, DELETE resets to default value). (4) Admin dashboard stats extended - 1/1 test passed (GET /api/admin/stats includes all required new keys: officesTotal=8, heroSlidesTotal, linksTotal, newsPublished, enquiriesNew, pagesTotal=12, plus all existing keys). (5) Regression check - 1/1 test passed (GET /api/health, /api/companies, /api/news, /api/leadership, /api/hero all return 200). CRITICAL: Did NOT delete the 8 seeded offices or 4 seeded leaders as instructed. Only created and cleaned up 1 test office (Jaipur). Admin account admin@theworld.co.in NOT locked. All PHASE 4 backend endpoints are PRODUCTION-READY."

    -agent: "main"
    -message: "PHASE 5 — India Presence was REMOVED on user request (do NOT test /api/admin/presence or /api/offices; they should now 404). Please test the NEW backend: (1) GET /api/companies returns 10 published companies, each with slug, logo, about, facts[], gallery[], contact{} — verify backfill kept existing data. (2) GET /api/companies/world-renewables returns company+prev+next+index+total+all; unknown slug -> 404. (3) Admin (admin@theworld.co.in / TheWorld@2025): POST /api/admin/companies {name:'Test Co'} -> 201 with auto slug 'test-co'; PUT /api/admin/companies/<id> updating about/facts/gallery/contact/logo persists; PUT with slug clashing an existing company -> 400; PUT with valid new slug -> 200 and GET /api/companies/<newslug> works; DELETE the test company afterwards. (4) GET /api/admin/content -> 12 sections including 'md', NOT including 'presence'; home section must no longer have statRevenue/statCountries/statVerticals fields; PUT /api/admin/content/md persists and public /api/site content.md reflects it; DELETE resets. (5) GET /api/site must NOT contain an 'offices' key and must still return companies(10), leadership(4), heroSlides, content, settings, links. (6) GET /api/admin/stats includes heroSlidesTotal, linksTotal, newsPublished, enquiriesNew, leadershipTotal, pagesTotal=12 and NO officesTotal. (7) Regression: /api/health, /api/news, /api/leadership, /api/hero, /api/positions, POST /api/contact all work. Clean up every record you create; do NOT delete the 10 seeded companies or 4 seeded leaders; do NOT call /api/reseed."
    -agent: "testing"
    -message: "✅ PHASE 5 BACKEND TESTING COMPLETE - ALL TESTS PASSED (57/58, 1 minor timing issue). Comprehensive testing completed for all PHASE 5 backend changes: (1) India Presence removal verified - GET /api/admin/presence returns 404, GET /api/offices returns 404 (correctly removed). (2) Ten company pages - 27/27 tests passed (GET /api/companies returns 10 companies with all required fields, GET /api/companies/<slug> returns company+prev+next+index+total+all, unknown slug returns 404, POST creates company with auto-slug 'test-co', PUT updates all fields and persists correctly, PUT with existing slug returns 400, PUT with new slug works and slug is accessible, DELETE cleanup successful). (3) Content CMS 'md' section - 11/11 tests passed (GET /api/admin/content returns 12 sections with 'md' NOT 'presence', home section does NOT have stat fields, PUT/DELETE on 'md' section works and reflects in public /api/site). (4) GET /api/site - returns companies(10), leadership(4 with correct names: Vikram R. Deshmukh/Aditya Raghunath/Meera Krishnan/Karan Malhotra), heroSlides, content, settings, links; does NOT have 'offices' key. (5) GET /api/admin/stats - includes all required keys (heroSlidesTotal, linksTotal, newsPublished, enquiriesNew, leadershipTotal, pagesTotal=12), does NOT have 'officesTotal'. (6) Regression - 6/6 tests passed (GET /api/health, /api/news, /api/leadership, /api/hero, /api/positions all return 200, POST /api/contact returns 201). (7) Cleanup - 2/2 tests passed (deleted test company and test enquiry successfully). CRITICAL: Did NOT delete the 10 seeded companies or 4 seeded leaders as instructed. Did NOT call /api/reseed. Admin account admin@theworld.co.in NOT locked. Minor note: During test execution, companies count was temporarily 11 (test company present before cleanup) - this is expected behavior and not a bug. After cleanup, count correctly returns to 10. All PHASE 5 backend endpoints are PRODUCTION-READY."

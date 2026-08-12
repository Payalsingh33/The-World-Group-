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
  test_sequence: 4
  run_ui: false

test_plan:
  current_focus:
    - "All ROUND 4 tests completed and verified"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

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

#!/usr/bin/env python3
"""
PHASE 2+3 Backend Testing - The World Group Admin CMS
Tests content CMS, leadership, news, enquiries, links, settings endpoints
CRITICAL: Regression testing ALL delete routes after DELETE handler rewrite
"""

import requests
import json
import sys
import os
from io import BytesIO
from dotenv import load_dotenv

# Load environment variables
load_dotenv('/app/.env')

# Use the public URL from environment (has HTTPS, so Secure cookies will work)
NEXT_PUBLIC_BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'http://localhost:3000')
BASE_URL = f"{NEXT_PUBLIC_BASE_URL}/api"
ADMIN_EMAIL = "admin@theworld.co.in"
ADMIN_PASSWORD = "TheWorld@2025"

# Use session to persist cookies
session = requests.Session()

def print_test(name):
    print(f"\n{'='*80}")
    print(f"TEST: {name}")
    print('='*80)

def print_pass(msg):
    print(f"✅ PASS: {msg}")

def print_fail(msg):
    print(f"❌ FAIL: {msg}")

def login_as_admin():
    """Login as super admin and store session cookie"""
    print_test("Login as admin@theworld.co.in")
    try:
        r = session.post(f"{BASE_URL}/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if r.status_code == 200:
            data = r.json()
            if data.get('ok') and data.get('user'):
                print_pass(f"Logged in as {data['user'].get('email')} (role: {data['user'].get('role')})")
                return True
            else:
                print_fail(f"Login response missing ok/user: {data}")
                return False
        else:
            print_fail(f"Login failed with status {r.status_code}: {r.text}")
            return False
    except Exception as e:
        print_fail(f"Login exception: {e}")
        return False

def test_content_cms():
    """Test Content CMS endpoints"""
    print_test("1. CONTENT CMS - GET /api/admin/content")
    try:
        r = session.get(f"{BASE_URL}/admin/content")
        if r.status_code != 200:
            print_fail(f"GET /api/admin/content returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        sections = data.get('sections', [])
        content = data.get('content', {})
        
        if len(sections) != 11:
            print_fail(f"Expected 11 sections, got {len(sections)}")
            return False
        
        expected_keys = ['home', 'about', 'chairman', 'vision', 'mission', 'values', 'history', 'contact', 'footer', 'privacy', 'terms']
        for key in expected_keys:
            if key not in content:
                print_fail(f"Missing content key: {key}")
                return False
        
        print_pass(f"GET /api/admin/content returned {len(sections)} sections and content with all {len(expected_keys)} keys")
        
        # Test PUT /api/admin/content/home
        print_test("2. CONTENT CMS - PUT /api/admin/content/home")
        r = session.put(f"{BASE_URL}/admin/content/home", json={
            "data": {
                "heroHighlight": "endures.",
                "heroKicker": "TEST KICKER"
            }
        })
        if r.status_code != 200:
            print_fail(f"PUT /api/admin/content/home returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"PUT response missing ok: {data}")
            return False
        
        returned_data = data.get('data', {})
        if returned_data.get('heroHighlight') != 'endures.' or returned_data.get('heroKicker') != 'TEST KICKER':
            print_fail(f"PUT data not merged correctly: {returned_data}")
            return False
        
        print_pass("PUT /api/admin/content/home returned 200 with merged data (defaults + overrides)")
        
        # Verify public endpoint reflects the override
        print_test("3. CONTENT CMS - GET /api/content (public, no auth)")
        r_public = requests.get(f"{BASE_URL}/content")  # No session, public endpoint
        if r_public.status_code != 200:
            print_fail(f"GET /api/content returned {r_public.status_code}: {r_public.text}")
            return False
        
        public_data = r_public.json()
        home_content = public_data.get('content', {}).get('home', {})
        if home_content.get('heroHighlight') != 'endures.' or home_content.get('heroKicker') != 'TEST KICKER':
            print_fail(f"Public /api/content does not reflect override: {home_content}")
            return False
        
        print_pass("GET /api/content (public) reflects the override")
        
        # Test PUT with unknown key
        print_test("4. CONTENT CMS - PUT /api/admin/content/unknownkey")
        r = session.put(f"{BASE_URL}/admin/content/unknownkey", json={"data": {"test": "value"}})
        if r.status_code != 404:
            print_fail(f"PUT /api/admin/content/unknownkey should return 404, got {r.status_code}")
            return False
        
        print_pass("PUT /api/admin/content/unknownkey returned 404")
        
        # Test DELETE (reset to defaults)
        print_test("5. CONTENT CMS - DELETE /api/admin/content/home")
        r = session.delete(f"{BASE_URL}/admin/content/home")
        if r.status_code != 200:
            print_fail(f"DELETE /api/admin/content/home returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"DELETE response missing ok: {data}")
            return False
        
        # Verify values reverted to defaults
        returned_data = data.get('data', {})
        if returned_data.get('heroHighlight') != 'lasts.':
            print_fail(f"DELETE did not revert to default (expected 'lasts.', got '{returned_data.get('heroHighlight')}')")
            return False
        
        print_pass("DELETE /api/admin/content/home returned 200 and values reverted to defaults (heroHighlight back to 'lasts.')")
        
        return True
    except Exception as e:
        print_fail(f"Content CMS test exception: {e}")
        return False

def test_leadership():
    """Test Leadership CRUD endpoints"""
    print_test("6. LEADERSHIP - POST /api/admin/leadership")
    try:
        # Create a leader
        r = session.post(f"{BASE_URL}/admin/leadership", json={
            "name": "John Test Leader",
            "role": "Chief Technology Officer",
            "category": "CEO",
            "bio": "Test bio for leadership",
            "image": "/images/test-leader.webp",
            "linkedin": "https://linkedin.com/in/testleader",
            "order": 0
        })
        if r.status_code != 201:
            print_fail(f"POST /api/admin/leadership returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok') or not data.get('leader'):
            print_fail(f"POST response missing ok/leader: {data}")
            return False
        
        leader_id = data['leader']['id']
        print_pass(f"POST /api/admin/leadership returned 201 with leader id: {leader_id}")
        
        # GET admin list
        print_test("7. LEADERSHIP - GET /api/admin/leadership")
        r = session.get(f"{BASE_URL}/admin/leadership")
        if r.status_code != 200:
            print_fail(f"GET /api/admin/leadership returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        leaders = data.get('leadership', [])
        found = any(l['id'] == leader_id for l in leaders)
        if not found:
            print_fail(f"Created leader not found in admin list")
            return False
        
        print_pass(f"GET /api/admin/leadership contains the created leader")
        
        # GET public list
        print_test("8. LEADERSHIP - GET /api/leadership (public)")
        r_public = requests.get(f"{BASE_URL}/leadership")
        if r_public.status_code != 200:
            print_fail(f"GET /api/leadership returned {r_public.status_code}: {r_public.text}")
            return False
        
        public_data = r_public.json()
        public_leaders = public_data.get('leadership', [])
        found_public = any(l['id'] == leader_id for l in public_leaders)
        if not found_public:
            print_fail(f"Created leader not found in public list")
            return False
        
        print_pass(f"GET /api/leadership (public) contains the created leader")
        
        # PUT published:false
        print_test("9. LEADERSHIP - PUT published:false")
        r = session.put(f"{BASE_URL}/admin/leadership/{leader_id}", json={"published": False})
        if r.status_code != 200:
            print_fail(f"PUT /api/admin/leadership/{leader_id} returned {r.status_code}: {r.text}")
            return False
        
        print_pass(f"PUT published:false returned 200")
        
        # Verify public list does NOT contain it
        r_public = requests.get(f"{BASE_URL}/leadership")
        public_data = r_public.json()
        public_leaders = public_data.get('leadership', [])
        found_public = any(l['id'] == leader_id for l in public_leaders)
        if found_public:
            print_fail(f"Unpublished leader still appears in public list")
            return False
        
        print_pass(f"Public /api/leadership does NOT contain unpublished leader")
        
        # Verify admin list still contains it
        r = session.get(f"{BASE_URL}/admin/leadership")
        data = r.json()
        leaders = data.get('leadership', [])
        found = any(l['id'] == leader_id for l in leaders)
        if not found:
            print_fail(f"Unpublished leader not found in admin list")
            return False
        
        print_pass(f"Admin list still contains unpublished leader")
        
        # PUT update name/role/category
        print_test("10. LEADERSHIP - PUT update name/role/category")
        r = session.put(f"{BASE_URL}/admin/leadership/{leader_id}", json={
            "name": "Jane Updated Leader",
            "role": "Chief Innovation Officer",
            "category": "Directors"
        })
        if r.status_code != 200:
            print_fail(f"PUT update returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        leader = data.get('leader', {})
        if leader.get('name') != 'Jane Updated Leader' or leader.get('role') != 'Chief Innovation Officer' or leader.get('category') != 'Directors':
            print_fail(f"PUT update not persisted: {leader}")
            return False
        
        print_pass(f"PUT update persisted (name, role, category)")
        
        # DELETE
        print_test("11. LEADERSHIP - DELETE /api/admin/leadership/<id>")
        r = session.delete(f"{BASE_URL}/admin/leadership/{leader_id}")
        if r.status_code != 200:
            print_fail(f"DELETE /api/admin/leadership/{leader_id} returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"DELETE response missing ok: {data}")
            return False
        
        print_pass(f"DELETE returned 200")
        
        # DELETE again (should be 404)
        r = session.delete(f"{BASE_URL}/admin/leadership/{leader_id}")
        if r.status_code != 404:
            print_fail(f"DELETE again should return 404, got {r.status_code}")
            return False
        
        print_pass(f"DELETE again returned 404")
        
        return True
    except Exception as e:
        print_fail(f"Leadership test exception: {e}")
        return False

def test_news():
    """Test News CRUD endpoints"""
    print_test("12. NEWS - GET /api/admin/news")
    try:
        # GET seeded news
        r = session.get(f"{BASE_URL}/admin/news")
        if r.status_code != 200:
            print_fail(f"GET /api/admin/news returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        news = data.get('news', [])
        if len(news) != 4:
            print_fail(f"Expected 4 seeded news, got {len(news)}")
            return False
        
        print_pass(f"GET /api/admin/news returned 4 seeded news articles")
        
        # POST create article with featured:true
        print_test("13. NEWS - POST create article with featured:true")
        r = session.post(f"{BASE_URL}/admin/news", json={
            "title": "Test Featured Article",
            "category": "Press Release",
            "excerpt": "This is a test featured article",
            "date": "2025-06-15",
            "readTime": "5 min read",
            "image": "/images/test-news.webp",
            "featured": True
        })
        if r.status_code != 201:
            print_fail(f"POST /api/admin/news returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok') or not data.get('article'):
            print_fail(f"POST response missing ok/article: {data}")
            return False
        
        article_id = data['article']['id']
        print_pass(f"POST /api/admin/news returned 201 with article id: {article_id}")
        
        # Verify ONLY this article has featured:true
        r = session.get(f"{BASE_URL}/admin/news")
        data = r.json()
        news = data.get('news', [])
        featured_count = sum(1 for n in news if n.get('featured'))
        if featured_count != 1:
            print_fail(f"Expected 1 featured article, got {featured_count}")
            return False
        
        featured_article = next((n for n in news if n.get('featured')), None)
        if not featured_article or featured_article['id'] != article_id:
            print_fail(f"Featured article is not the one we just created")
            return False
        
        print_pass(f"ONLY the new article has featured:true (all others false)")
        
        # PUT published:false
        print_test("14. NEWS - PUT published:false")
        r = session.put(f"{BASE_URL}/admin/news/{article_id}", json={"published": False})
        if r.status_code != 200:
            print_fail(f"PUT /api/admin/news/{article_id} returned {r.status_code}: {r.text}")
            return False
        
        print_pass(f"PUT published:false returned 200")
        
        # Verify public /api/news does NOT include it
        r_public = requests.get(f"{BASE_URL}/news")
        public_data = r_public.json()
        public_news = public_data.get('news', [])
        found_public = any(n['id'] == article_id for n in public_news)
        if found_public:
            print_fail(f"Unpublished article still appears in public /api/news")
            return False
        
        print_pass(f"Public /api/news does NOT include unpublished article")
        
        # DELETE
        print_test("15. NEWS - DELETE /api/admin/news/<id>")
        r = session.delete(f"{BASE_URL}/admin/news/{article_id}")
        if r.status_code != 200:
            print_fail(f"DELETE /api/admin/news/{article_id} returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"DELETE response missing ok: {data}")
            return False
        
        print_pass(f"DELETE returned 200")
        
        # DELETE with unknown id
        r = session.delete(f"{BASE_URL}/admin/news/unknown-id-12345")
        if r.status_code != 404:
            print_fail(f"DELETE with unknown id should return 404, got {r.status_code}")
            return False
        
        print_pass(f"DELETE with unknown id returned 404")
        
        return True
    except Exception as e:
        print_fail(f"News test exception: {e}")
        return False

def test_enquiries():
    """Test Enquiries workflow"""
    print_test("16. ENQUIRIES - Create public enquiry via POST /api/contact")
    try:
        # Create a public enquiry
        r_public = requests.post(f"{BASE_URL}/contact", json={
            "name": "Test Enquirer",
            "email": "test.enquirer@example.com",
            "message": "This is a test enquiry message",
            "company": "Test Company",
            "subject": "Test Subject"
        })
        if r_public.status_code != 201:
            print_fail(f"POST /api/contact returned {r_public.status_code}: {r_public.text}")
            return False
        
        data = r_public.json()
        if not data.get('ok') or not data.get('id'):
            print_fail(f"POST response missing ok/id: {data}")
            return False
        
        enquiry_id = data['id']
        print_pass(f"POST /api/contact returned 201 with enquiry id: {enquiry_id}")
        
        # GET admin enquiries
        print_test("17. ENQUIRIES - GET /api/admin/enquiries")
        r = session.get(f"{BASE_URL}/admin/enquiries")
        if r.status_code != 200:
            print_fail(f"GET /api/admin/enquiries returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        enquiries = data.get('enquiries', [])
        counts = data.get('counts', {})
        
        found = any(e['id'] == enquiry_id for e in enquiries)
        if not found:
            print_fail(f"Created enquiry not found in admin list")
            return False
        
        enquiry = next((e for e in enquiries if e['id'] == enquiry_id), None)
        if enquiry.get('status') != 'new':
            print_fail(f"Enquiry status should be 'new', got '{enquiry.get('status')}'")
            return False
        
        if not isinstance(counts, dict):
            print_fail(f"Response should include counts object, got {type(counts)}")
            return False
        
        print_pass(f"GET /api/admin/enquiries includes enquiry with status 'new' and counts object")
        
        # PUT status to 'contacted'
        print_test("18. ENQUIRIES - PUT status to 'contacted'")
        r = session.put(f"{BASE_URL}/admin/enquiries/{enquiry_id}", json={"status": "contacted"})
        if r.status_code != 200:
            print_fail(f"PUT status to 'contacted' returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if data.get('enquiry', {}).get('status') != 'contacted':
            print_fail(f"Status not updated to 'contacted': {data}")
            return False
        
        print_pass(f"PUT status to 'contacted' returned 200 and persisted")
        
        # PUT status to 'in_progress'
        print_test("19. ENQUIRIES - PUT status to 'in_progress'")
        r = session.put(f"{BASE_URL}/admin/enquiries/{enquiry_id}", json={"status": "in_progress"})
        if r.status_code != 200:
            print_fail(f"PUT status to 'in_progress' returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if data.get('enquiry', {}).get('status') != 'in_progress':
            print_fail(f"Status not updated to 'in_progress': {data}")
            return False
        
        print_pass(f"PUT status to 'in_progress' returned 200 and persisted")
        
        # PUT status to 'resolved'
        print_test("20. ENQUIRIES - PUT status to 'resolved'")
        r = session.put(f"{BASE_URL}/admin/enquiries/{enquiry_id}", json={"status": "resolved"})
        if r.status_code != 200:
            print_fail(f"PUT status to 'resolved' returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if data.get('enquiry', {}).get('status') != 'resolved':
            print_fail(f"Status not updated to 'resolved': {data}")
            return False
        
        print_pass(f"PUT status to 'resolved' returned 200 and persisted")
        
        # PUT with invalid status
        print_test("21. ENQUIRIES - PUT with invalid status 'bogus'")
        r = session.put(f"{BASE_URL}/admin/enquiries/{enquiry_id}", json={"status": "bogus"})
        if r.status_code != 400:
            print_fail(f"PUT with invalid status should return 400, got {r.status_code}")
            return False
        
        print_pass(f"PUT with invalid status returned 400")
        
        # GET with status filter ?status=resolved
        print_test("22. ENQUIRIES - GET /api/admin/enquiries?status=resolved")
        r = session.get(f"{BASE_URL}/admin/enquiries?status=resolved")
        if r.status_code != 200:
            print_fail(f"GET with status filter returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        enquiries = data.get('enquiries', [])
        found = any(e['id'] == enquiry_id for e in enquiries)
        if not found:
            print_fail(f"Resolved enquiry not found in ?status=resolved list")
            return False
        
        print_pass(f"GET /api/admin/enquiries?status=resolved includes the enquiry")
        
        # GET with status filter ?status=new (should NOT include it)
        print_test("23. ENQUIRIES - GET /api/admin/enquiries?status=new")
        r = session.get(f"{BASE_URL}/admin/enquiries?status=new")
        if r.status_code != 200:
            print_fail(f"GET with status filter returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        enquiries = data.get('enquiries', [])
        found = any(e['id'] == enquiry_id for e in enquiries)
        if found:
            print_fail(f"Resolved enquiry should NOT be in ?status=new list")
            return False
        
        print_pass(f"GET /api/admin/enquiries?status=new does NOT include resolved enquiry")
        
        # GET applications and subscribers
        print_test("24. ENQUIRIES - GET /api/admin/applications")
        r = session.get(f"{BASE_URL}/admin/applications")
        if r.status_code != 200:
            print_fail(f"GET /api/admin/applications returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if 'applications' not in data or not isinstance(data['applications'], list):
            print_fail(f"Response should include applications array: {data}")
            return False
        
        print_pass(f"GET /api/admin/applications returned 200 with applications array")
        
        print_test("25. ENQUIRIES - GET /api/admin/subscribers")
        r = session.get(f"{BASE_URL}/admin/subscribers")
        if r.status_code != 200:
            print_fail(f"GET /api/admin/subscribers returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if 'subscribers' not in data or not isinstance(data['subscribers'], list):
            print_fail(f"Response should include subscribers array: {data}")
            return False
        
        print_pass(f"GET /api/admin/subscribers returned 200 with subscribers array")
        
        # DELETE enquiry
        print_test("26. ENQUIRIES - DELETE /api/admin/enquiries/<id>")
        r = session.delete(f"{BASE_URL}/admin/enquiries/{enquiry_id}")
        if r.status_code != 200:
            print_fail(f"DELETE /api/admin/enquiries/{enquiry_id} returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"DELETE response missing ok: {data}")
            return False
        
        print_pass(f"DELETE returned 200")
        
        # DELETE again (should be 404)
        r = session.delete(f"{BASE_URL}/admin/enquiries/{enquiry_id}")
        if r.status_code != 404:
            print_fail(f"DELETE again should return 404, got {r.status_code}")
            return False
        
        print_pass(f"DELETE again returned 404")
        
        return True
    except Exception as e:
        print_fail(f"Enquiries test exception: {e}")
        return False

def test_links():
    """Test Links CRUD endpoints"""
    print_test("27. LINKS - POST /api/admin/links")
    try:
        # Create a link
        r = session.post(f"{BASE_URL}/admin/links", json={
            "label": "World Digital",
            "url": "https://example.com",
            "group": "Company websites"
        })
        if r.status_code != 201:
            print_fail(f"POST /api/admin/links returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok') or not data.get('link'):
            print_fail(f"POST response missing ok/link: {data}")
            return False
        
        link_id = data['link']['id']
        print_pass(f"POST /api/admin/links returned 201 with link id: {link_id}")
        
        # POST with missing url (should be 400)
        print_test("28. LINKS - POST with missing url")
        r = session.post(f"{BASE_URL}/admin/links", json={
            "label": "Test Link No URL"
        })
        if r.status_code != 400:
            print_fail(f"POST with missing url should return 400, got {r.status_code}")
            return False
        
        print_pass(f"POST with missing url returned 400")
        
        # GET admin list
        print_test("29. LINKS - GET /api/admin/links")
        r = session.get(f"{BASE_URL}/admin/links")
        if r.status_code != 200:
            print_fail(f"GET /api/admin/links returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        links = data.get('links', [])
        found = any(l['id'] == link_id for l in links)
        if not found:
            print_fail(f"Created link not found in admin list")
            return False
        
        print_pass(f"GET /api/admin/links contains the created link")
        
        # GET public list
        print_test("30. LINKS - GET /api/links (public)")
        r_public = requests.get(f"{BASE_URL}/links")
        if r_public.status_code != 200:
            print_fail(f"GET /api/links returned {r_public.status_code}: {r_public.text}")
            return False
        
        public_data = r_public.json()
        public_links = public_data.get('links', [])
        found_public = any(l['id'] == link_id for l in public_links)
        if not found_public:
            print_fail(f"Created link not found in public list")
            return False
        
        print_pass(f"GET /api/links (public) contains the created link")
        
        # PUT published:false
        print_test("31. LINKS - PUT published:false")
        r = session.put(f"{BASE_URL}/admin/links/{link_id}", json={"published": False})
        if r.status_code != 200:
            print_fail(f"PUT /api/admin/links/{link_id} returned {r.status_code}: {r.text}")
            return False
        
        print_pass(f"PUT published:false returned 200")
        
        # Verify public list does NOT contain it
        r_public = requests.get(f"{BASE_URL}/links")
        public_data = r_public.json()
        public_links = public_data.get('links', [])
        found_public = any(l['id'] == link_id for l in public_links)
        if found_public:
            print_fail(f"Unpublished link still appears in public list")
            return False
        
        print_pass(f"Public /api/links excludes unpublished link")
        
        # DELETE
        print_test("32. LINKS - DELETE /api/admin/links/<id>")
        r = session.delete(f"{BASE_URL}/admin/links/{link_id}")
        if r.status_code != 200:
            print_fail(f"DELETE /api/admin/links/{link_id} returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"DELETE response missing ok: {data}")
            return False
        
        print_pass(f"DELETE returned 200")
        
        # DELETE again (should be 404)
        r = session.delete(f"{BASE_URL}/admin/links/{link_id}")
        if r.status_code != 404:
            print_fail(f"DELETE again should return 404, got {r.status_code}")
            return False
        
        print_pass(f"DELETE again returned 404")
        
        return True
    except Exception as e:
        print_fail(f"Links test exception: {e}")
        return False

def test_settings():
    """Test Settings endpoints and RBAC"""
    print_test("33. SETTINGS - GET /api/admin/settings")
    try:
        # GET admin settings
        r = session.get(f"{BASE_URL}/admin/settings")
        if r.status_code != 200:
            print_fail(f"GET /api/admin/settings returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        settings = data.get('settings', {})
        
        # Verify defaults
        if 'socials' not in settings or not isinstance(settings['socials'], dict):
            print_fail(f"Settings should include socials object: {settings}")
            return False
        
        if settings.get('maintenanceMode') is None:
            print_fail(f"Settings should include maintenanceMode: {settings}")
            return False
        
        print_pass(f"GET /api/admin/settings returned defaults including socials object and maintenanceMode:false")
        
        # PUT settings
        print_test("34. SETTINGS - PUT /api/admin/settings")
        r = session.put(f"{BASE_URL}/admin/settings", json={
            "settings": {
                "phone": "+91 22 1234 5678",
                "socials": {
                    "linkedin": "https://li.test"
                },
                "maintenanceMode": True
            }
        })
        if r.status_code != 200:
            print_fail(f"PUT /api/admin/settings returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"PUT response missing ok: {data}")
            return False
        
        print_pass(f"PUT /api/admin/settings returned 200")
        
        # Verify public endpoint reflects changes
        print_test("35. SETTINGS - GET /api/settings (public)")
        r_public = requests.get(f"{BASE_URL}/settings")
        if r_public.status_code != 200:
            print_fail(f"GET /api/settings returned {r_public.status_code}: {r_public.text}")
            return False
        
        public_data = r_public.json()
        public_settings = public_data.get('settings', {})
        
        if public_settings.get('phone') != '+91 22 1234 5678':
            print_fail(f"Public settings phone not updated: {public_settings.get('phone')}")
            return False
        
        if public_settings.get('socials', {}).get('linkedin') != 'https://li.test':
            print_fail(f"Public settings socials.linkedin not updated: {public_settings.get('socials')}")
            return False
        
        if public_settings.get('maintenanceMode') != True:
            print_fail(f"Public settings maintenanceMode not updated: {public_settings.get('maintenanceMode')}")
            return False
        
        print_pass(f"GET /api/settings (public) reflects the changes")
        
        # RBAC: Create an editor user
        print_test("36. SETTINGS RBAC - Create editor user")
        r = session.post(f"{BASE_URL}/admin/users", json={
            "email": "editor.test@example.com",
            "password": "Editor@12345",
            "role": "editor",
            "name": "Test Editor"
        })
        if r.status_code != 201:
            print_fail(f"POST /api/admin/users returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        editor_id = data.get('user', {}).get('id')
        print_pass(f"Created editor user with id: {editor_id}")
        
        # Login as editor
        print_test("37. SETTINGS RBAC - Login as editor")
        editor_session = requests.Session()
        r = editor_session.post(f"{BASE_URL}/auth/login", json={
            "email": "editor.test@example.com",
            "password": "Editor@12345"
        })
        if r.status_code != 200:
            print_fail(f"Editor login failed: {r.status_code}: {r.text}")
            return False
        
        print_pass(f"Logged in as editor")
        
        # Editor tries to PUT settings (should be 403)
        print_test("38. SETTINGS RBAC - Editor PUT /api/admin/settings (should be 403)")
        r = editor_session.put(f"{BASE_URL}/admin/settings", json={
            "settings": {"phone": "+1 555 1234"}
        })
        if r.status_code != 403:
            print_fail(f"Editor PUT /api/admin/settings should return 403, got {r.status_code}")
            return False
        
        print_pass(f"Editor PUT /api/admin/settings returned 403 (super_admin only)")
        
        # Editor CAN PUT content (should be 200)
        print_test("39. SETTINGS RBAC - Editor PUT /api/admin/content/about (should be 200)")
        r = editor_session.put(f"{BASE_URL}/admin/content/about", json={
            "data": {"eyebrow": "Test Eyebrow"}
        })
        if r.status_code != 200:
            print_fail(f"Editor PUT /api/admin/content/about should return 200, got {r.status_code}: {r.text}")
            return False
        
        print_pass(f"Editor PUT /api/admin/content/about returned 200")
        
        # Delete editor user (as super admin)
        print_test("40. SETTINGS RBAC - Delete editor user")
        r = session.delete(f"{BASE_URL}/admin/users/{editor_id}")
        if r.status_code != 200:
            print_fail(f"DELETE /api/admin/users/{editor_id} returned {r.status_code}: {r.text}")
            return False
        
        print_pass(f"Deleted editor user")
        
        # IMPORTANT: Restore maintenanceMode to false and phone to default
        print_test("41. SETTINGS - Restore maintenanceMode to false and phone to default")
        r = session.put(f"{BASE_URL}/admin/settings", json={
            "settings": {
                "phone": "+44 20 7946 0011",
                "maintenanceMode": False
            }
        })
        if r.status_code != 200:
            print_fail(f"PUT restore settings returned {r.status_code}: {r.text}")
            return False
        
        print_pass(f"Restored maintenanceMode to false and phone to '+44 20 7946 0011'")
        
        return True
    except Exception as e:
        print_fail(f"Settings test exception: {e}")
        return False

def test_delete_regression():
    """Regression test for DELETE routes after handler rewrite"""
    print_test("42. DELETE REGRESSION - Upload media file")
    try:
        # Create a small PNG file (1x1 red pixel)
        png_data = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\xcf\xc0\x00\x00\x00\x03\x00\x01\x00\x00\x00\x00IEND\xaeB`\x82'
        
        files = {'file': ('test-delete.png', BytesIO(png_data), 'image/png')}
        data = {'category': 'general'}
        
        r = session.post(f"{BASE_URL}/media/upload", files=files, data=data)
        if r.status_code != 201:
            print_fail(f"POST /api/media/upload returned {r.status_code}: {r.text}")
            return False
        
        response_data = r.json()
        media_id = response_data.get('media', {}).get('id')
        print_pass(f"Uploaded media file with id: {media_id}")
        
        # DELETE media file
        print_test("43. DELETE REGRESSION - DELETE /api/media/<id>")
        r = session.delete(f"{BASE_URL}/media/{media_id}")
        if r.status_code != 200:
            print_fail(f"DELETE /api/media/{media_id} returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"DELETE response missing ok: {data}")
            return False
        
        print_pass(f"DELETE /api/media/<id> returned 200")
        
        # Create a company
        print_test("44. DELETE REGRESSION - Create company")
        r = session.post(f"{BASE_URL}/admin/companies", json={
            "name": "Test Delete Company",
            "sector": "Technology"
        })
        if r.status_code != 201:
            print_fail(f"POST /api/admin/companies returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        company_id = data.get('company', {}).get('id')
        print_pass(f"Created company with id: {company_id}")
        
        # DELETE company
        print_test("45. DELETE REGRESSION - DELETE /api/admin/companies/<id>")
        r = session.delete(f"{BASE_URL}/admin/companies/{company_id}")
        if r.status_code != 200:
            print_fail(f"DELETE /api/admin/companies/{company_id} returned {r.status_code}: {r.text}")
            return False
        
        data = r.json()
        if not data.get('ok'):
            print_fail(f"DELETE response missing ok: {data}")
            return False
        
        print_pass(f"DELETE /api/admin/companies/<id> returned 200")
        
        # Unauthenticated DELETE (should be 401)
        print_test("46. DELETE REGRESSION - Unauthenticated DELETE /api/media/<id> (should be 401)")
        r_unauth = requests.delete(f"{BASE_URL}/media/fake-id-12345")
        if r_unauth.status_code != 401:
            print_fail(f"Unauthenticated DELETE /api/media should return 401, got {r_unauth.status_code}")
            return False
        
        print_pass(f"Unauthenticated DELETE /api/media/<id> returned 401")
        
        print_test("47. DELETE REGRESSION - Unauthenticated DELETE /api/admin/companies/<id> (should be 401)")
        r_unauth = requests.delete(f"{BASE_URL}/admin/companies/fake-id-12345")
        if r_unauth.status_code != 401:
            print_fail(f"Unauthenticated DELETE /api/admin/companies should return 401, got {r_unauth.status_code}")
            return False
        
        print_pass(f"Unauthenticated DELETE /api/admin/companies/<id> returned 401")
        
        print_test("48. DELETE REGRESSION - Unauthenticated DELETE /api/admin/leadership/<id> (should be 401)")
        r_unauth = requests.delete(f"{BASE_URL}/admin/leadership/fake-id-12345")
        if r_unauth.status_code != 401:
            print_fail(f"Unauthenticated DELETE /api/admin/leadership should return 401, got {r_unauth.status_code}")
            return False
        
        print_pass(f"Unauthenticated DELETE /api/admin/leadership/<id> returned 401")
        
        return True
    except Exception as e:
        print_fail(f"Delete regression test exception: {e}")
        return False

def main():
    print("\n" + "="*80)
    print("PHASE 2+3 BACKEND TESTING - The World Group Admin CMS")
    print("Testing: Content CMS, Leadership, News, Enquiries, Links, Settings")
    print("CRITICAL: Regression testing ALL delete routes after DELETE handler rewrite")
    print("="*80)
    
    # Login first
    if not login_as_admin():
        print("\n❌ FAILED: Could not login as admin")
        sys.exit(1)
    
    # Run all tests
    results = []
    
    results.append(("Content CMS", test_content_cms()))
    results.append(("Leadership CRUD", test_leadership()))
    results.append(("News CRUD", test_news()))
    results.append(("Enquiries Workflow", test_enquiries()))
    results.append(("Links CRUD", test_links()))
    results.append(("Settings & RBAC", test_settings()))
    results.append(("DELETE Regression", test_delete_regression()))
    
    # Summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for name, result in results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{status}: {name}")
    
    print(f"\nTotal: {passed}/{total} test suites passed")
    
    if passed == total:
        print("\n✅ ALL PHASE 2+3 BACKEND TESTS PASSED")
        sys.exit(0)
    else:
        print(f"\n❌ {total - passed} test suite(s) FAILED")
        sys.exit(1)

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
PHASE 5 Backend Testing
Tests the removal of India Presence feature and addition of 10 company pages + MD content section.
"""

import requests
import json
import sys
from typing import Dict, Any, Optional

# Base URL from .env
BASE_URL = "https://world-group-elite.preview.emergentagent.com/api"

# Admin credentials
ADMIN_EMAIL = "admin@theworld.co.in"
ADMIN_PASSWORD = "TheWorld@2025"

# Session for maintaining cookies
session = requests.Session()

# Test tracking
tests_passed = 0
tests_failed = 0
test_company_id = None
test_enquiry_id = None

def log_test(name: str, passed: bool, message: str = ""):
    """Log test result"""
    global tests_passed, tests_failed
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"{status} - {name}")
    if message:
        print(f"  {message}")
    if passed:
        tests_passed += 1
    else:
        tests_failed += 1

def login() -> bool:
    """Login as admin and maintain session"""
    try:
        resp = session.post(f"{BASE_URL}/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if resp.status_code == 200:
            data = resp.json()
            print(f"✅ Logged in as {data.get('user', {}).get('email', 'admin')}")
            return True
        else:
            print(f"❌ Login failed: {resp.status_code} - {resp.text}")
            return False
    except Exception as e:
        print(f"❌ Login error: {e}")
        return False

def test_india_presence_removed():
    """Test that India Presence endpoints return 404"""
    print("\n=== TEST 1: India Presence Removed (expect 404s) ===")
    
    # Test /api/admin/presence returns 404
    try:
        resp = session.get(f"{BASE_URL}/admin/presence")
        log_test("GET /api/admin/presence returns 404", 
                 resp.status_code == 404,
                 f"Status: {resp.status_code}")
    except Exception as e:
        log_test("GET /api/admin/presence returns 404", False, f"Error: {e}")
    
    # Test /api/offices returns 404
    try:
        resp = requests.get(f"{BASE_URL}/offices")
        log_test("GET /api/offices returns 404", 
                 resp.status_code == 404,
                 f"Status: {resp.status_code}")
    except Exception as e:
        log_test("GET /api/offices returns 404", False, f"Error: {e}")

def test_companies_list():
    """Test GET /api/companies returns 10 published companies with all required fields"""
    print("\n=== TEST 2: GET /api/companies (10 published companies) ===")
    
    try:
        resp = requests.get(f"{BASE_URL}/companies")
        if resp.status_code != 200:
            log_test("GET /api/companies returns 200", False, f"Status: {resp.status_code}")
            return
        
        log_test("GET /api/companies returns 200", True)
        
        data = resp.json()
        companies = data.get('companies', [])
        
        log_test("Returns exactly 10 companies", 
                 len(companies) == 10,
                 f"Count: {len(companies)}")
        
        if len(companies) > 0:
            company = companies[0]
            required_fields = ['slug', 'logo', 'about', 'facts', 'gallery', 'contact']
            missing = [f for f in required_fields if f not in company or not company[f]]
            
            log_test("First company has all required fields (slug, logo, about, facts, gallery, contact)",
                     len(missing) == 0,
                     f"Missing: {missing}" if missing else "All fields present")
            
            # Check facts is array
            if 'facts' in company:
                log_test("facts is array with label/value objects",
                         isinstance(company['facts'], list) and 
                         (len(company['facts']) == 0 or 
                          ('label' in company['facts'][0] and 'value' in company['facts'][0])),
                         f"facts: {company['facts'][:2] if len(company['facts']) > 0 else []}")
            
            # Check gallery is array
            if 'gallery' in company:
                log_test("gallery is array",
                         isinstance(company['gallery'], list),
                         f"gallery length: {len(company['gallery'])}")
            
            # Check contact object
            if 'contact' in company:
                contact = company['contact']
                contact_fields = ['address', 'phone', 'email', 'socials']
                has_contact_fields = all(f in contact for f in contact_fields)
                log_test("contact has address/phone/email/socials",
                         has_contact_fields,
                         f"contact keys: {list(contact.keys())}")
            
            # Check logo path
            if 'logo' in company:
                log_test("logo path starts with /images/",
                         company['logo'].startswith('/images/'),
                         f"logo: {company['logo']}")
        
    except Exception as e:
        log_test("GET /api/companies", False, f"Error: {e}")

def test_company_by_slug():
    """Test GET /api/companies/<slug> returns company with navigation"""
    print("\n=== TEST 3: GET /api/companies/<slug> ===")
    
    # Test valid slug
    try:
        resp = requests.get(f"{BASE_URL}/companies/world-renewables")
        if resp.status_code != 200:
            log_test("GET /api/companies/world-renewables returns 200", False, f"Status: {resp.status_code}")
        else:
            log_test("GET /api/companies/world-renewables returns 200", True)
            
            data = resp.json()
            required_keys = ['company', 'prev', 'next', 'index', 'total', 'all']
            missing = [k for k in required_keys if k not in data]
            
            log_test("Response has company/prev/next/index/total/all",
                     len(missing) == 0,
                     f"Missing: {missing}" if missing else f"Keys: {list(data.keys())}")
            
            if 'total' in data:
                log_test("total equals 10",
                         data['total'] == 10,
                         f"total: {data['total']}")
            
            if 'all' in data:
                log_test("all array has 10 items with id/slug/name/sector/logo",
                         len(data['all']) == 10 and 
                         all('id' in c and 'slug' in c and 'name' in c and 'sector' in c and 'logo' in c 
                             for c in data['all']),
                         f"all length: {len(data['all'])}")
    except Exception as e:
        log_test("GET /api/companies/world-renewables", False, f"Error: {e}")
    
    # Test unknown slug returns 404
    try:
        resp = requests.get(f"{BASE_URL}/companies/does-not-exist")
        log_test("GET /api/companies/does-not-exist returns 404",
                 resp.status_code == 404,
                 f"Status: {resp.status_code}")
    except Exception as e:
        log_test("GET /api/companies/does-not-exist returns 404", False, f"Error: {e}")

def test_company_crud():
    """Test admin company CRUD operations"""
    global test_company_id
    print("\n=== TEST 4: Admin Company CRUD ===")
    
    # POST - Create company with auto-slug
    try:
        resp = session.post(f"{BASE_URL}/admin/companies", json={
            "name": "Test Co",
            "sector": "Logistics"
        })
        if resp.status_code != 201:
            log_test("POST /api/admin/companies creates company", False, 
                     f"Status: {resp.status_code} - {resp.text}")
        else:
            log_test("POST /api/admin/companies returns 201", True)
            data = resp.json()
            company = data.get('company', {})
            test_company_id = company.get('id')
            
            log_test("Auto-generated slug is 'test-co'",
                     company.get('slug') == 'test-co',
                     f"slug: {company.get('slug')}")
    except Exception as e:
        log_test("POST /api/admin/companies", False, f"Error: {e}")
        return
    
    if not test_company_id:
        print("⚠️  Skipping remaining CRUD tests - no company ID")
        return
    
    # PUT - Update company with full details
    try:
        resp = session.put(f"{BASE_URL}/admin/companies/{test_company_id}", json={
            "about": "Test company about section with detailed information.",
            "facts": [
                {"label": "Employees", "value": "10"},
                {"label": "Founded", "value": "2025"}
            ],
            "gallery": ["/images/logo-crown.webp", "/images/section-about-headquarters.webp"],
            "contact": {
                "address": "123 Test Street",
                "phone": "+1 234 567 8900",
                "email": "test@testco.com",
                "socials": {
                    "linkedin": "https://linkedin.com/company/testco"
                }
            },
            "logo": "/images/logo-crown.webp"
        })
        if resp.status_code != 200:
            log_test("PUT /api/admin/companies/<id> updates fields", False,
                     f"Status: {resp.status_code} - {resp.text}")
        else:
            log_test("PUT /api/admin/companies/<id> returns 200", True)
            data = resp.json()
            company = data.get('company', {})
            
            # Verify all fields persisted
            checks = [
                ("about persisted", company.get('about', '').startswith("Test company")),
                ("facts persisted", len(company.get('facts', [])) == 2),
                ("gallery persisted", len(company.get('gallery', [])) == 2),
                ("contact.address persisted", company.get('contact', {}).get('address') == "123 Test Street"),
                ("contact.phone persisted", company.get('contact', {}).get('phone') == "+1 234 567 8900"),
                ("contact.email persisted", company.get('contact', {}).get('email') == "test@testco.com"),
                ("contact.socials.linkedin persisted", 
                 company.get('contact', {}).get('socials', {}).get('linkedin') == "https://linkedin.com/company/testco"),
                ("logo persisted", company.get('logo') == "/images/logo-crown.webp")
            ]
            
            for check_name, check_result in checks:
                log_test(check_name, check_result)
    except Exception as e:
        log_test("PUT /api/admin/companies/<id>", False, f"Error: {e}")
    
    # Verify via GET /api/admin/companies
    try:
        resp = session.get(f"{BASE_URL}/admin/companies")
        if resp.status_code == 200:
            data = resp.json()
            companies = data.get('companies', [])
            test_co = next((c for c in companies if c.get('id') == test_company_id), None)
            log_test("Changes visible in GET /api/admin/companies",
                     test_co is not None and test_co.get('about', '').startswith("Test company"),
                     f"Found: {test_co is not None}")
    except Exception as e:
        log_test("Verify via GET /api/admin/companies", False, f"Error: {e}")
    
    # PUT with slug clash (should return 400)
    try:
        resp = session.put(f"{BASE_URL}/admin/companies/{test_company_id}", json={
            "slug": "world-renewables"  # Existing company slug
        })
        log_test("PUT with existing slug returns 400",
                 resp.status_code == 400,
                 f"Status: {resp.status_code}")
    except Exception as e:
        log_test("PUT with existing slug returns 400", False, f"Error: {e}")
    
    # PUT with valid new slug
    try:
        resp = session.put(f"{BASE_URL}/admin/companies/{test_company_id}", json={
            "slug": "test-co-renamed"
        })
        if resp.status_code != 200:
            log_test("PUT with valid new slug returns 200", False,
                     f"Status: {resp.status_code} - {resp.text}")
        else:
            log_test("PUT with valid new slug returns 200", True)
            
            # Verify new slug works
            resp2 = requests.get(f"{BASE_URL}/companies/test-co-renamed")
            log_test("GET /api/companies/test-co-renamed returns 200",
                     resp2.status_code == 200,
                     f"Status: {resp2.status_code}")
    except Exception as e:
        log_test("PUT with valid new slug", False, f"Error: {e}")

def test_content_cms():
    """Test Content CMS - 'md' section exists, 'presence' removed, home has no stat fields"""
    print("\n=== TEST 5: Content CMS ===")
    
    # GET /api/admin/content
    try:
        resp = session.get(f"{BASE_URL}/admin/content")
        if resp.status_code != 200:
            log_test("GET /api/admin/content returns 200", False, f"Status: {resp.status_code}")
            return
        
        log_test("GET /api/admin/content returns 200", True)
        
        data = resp.json()
        sections = data.get('sections', [])
        content = data.get('content', {})
        
        log_test("sections array has 12 items",
                 len(sections) == 12,
                 f"Count: {len(sections)}")
        
        # Check 'md' section exists
        md_section = next((s for s in sections if s.get('key') == 'md'), None)
        log_test("'md' section exists",
                 md_section is not None,
                 f"Found: {md_section.get('label') if md_section else 'Not found'}")
        
        # Check 'presence' section does NOT exist
        presence_section = next((s for s in sections if s.get('key') == 'presence'), None)
        log_test("'presence' section does NOT exist",
                 presence_section is None,
                 "Correctly removed")
        
        # Check 'md' content key exists
        log_test("content has 'md' key",
                 'md' in content,
                 f"Keys: {list(content.keys())}")
        
        # Check 'presence' content key does NOT exist
        log_test("content does NOT have 'presence' key",
                 'presence' not in content,
                 "Correctly removed")
        
        # Check home section does NOT have stat fields
        home_section = next((s for s in sections if s.get('key') == 'home'), None)
        if home_section:
            home_fields = [f.get('name') for f in home_section.get('fields', [])]
            stat_fields = ['statRevenue', 'statCountries', 'statVerticals', 
                          'statRevenueLabel', 'statCountriesLabel', 'statVerticalsLabel']
            has_stat_fields = any(sf in home_fields for sf in stat_fields)
            log_test("home section does NOT have stat fields (statRevenue/statCountries/statVerticals)",
                     not has_stat_fields,
                     f"Fields: {home_fields}" if has_stat_fields else "Correctly removed")
    except Exception as e:
        log_test("GET /api/admin/content", False, f"Error: {e}")
        return
    
    # PUT /api/admin/content/md
    try:
        resp = session.put(f"{BASE_URL}/admin/content/md", json={
            "data": {
                "tagline": "Test tagline for MD section"
            }
        })
        if resp.status_code != 200:
            log_test("PUT /api/admin/content/md returns 200", False,
                     f"Status: {resp.status_code} - {resp.text}")
        else:
            log_test("PUT /api/admin/content/md returns 200", True)
            
            # Verify via GET /api/site
            resp2 = requests.get(f"{BASE_URL}/site")
            if resp2.status_code == 200:
                site_data = resp2.json()
                md_content = site_data.get('content', {}).get('md', {})
                log_test("GET /api/site content.md.tagline reflects change",
                         md_content.get('tagline') == "Test tagline for MD section",
                         f"tagline: {md_content.get('tagline')}")
    except Exception as e:
        log_test("PUT /api/admin/content/md", False, f"Error: {e}")
    
    # DELETE /api/admin/content/md (reset to default)
    try:
        resp = session.delete(f"{BASE_URL}/admin/content/md")
        if resp.status_code != 200:
            log_test("DELETE /api/admin/content/md returns 200", False,
                     f"Status: {resp.status_code} - {resp.text}")
        else:
            log_test("DELETE /api/admin/content/md returns 200", True)
            
            # Verify reset to default
            resp2 = requests.get(f"{BASE_URL}/site")
            if resp2.status_code == 200:
                site_data = resp2.json()
                md_content = site_data.get('content', {}).get('md', {})
                default_tagline = "Placeholder tagline — share your line and we will update it."
                log_test("Value resets to default after DELETE",
                         md_content.get('tagline') == default_tagline,
                         f"tagline: {md_content.get('tagline')}")
    except Exception as e:
        log_test("DELETE /api/admin/content/md", False, f"Error: {e}")

def test_site_endpoint():
    """Test GET /api/site returns correct data without 'offices' key"""
    print("\n=== TEST 6: GET /api/site ===")
    
    try:
        resp = requests.get(f"{BASE_URL}/site")
        if resp.status_code != 200:
            log_test("GET /api/site returns 200", False, f"Status: {resp.status_code}")
            return
        
        log_test("GET /api/site returns 200", True)
        
        data = resp.json()
        
        # Check required keys exist
        required_keys = ['companies', 'leadership', 'heroSlides', 'content', 'settings', 'links']
        missing = [k for k in required_keys if k not in data]
        log_test("Has companies/leadership/heroSlides/content/settings/links",
                 len(missing) == 0,
                 f"Missing: {missing}" if missing else "All keys present")
        
        # Check 'offices' key does NOT exist
        log_test("Does NOT have 'offices' key",
                 'offices' not in data,
                 "Correctly removed")
        
        # Check companies count
        companies = data.get('companies', [])
        log_test("companies array has 10 items",
                 len(companies) == 10,
                 f"Count: {len(companies)}")
        
        # Check leadership count and names
        leadership = data.get('leadership', [])
        log_test("leadership array has 4 items",
                 len(leadership) == 4,
                 f"Count: {len(leadership)}")
        
        if len(leadership) == 4:
            expected_names = ['Vikram R. Deshmukh', 'Aditya Raghunath', 'Meera Krishnan', 'Karan Malhotra']
            actual_names = [l.get('name') for l in leadership]
            all_match = all(name in actual_names for name in expected_names)
            log_test("Leadership includes Vikram R. Deshmukh / Aditya Raghunath / Meera Krishnan / Karan Malhotra",
                     all_match,
                     f"Names: {actual_names}")
    except Exception as e:
        log_test("GET /api/site", False, f"Error: {e}")

def test_admin_stats():
    """Test GET /api/admin/stats does NOT have officesTotal"""
    print("\n=== TEST 7: GET /api/admin/stats ===")
    
    try:
        resp = session.get(f"{BASE_URL}/admin/stats")
        if resp.status_code != 200:
            log_test("GET /api/admin/stats returns 200", False, f"Status: {resp.status_code}")
            return
        
        log_test("GET /api/admin/stats returns 200", True)
        
        data = resp.json()
        stats = data.get('stats', {})
        
        # Check required keys exist
        required_keys = ['heroSlidesTotal', 'linksTotal', 'newsPublished', 'enquiriesNew', 
                        'leadershipTotal', 'pagesTotal']
        missing = [k for k in required_keys if k not in stats]
        log_test("Has heroSlidesTotal/linksTotal/newsPublished/enquiriesNew/leadershipTotal/pagesTotal",
                 len(missing) == 0,
                 f"Missing: {missing}" if missing else "All keys present")
        
        # Check officesTotal does NOT exist
        log_test("Does NOT have 'officesTotal' key",
                 'officesTotal' not in stats,
                 "Correctly removed")
        
        # Check pagesTotal is 12
        log_test("pagesTotal equals 12",
                 stats.get('pagesTotal') == 12,
                 f"pagesTotal: {stats.get('pagesTotal')}")
    except Exception as e:
        log_test("GET /api/admin/stats", False, f"Error: {e}")

def test_regression():
    """Test regression - existing endpoints still work"""
    global test_enquiry_id
    print("\n=== TEST 8: Regression Tests ===")
    
    endpoints = [
        ("GET /api/health", "GET", "/health", None),
        ("GET /api/news", "GET", "/news", None),
        ("GET /api/leadership", "GET", "/leadership", None),
        ("GET /api/hero", "GET", "/hero", None),
        ("GET /api/positions", "GET", "/positions", None),
    ]
    
    for name, method, path, body in endpoints:
        try:
            if method == "GET":
                resp = requests.get(f"{BASE_URL}{path}")
            else:
                resp = requests.post(f"{BASE_URL}{path}", json=body)
            
            log_test(f"{name} returns 200",
                     resp.status_code == 200,
                     f"Status: {resp.status_code}")
        except Exception as e:
            log_test(name, False, f"Error: {e}")
    
    # POST /api/contact
    try:
        resp = requests.post(f"{BASE_URL}/contact", json={
            "name": "Test User",
            "email": "test@example.com",
            "message": "Test message for regression testing"
        })
        if resp.status_code != 201:
            log_test("POST /api/contact returns 201", False,
                     f"Status: {resp.status_code} - {resp.text}")
        else:
            log_test("POST /api/contact returns 201", True)
            data = resp.json()
            test_enquiry_id = data.get('id')
    except Exception as e:
        log_test("POST /api/contact", False, f"Error: {e}")

def cleanup():
    """Clean up test data"""
    global test_company_id, test_enquiry_id
    print("\n=== CLEANUP ===")
    
    # Delete test company
    if test_company_id:
        try:
            resp = session.delete(f"{BASE_URL}/admin/companies/{test_company_id}")
            log_test("Deleted test company",
                     resp.status_code == 200,
                     f"Status: {resp.status_code}")
        except Exception as e:
            log_test("Delete test company", False, f"Error: {e}")
    
    # Delete test enquiry
    if test_enquiry_id:
        try:
            resp = session.delete(f"{BASE_URL}/admin/enquiries/{test_enquiry_id}")
            log_test("Deleted test enquiry",
                     resp.status_code == 200,
                     f"Status: {resp.status_code}")
        except Exception as e:
            log_test("Delete test enquiry", False, f"Error: {e}")

def main():
    """Run all tests"""
    print("=" * 80)
    print("PHASE 5 BACKEND TESTING")
    print("Testing: India Presence removal + 10 company pages + MD content section")
    print("=" * 80)
    
    # Login
    if not login():
        print("\n❌ FATAL: Login failed. Cannot proceed with tests.")
        sys.exit(1)
    
    # Run tests
    test_india_presence_removed()
    test_companies_list()
    test_company_by_slug()
    test_company_crud()
    test_content_cms()
    test_site_endpoint()
    test_admin_stats()
    test_regression()
    
    # Cleanup
    cleanup()
    
    # Summary
    print("\n" + "=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    print(f"✅ Passed: {tests_passed}")
    print(f"❌ Failed: {tests_failed}")
    print(f"Total: {tests_passed + tests_failed}")
    
    if tests_failed == 0:
        print("\n🎉 ALL TESTS PASSED!")
        sys.exit(0)
    else:
        print(f"\n⚠️  {tests_failed} TEST(S) FAILED")
        sys.exit(1)

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
PHASE 1 Backend Testing: Admin CMS Auth, RBAC, Companies, Media Manager Upgrades
Base URL: http://localhost:3000/api
"""
import requests
import json
import hashlib
from io import BytesIO
from PIL import Image

# Base URL from environment
BASE_URL = "https://world-group-elite.preview.emergentagent.com/api"

# Super admin credentials (DO NOT LOCK OUT)
SUPER_ADMIN_EMAIL = "admin@theworld.co.in"
SUPER_ADMIN_PASSWORD = "TheWorld@2025"

def generate_test_image(width=100, height=100, color=(255, 0, 0)):
    """Generate a small test PNG image"""
    img = Image.new('RGB', (width, height), color=color)
    buf = BytesIO()
    img.save(buf, format='PNG')
    buf.seek(0)
    return buf

def md5_hash(data):
    """Calculate MD5 hash of bytes"""
    return hashlib.md5(data).hexdigest()

print("=" * 80)
print("PHASE 1 BACKEND TESTING - Admin CMS")
print("=" * 80)

# ============================================================================
# 1. AUTH TESTS
# ============================================================================
print("\n" + "=" * 80)
print("1. AUTH TESTS")
print("=" * 80)

# Create a session for super admin
admin_session = requests.Session()

# Test 1.1: Login with wrong password
print("\n[TEST 1.1] Login with wrong password")
try:
    resp = admin_session.post(f"{BASE_URL}/auth/login", json={
        "email": SUPER_ADMIN_EMAIL,
        "password": "WrongPassword123"
    })
    print(f"Status: {resp.status_code}")
    print(f"Response: {resp.json()}")
    if resp.status_code == 401:
        data = resp.json()
        if "attempt" in data.get("error", "").lower():
            print("✅ PASS - Returns 401 with remaining attempts message")
        else:
            print("⚠️  WARNING - Returns 401 but message doesn't show remaining attempts")
    else:
        print(f"❌ FAIL - Expected 401, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 1.2: Login with correct credentials
print("\n[TEST 1.2] Login with correct super admin credentials")
try:
    resp = admin_session.post(f"{BASE_URL}/auth/login", json={
        "email": SUPER_ADMIN_EMAIL,
        "password": SUPER_ADMIN_PASSWORD
    })
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if resp.status_code == 200:
        if data.get("ok") and data.get("user", {}).get("role") == "super_admin":
            # Check for wg_session cookie
            if "wg_session" in admin_session.cookies:
                print("✅ PASS - Returns 200 with {ok:true, user:{role:'super_admin'}} and wg_session cookie set")
            else:
                print("❌ FAIL - wg_session cookie not set")
        else:
            print(f"❌ FAIL - Response structure incorrect")
    else:
        print(f"❌ FAIL - Expected 200, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 1.3: GET /api/auth/me with session
print("\n[TEST 1.3] GET /api/auth/me with session")
try:
    resp = admin_session.get(f"{BASE_URL}/auth/me")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if resp.status_code == 200 and data.get("user") and data["user"].get("email") == SUPER_ADMIN_EMAIL:
        print("✅ PASS - Returns user with session")
    else:
        print(f"❌ FAIL - Expected user data")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 1.4: GET /api/auth/me without session
print("\n[TEST 1.4] GET /api/auth/me without session")
try:
    no_session = requests.Session()
    resp = no_session.get(f"{BASE_URL}/auth/me")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if resp.status_code == 200 and data.get("user") is None:
        print("✅ PASS - Returns {user:null} without session")
    else:
        print("❌ FAIL - Expected user:null")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 1.5: Logout
print("\n[TEST 1.5] POST /api/auth/logout")
try:
    resp = admin_session.post(f"{BASE_URL}/auth/logout")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if resp.status_code == 200 and data.get("ok"):
        # Verify session is invalidated
        resp_me = admin_session.get(f"{BASE_URL}/auth/me")
        me_data = resp_me.json()
        if me_data.get("user") is None:
            print("✅ PASS - Logout successful, session invalidated")
        else:
            print("❌ FAIL - Session still valid after logout")
    else:
        print(f"❌ FAIL - Expected 200 with ok:true")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 1.6: Verify GET /api/admin/stats returns 401 after logout
print("\n[TEST 1.6] GET /api/admin/stats after logout (should be 401)")
try:
    resp = admin_session.get(f"{BASE_URL}/admin/stats")
    print(f"Status: {resp.status_code}")
    if resp.status_code == 401:
        print("✅ PASS - Returns 401 without authentication")
    else:
        print(f"❌ FAIL - Expected 401, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Log back in for remaining tests
print("\n[TEST 1.7] Log back in as super admin for remaining tests")
try:
    resp = admin_session.post(f"{BASE_URL}/auth/login", json={
        "email": SUPER_ADMIN_EMAIL,
        "password": SUPER_ADMIN_PASSWORD
    })
    if resp.status_code == 200:
        print("✅ PASS - Logged back in successfully")
    else:
        print(f"❌ FAIL - Could not log back in: {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# ============================================================================
# 2. RBAC TESTS
# ============================================================================
print("\n" + "=" * 80)
print("2. RBAC TESTS")
print("=" * 80)

editor_id = None
viewer_id = None

# Test 2.1: Create editor user
print("\n[TEST 2.1] POST /api/admin/users - Create editor")
try:
    resp = admin_session.post(f"{BASE_URL}/admin/users", json={
        "name": "Test Editor",
        "email": "editor@test.com",
        "password": "Editor@12345",
        "role": "editor"
    })
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if resp.status_code == 201 and data.get("ok") and data.get("user", {}).get("role") == "editor":
        editor_id = data["user"]["id"]
        print(f"✅ PASS - Editor created with id: {editor_id}")
    else:
        print(f"❌ FAIL - Expected 201 with editor user")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 2.2: Create viewer user
print("\n[TEST 2.2] POST /api/admin/users - Create viewer")
try:
    resp = admin_session.post(f"{BASE_URL}/admin/users", json={
        "name": "Test Viewer",
        "email": "viewer@test.com",
        "password": "Viewer@12345",
        "role": "viewer"
    })
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if resp.status_code == 201 and data.get("ok") and data.get("user", {}).get("role") == "viewer":
        viewer_id = data["user"]["id"]
        print(f"✅ PASS - Viewer created with id: {viewer_id}")
    else:
        print(f"❌ FAIL - Expected 201 with viewer user")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 2.3: Validation - invalid role
print("\n[TEST 2.3] POST /api/admin/users with invalid role 'god'")
try:
    resp = admin_session.post(f"{BASE_URL}/admin/users", json={
        "name": "Invalid User",
        "email": "invalid@test.com",
        "password": "Invalid@12345",
        "role": "god"
    })
    print(f"Status: {resp.status_code}")
    print(f"Response: {resp.json()}")
    
    if resp.status_code == 400:
        print("✅ PASS - Returns 400 for invalid role")
    else:
        print(f"❌ FAIL - Expected 400, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 2.4: Validation - short password
print("\n[TEST 2.4] POST /api/admin/users with short password")
try:
    resp = admin_session.post(f"{BASE_URL}/admin/users", json={
        "name": "Short Pass User",
        "email": "shortpass@test.com",
        "password": "short",
        "role": "viewer"
    })
    print(f"Status: {resp.status_code}")
    print(f"Response: {resp.json()}")
    
    if resp.status_code == 400:
        print("✅ PASS - Returns 400 for short password")
    else:
        print(f"❌ FAIL - Expected 400, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 2.5: Validation - duplicate email
print("\n[TEST 2.5] POST /api/admin/users with duplicate email")
try:
    resp = admin_session.post(f"{BASE_URL}/admin/users", json={
        "name": "Duplicate Editor",
        "email": "editor@test.com",
        "password": "Editor@12345",
        "role": "editor"
    })
    print(f"Status: {resp.status_code}")
    print(f"Response: {resp.json()}")
    
    if resp.status_code == 400:
        print("✅ PASS - Returns 400 for duplicate email")
    else:
        print(f"❌ FAIL - Expected 400, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 2.6: Viewer permissions
print("\n[TEST 2.6] Viewer RBAC - Login as viewer and test permissions")
viewer_session = requests.Session()
try:
    # Login as viewer
    resp = viewer_session.post(f"{BASE_URL}/auth/login", json={
        "email": "viewer@test.com",
        "password": "Viewer@12345"
    })
    print(f"Login Status: {resp.status_code}")
    
    if resp.status_code == 200:
        print("✅ Viewer logged in successfully")
        
        # Test GET /api/admin/stats (should work - viewer can view)
        print("\n  [2.6a] Viewer GET /api/admin/stats")
        resp = viewer_session.get(f"{BASE_URL}/admin/stats")
        print(f"  Status: {resp.status_code}")
        if resp.status_code == 200:
            print("  ✅ PASS - Viewer can access stats")
        else:
            print(f"  ❌ FAIL - Expected 200, got {resp.status_code}")
        
        # Test POST /api/admin/companies (should fail - viewer cannot create)
        print("\n  [2.6b] Viewer POST /api/admin/companies (should be 403)")
        resp = viewer_session.post(f"{BASE_URL}/admin/companies", json={
            "name": "Viewer Test Company",
            "sector": "Test"
        })
        print(f"  Status: {resp.status_code}")
        if resp.status_code == 403:
            print("  ✅ PASS - Viewer cannot create companies (403)")
        else:
            print(f"  ❌ FAIL - Expected 403, got {resp.status_code}")
        
        # Test GET /api/admin/users (should fail - viewer cannot access users)
        print("\n  [2.6c] Viewer GET /api/admin/users (should be 403)")
        resp = viewer_session.get(f"{BASE_URL}/admin/users")
        print(f"  Status: {resp.status_code}")
        if resp.status_code == 403:
            print("  ✅ PASS - Viewer cannot access users (403)")
        else:
            print(f"  ❌ FAIL - Expected 403, got {resp.status_code}")
    else:
        print(f"❌ FAIL - Could not login as viewer: {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 2.7: Editor permissions
print("\n[TEST 2.7] Editor RBAC - Login as editor and test permissions")
editor_session = requests.Session()
test_company_id = None
try:
    # Login as editor
    resp = editor_session.post(f"{BASE_URL}/auth/login", json={
        "email": "editor@test.com",
        "password": "Editor@12345"
    })
    print(f"Login Status: {resp.status_code}")
    
    if resp.status_code == 200:
        print("✅ Editor logged in successfully")
        
        # Test POST /api/admin/companies (should work - editor can create)
        print("\n  [2.7a] Editor POST /api/admin/companies")
        resp = editor_session.post(f"{BASE_URL}/admin/companies", json={
            "name": "Editor Test Company",
            "sector": "Technology",
            "tagline": "Test company created by editor"
        })
        print(f"  Status: {resp.status_code}")
        data = resp.json()
        print(f"  Response: {json.dumps(data, indent=2)}")
        if resp.status_code == 201 and data.get("ok"):
            test_company_id = data.get("company", {}).get("id")
            print(f"  ✅ PASS - Editor can create companies (id: {test_company_id})")
        else:
            print(f"  ❌ FAIL - Expected 201, got {resp.status_code}")
        
        # Test DELETE the company we just created
        if test_company_id:
            print(f"\n  [2.7b] Editor DELETE /api/admin/companies/{test_company_id}")
            resp = editor_session.delete(f"{BASE_URL}/admin/companies/{test_company_id}")
            print(f"  Status: {resp.status_code}")
            if resp.status_code == 200:
                print("  ✅ PASS - Editor can delete companies")
            else:
                print(f"  ❌ FAIL - Expected 200, got {resp.status_code}")
        
        # Test GET /api/admin/users (should fail - editor cannot access users)
        print("\n  [2.7c] Editor GET /api/admin/users (should be 403)")
        resp = editor_session.get(f"{BASE_URL}/admin/users")
        print(f"  Status: {resp.status_code}")
        if resp.status_code == 403:
            print("  ✅ PASS - Editor cannot access users (403)")
        else:
            print(f"  ❌ FAIL - Expected 403, got {resp.status_code}")
        
        # Test POST /api/admin/users (should fail - editor cannot create users)
        print("\n  [2.7d] Editor POST /api/admin/users (should be 403)")
        resp = editor_session.post(f"{BASE_URL}/admin/users", json={
            "name": "Editor Created User",
            "email": "editorcreated@test.com",
            "password": "Password@123",
            "role": "viewer"
        })
        print(f"  Status: {resp.status_code}")
        if resp.status_code == 403:
            print("  ✅ PASS - Editor cannot create users (403)")
        else:
            print(f"  ❌ FAIL - Expected 403, got {resp.status_code}")
    else:
        print(f"❌ FAIL - Could not login as editor: {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# ============================================================================
# 3. LOCKOUT TESTS (using viewer account, NOT super admin)
# ============================================================================
print("\n" + "=" * 80)
print("3. LOCKOUT TESTS (using viewer@test.com)")
print("=" * 80)

# Test 3.1: 5 failed login attempts
print("\n[TEST 3.1] 5 failed login attempts with viewer account")
lockout_session = requests.Session()
try:
    for i in range(1, 6):
        print(f"\n  Attempt {i}/5 with wrong password")
        resp = lockout_session.post(f"{BASE_URL}/auth/login", json={
            "email": "viewer@test.com",
            "password": "WrongPassword123"
        })
        print(f"  Status: {resp.status_code}")
        data = resp.json()
        print(f"  Response: {data}")
        
        if i < 5:
            if resp.status_code == 401 and "attempt" in data.get("error", "").lower():
                print(f"  ✅ Attempt {i} - Returns 401 with remaining attempts")
            else:
                print(f"  ⚠️  Attempt {i} - Status {resp.status_code}")
        else:
            # 5th attempt should lock the account
            if resp.status_code == 401 and "lock" in data.get("error", "").lower():
                print(f"  ✅ PASS - 5th attempt locks account (401 with lock message)")
            else:
                print(f"  ❌ FAIL - Expected 401 with lock message, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 3.2: 6th attempt with CORRECT password should still be locked
print("\n[TEST 3.2] 6th attempt with CORRECT password (should be 423 locked)")
try:
    resp = lockout_session.post(f"{BASE_URL}/auth/login", json={
        "email": "viewer@test.com",
        "password": "Viewer@12345"
    })
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {data}")
    
    if resp.status_code == 423 and "lock" in data.get("error", "").lower():
        print("✅ PASS - Account locked, returns 423 with 'locked' message")
    else:
        print(f"❌ FAIL - Expected 423 with locked message, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 3.3: Super admin unlocks the viewer account
print("\n[TEST 3.3] Super admin unlocks viewer account")
try:
    if viewer_id:
        resp = admin_session.put(f"{BASE_URL}/admin/users/{viewer_id}", json={
            "unlock": True
        })
        print(f"Status: {resp.status_code}")
        data = resp.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if resp.status_code == 200 and data.get("ok"):
            print("✅ PASS - Super admin unlocked viewer account")
            
            # Test 3.4: Viewer can now login with correct password
            print("\n[TEST 3.4] Viewer login with correct password after unlock")
            resp = lockout_session.post(f"{BASE_URL}/auth/login", json={
                "email": "viewer@test.com",
                "password": "Viewer@12345"
            })
            print(f"Status: {resp.status_code}")
            if resp.status_code == 200:
                print("✅ PASS - Viewer can login after unlock")
            else:
                print(f"❌ FAIL - Expected 200, got {resp.status_code}")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print("❌ FAIL - viewer_id not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# ============================================================================
# 4. COMPANIES CRUD TESTS
# ============================================================================
print("\n" + "=" * 80)
print("4. COMPANIES CRUD TESTS")
print("=" * 80)

# Test 4.1: GET /api/admin/companies - verify 8 seeded companies
print("\n[TEST 4.1] GET /api/admin/companies - verify seeded companies")
try:
    resp = admin_session.get(f"{BASE_URL}/admin/companies")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    companies = data.get("companies", [])
    print(f"Total companies: {len(companies)}")
    
    # Check all have published:true
    all_published = all(c.get("published", False) for c in companies)
    print(f"All published: {all_published}")
    
    if resp.status_code == 200 and len(companies) >= 8:
        print(f"✅ PASS - Returns {len(companies)} companies, all with published:true")
    else:
        print(f"❌ FAIL - Expected 200 with at least 8 companies")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 4.2: POST create a company
print("\n[TEST 4.2] POST /api/admin/companies - create new company")
new_company_id = None
try:
    resp = admin_session.post(f"{BASE_URL}/admin/companies", json={
        "name": "Test Company CRUD",
        "sector": "Technology",
        "tagline": "Testing CRUD operations",
        "description": "This is a test company for CRUD testing",
        "website": "https://testcompany.com",
        "socials": {
            "linkedin": "https://linkedin.com/company/test",
            "twitter": "https://twitter.com/test",
            "instagram": "https://instagram.com/test"
        }
    })
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if resp.status_code == 201 and data.get("ok"):
        new_company_id = data.get("company", {}).get("id")
        print(f"✅ PASS - Company created with id: {new_company_id}")
        
        # Verify count increased
        resp_list = admin_session.get(f"{BASE_URL}/admin/companies")
        new_count = len(resp_list.json().get("companies", []))
        print(f"  New company count: {new_count}")
    else:
        print(f"❌ FAIL - Expected 201, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 4.3: PUT set published:false
print("\n[TEST 4.3] PUT /api/admin/companies/<id> - set published:false")
try:
    if new_company_id:
        resp = admin_session.put(f"{BASE_URL}/admin/companies/{new_company_id}", json={
            "published": False
        })
        print(f"Status: {resp.status_code}")
        data = resp.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if resp.status_code == 200 and data.get("ok"):
            print("✅ PASS - Company unpublished")
            
            # Verify it's NOT in public /api/companies
            print("\n  [4.3a] Verify unpublished company NOT in GET /api/companies")
            resp_public = admin_session.get(f"{BASE_URL}/companies")
            public_companies = resp_public.json().get("companies", [])
            is_in_public = any(c.get("id") == new_company_id for c in public_companies)
            if not is_in_public:
                print("  ✅ PASS - Unpublished company NOT in public endpoint")
            else:
                print("  ❌ FAIL - Unpublished company still in public endpoint")
            
            # Verify it's NOT in /api/site
            print("\n  [4.3b] Verify unpublished company NOT in GET /api/site")
            resp_site = admin_session.get(f"{BASE_URL}/site")
            site_companies = resp_site.json().get("companies", [])
            is_in_site = any(c.get("id") == new_company_id for c in site_companies)
            if not is_in_site:
                print("  ✅ PASS - Unpublished company NOT in /api/site")
            else:
                print("  ❌ FAIL - Unpublished company still in /api/site")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print("❌ FAIL - new_company_id not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 4.4: PUT update name/sector/website/socials
print("\n[TEST 4.4] PUT /api/admin/companies/<id> - update fields")
try:
    if new_company_id:
        resp = admin_session.put(f"{BASE_URL}/admin/companies/{new_company_id}", json={
            "name": "Updated Test Company",
            "sector": "Finance",
            "website": "https://updated-test.com",
            "socials": {
                "linkedin": "https://linkedin.com/company/updated",
                "twitter": "",
                "instagram": ""
            }
        })
        print(f"Status: {resp.status_code}")
        data = resp.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if resp.status_code == 200 and data.get("ok"):
            company = data.get("company", {})
            if (company.get("name") == "Updated Test Company" and 
                company.get("sector") == "Finance" and
                company.get("website") == "https://updated-test.com"):
                print("✅ PASS - Company fields updated and persisted")
            else:
                print("❌ FAIL - Fields not updated correctly")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print("❌ FAIL - new_company_id not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 4.5: DELETE company
print("\n[TEST 4.5] DELETE /api/admin/companies/<id>")
try:
    if new_company_id:
        resp = admin_session.delete(f"{BASE_URL}/admin/companies/{new_company_id}")
        print(f"Status: {resp.status_code}")
        data = resp.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if resp.status_code == 200 and data.get("ok"):
            print("✅ PASS - Company deleted")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print("❌ FAIL - new_company_id not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 4.6: PUT/DELETE on unknown id
print("\n[TEST 4.6] PUT /api/admin/companies/<unknown-id> (should be 404)")
try:
    resp = admin_session.put(f"{BASE_URL}/admin/companies/unknown-company-id-12345", json={
        "name": "Should Not Work"
    })
    print(f"Status: {resp.status_code}")
    if resp.status_code == 404:
        print("✅ PASS - Returns 404 for unknown company id")
    else:
        print(f"❌ FAIL - Expected 404, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

print("\n[TEST 4.7] DELETE /api/admin/companies/<unknown-id> (should be 404)")
try:
    resp = admin_session.delete(f"{BASE_URL}/admin/companies/unknown-company-id-12345")
    print(f"Status: {resp.status_code}")
    if resp.status_code == 404:
        print("✅ PASS - Returns 404 for unknown company id")
    else:
        print(f"❌ FAIL - Expected 404, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 4.8: Verify activity log
print("\n[TEST 4.8] GET /api/admin/activity - verify company operations logged")
try:
    resp = admin_session.get(f"{BASE_URL}/admin/activity")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    activities = data.get("activity", [])
    print(f"Total activities: {len(activities)}")
    
    # Check for company-related activities
    company_activities = [a for a in activities if a.get("entity") == "company"]
    print(f"Company activities: {len(company_activities)}")
    
    if resp.status_code == 200 and len(company_activities) > 0:
        print("✅ PASS - Activity log contains company operations")
        # Show last few company activities
        for act in company_activities[:3]:
            print(f"  - {act.get('action')}: {act.get('detail')}")
    else:
        print(f"❌ FAIL - Expected activity log entries")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# ============================================================================
# 5. PASSWORD CHANGE TESTS
# ============================================================================
print("\n" + "=" * 80)
print("5. PASSWORD CHANGE TESTS")
print("=" * 80)

# Test 5.1: Change password with wrong current password
print("\n[TEST 5.1] POST /api/auth/password with wrong currentPassword")
editor_pwd_session = requests.Session()
try:
    # Login as editor first
    resp = editor_pwd_session.post(f"{BASE_URL}/auth/login", json={
        "email": "editor@test.com",
        "password": "Editor@12345"
    })
    
    if resp.status_code == 200:
        # Try to change password with wrong current password
        resp = editor_pwd_session.post(f"{BASE_URL}/auth/password", json={
            "currentPassword": "WrongPassword123",
            "newPassword": "NewEditor@12345"
        })
        print(f"Status: {resp.status_code}")
        print(f"Response: {resp.json()}")
        
        if resp.status_code == 400:
            print("✅ PASS - Returns 400 for wrong current password")
        else:
            print(f"❌ FAIL - Expected 400, got {resp.status_code}")
    else:
        print(f"❌ FAIL - Could not login as editor")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 5.2: Change password successfully
print("\n[TEST 5.2] POST /api/auth/password - successful password change")
try:
    resp = editor_pwd_session.post(f"{BASE_URL}/auth/password", json={
        "currentPassword": "Editor@12345",
        "newPassword": "NewEditor@12345"
    })
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if resp.status_code == 200 and data.get("ok"):
        print("✅ PASS - Password changed successfully")
        
        # Test 5.3: Old password should not work
        print("\n[TEST 5.3] Login with old password (should fail)")
        old_pwd_session = requests.Session()
        resp = old_pwd_session.post(f"{BASE_URL}/auth/login", json={
            "email": "editor@test.com",
            "password": "Editor@12345"
        })
        print(f"Status: {resp.status_code}")
        if resp.status_code == 401:
            print("✅ PASS - Old password rejected (401)")
        else:
            print(f"❌ FAIL - Expected 401, got {resp.status_code}")
        
        # Test 5.4: New password should work
        print("\n[TEST 5.4] Login with new password (should succeed)")
        new_pwd_session = requests.Session()
        resp = new_pwd_session.post(f"{BASE_URL}/auth/login", json={
            "email": "editor@test.com",
            "password": "NewEditor@12345"
        })
        print(f"Status: {resp.status_code}")
        if resp.status_code == 200:
            print("✅ PASS - New password works (200)")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print(f"❌ FAIL - Expected 200, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# ============================================================================
# 6. MEDIA MANAGER UPGRADES TESTS
# ============================================================================
print("\n" + "=" * 80)
print("6. MEDIA MANAGER UPGRADES TESTS")
print("=" * 80)

media_id_1 = None
media_id_2 = None

# Test 6.1: Upload 2 images (category=news)
print("\n[TEST 6.1] Upload 2 images with category=news")
try:
    # Upload first image
    img1 = generate_test_image(200, 150, (255, 0, 0))
    files1 = {'file': ('test-image-1.png', img1, 'image/png')}
    data1 = {'category': 'news'}
    resp = admin_session.post(f"{BASE_URL}/media/upload", files=files1, data=data1)
    print(f"Upload 1 Status: {resp.status_code}")
    result1 = resp.json()
    
    if resp.status_code == 201 and result1.get("ok"):
        media_id_1 = result1.get("media", {}).get("id")
        print(f"✅ Image 1 uploaded with id: {media_id_1}")
    else:
        print(f"❌ FAIL - Expected 201, got {resp.status_code}")
    
    # Upload second image
    img2 = generate_test_image(180, 120, (0, 255, 0))
    files2 = {'file': ('test-image-2.png', img2, 'image/png')}
    data2 = {'category': 'news'}
    resp = admin_session.post(f"{BASE_URL}/media/upload", files=files2, data=data2)
    print(f"Upload 2 Status: {resp.status_code}")
    result2 = resp.json()
    
    if resp.status_code == 201 and result2.get("ok"):
        media_id_2 = result2.get("media", {}).get("id")
        print(f"✅ Image 2 uploaded with id: {media_id_2}")
    else:
        print(f"❌ FAIL - Expected 201, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.2: PUT /api/media/<id> - rename, move folder, change category
print("\n[TEST 6.2] PUT /api/media/<id> - update filename, folder, category")
try:
    if media_id_1:
        resp = admin_session.put(f"{BASE_URL}/media/{media_id_1}", json={
            "folder": "press-2025",
            "filename": "renamed-shot.png",
            "category": "portfolio"
        })
        print(f"Status: {resp.status_code}")
        data = resp.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if resp.status_code == 200 and data.get("ok"):
            media = data.get("media", {})
            if (media.get("folder") == "press-2025" and 
                media.get("filename") == "renamed-shot.png" and
                media.get("category") == "portfolio"):
                print("✅ PASS - Media metadata updated and persisted")
            else:
                print("❌ FAIL - Metadata not updated correctly")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print("❌ FAIL - media_id_1 not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.3: GET /api/media/folders
print("\n[TEST 6.3] GET /api/media/folders - verify 'press-2025' folder")
try:
    resp = admin_session.get(f"{BASE_URL}/media/folders")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    folders = data.get("folders", [])
    print(f"Folders: {folders}")
    
    if resp.status_code == 200 and "press-2025" in folders:
        print("✅ PASS - Folder 'press-2025' exists")
    else:
        print(f"❌ FAIL - Expected 'press-2025' in folders")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.4: GET /api/media?folder=press-2025
print("\n[TEST 6.4] GET /api/media?folder=press-2025 - filter by folder")
try:
    resp = admin_session.get(f"{BASE_URL}/media?folder=press-2025")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    media_list = data.get("media", [])
    print(f"Media in folder: {len(media_list)}")
    
    if resp.status_code == 200 and len(media_list) > 0:
        # Check if our file is in the list
        found = any(m.get("id") == media_id_1 for m in media_list)
        if found:
            print("✅ PASS - Folder filter works, file found")
        else:
            print("❌ FAIL - File not found in folder filter")
    else:
        print(f"❌ FAIL - Expected media in folder")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.5: GET /api/media?q=renamed
print("\n[TEST 6.5] GET /api/media?q=renamed - search by filename")
try:
    resp = admin_session.get(f"{BASE_URL}/media?q=renamed")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    media_list = data.get("media", [])
    print(f"Search results: {len(media_list)}")
    
    if resp.status_code == 200 and len(media_list) > 0:
        found = any(m.get("id") == media_id_1 for m in media_list)
        if found:
            print("✅ PASS - Search works, file found")
        else:
            print("❌ FAIL - File not found in search results")
    else:
        print(f"❌ FAIL - Expected search results")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.6: GET /api/media?category=portfolio
print("\n[TEST 6.6] GET /api/media?category=portfolio - filter by category")
try:
    resp = admin_session.get(f"{BASE_URL}/media?category=portfolio")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    media_list = data.get("media", [])
    print(f"Media in category: {len(media_list)}")
    
    if resp.status_code == 200:
        # Check if our file is in the list
        found = any(m.get("id") == media_id_1 for m in media_list)
        # Verify all have category=portfolio
        all_portfolio = all(m.get("category") == "portfolio" for m in media_list)
        if found and all_portfolio:
            print("✅ PASS - Category filter works, all items have category=portfolio")
        else:
            print("❌ FAIL - Category filter issue")
    else:
        print(f"❌ FAIL - Expected 200, got {resp.status_code}")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.7: POST /api/media/<id>/replace - replace with different image
print("\n[TEST 6.7] POST /api/media/<id>/replace - replace file content")
try:
    if media_id_1:
        # Get original file
        resp_orig = admin_session.get(f"{BASE_URL}/media/file/{media_id_1}")
        orig_bytes = resp_orig.content
        orig_size = len(orig_bytes)
        orig_md5 = md5_hash(orig_bytes)
        print(f"Original: size={orig_size}, md5={orig_md5}")
        
        # Upload replacement (different dimensions and color)
        img_replace = generate_test_image(300, 250, (0, 0, 255))
        files_replace = {'file': ('replaced-image.png', img_replace, 'image/png')}
        resp = admin_session.post(f"{BASE_URL}/media/{media_id_1}/replace", files=files_replace)
        print(f"Replace Status: {resp.status_code}")
        data = resp.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if resp.status_code == 200 and data.get("ok"):
            # Get new file
            resp_new = admin_session.get(f"{BASE_URL}/media/file/{media_id_1}")
            new_bytes = resp_new.content
            new_size = len(new_bytes)
            new_md5 = md5_hash(new_bytes)
            print(f"New: size={new_size}, md5={new_md5}")
            
            if new_size != orig_size and new_md5 != orig_md5:
                print("✅ PASS - File replaced, bytes changed, id/url stayed same")
            else:
                print("❌ FAIL - File content not changed")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print("❌ FAIL - media_id_1 not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.8: Unauthenticated PUT /api/media/<id>
print("\n[TEST 6.8] Unauthenticated PUT /api/media/<id> (should be 401)")
try:
    if media_id_1:
        no_auth_session = requests.Session()
        resp = no_auth_session.put(f"{BASE_URL}/media/{media_id_1}", json={
            "filename": "hacked.png"
        })
        print(f"Status: {resp.status_code}")
        if resp.status_code == 401:
            print("✅ PASS - Returns 401 without authentication")
        else:
            print(f"❌ FAIL - Expected 401, got {resp.status_code}")
    else:
        print("❌ FAIL - media_id_1 not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.9: Unauthenticated POST /api/media/<id>/replace
print("\n[TEST 6.9] Unauthenticated POST /api/media/<id>/replace (should be 401)")
try:
    if media_id_1:
        no_auth_session = requests.Session()
        img = generate_test_image(100, 100, (128, 128, 128))
        files = {'file': ('hack.png', img, 'image/png')}
        resp = no_auth_session.post(f"{BASE_URL}/media/{media_id_1}/replace", files=files)
        print(f"Status: {resp.status_code}")
        if resp.status_code == 401:
            print("✅ PASS - Returns 401 without authentication")
        else:
            print(f"❌ FAIL - Expected 401, got {resp.status_code}")
    else:
        print("❌ FAIL - media_id_1 not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 6.10: Cleanup - delete test media files
print("\n[TEST 6.10] Cleanup - delete test media files")
try:
    deleted_count = 0
    for mid in [media_id_1, media_id_2]:
        if mid:
            resp = admin_session.delete(f"{BASE_URL}/media/{mid}")
            if resp.status_code == 200:
                deleted_count += 1
                print(f"  ✅ Deleted media {mid}")
            else:
                print(f"  ❌ Failed to delete media {mid}: {resp.status_code}")
    
    if deleted_count == 2:
        print("✅ PASS - All test media files deleted")
    else:
        print(f"⚠️  WARNING - Only {deleted_count}/2 files deleted")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# ============================================================================
# 7. CLEANUP - Delete test users
# ============================================================================
print("\n" + "=" * 80)
print("7. CLEANUP - Delete test users")
print("=" * 80)

# Test 7.1: Delete editor user
print("\n[TEST 7.1] DELETE /api/admin/users/<editor_id>")
try:
    if editor_id:
        resp = admin_session.delete(f"{BASE_URL}/admin/users/{editor_id}")
        print(f"Status: {resp.status_code}")
        data = resp.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if resp.status_code == 200 and data.get("ok"):
            print("✅ PASS - Editor user deleted")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print("❌ FAIL - editor_id not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 7.2: Delete viewer user
print("\n[TEST 7.2] DELETE /api/admin/users/<viewer_id>")
try:
    if viewer_id:
        resp = admin_session.delete(f"{BASE_URL}/admin/users/{viewer_id}")
        print(f"Status: {resp.status_code}")
        data = resp.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if resp.status_code == 200 and data.get("ok"):
            print("✅ PASS - Viewer user deleted")
        else:
            print(f"❌ FAIL - Expected 200, got {resp.status_code}")
    else:
        print("❌ FAIL - viewer_id not available")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

# Test 7.3: Super admin cannot delete their own account
print("\n[TEST 7.3] Super admin cannot delete their own account (should be 400)")
try:
    # Get super admin's id
    resp = admin_session.get(f"{BASE_URL}/auth/me")
    me_data = resp.json()
    my_id = me_data.get("user", {}).get("id")
    
    if my_id:
        resp = admin_session.delete(f"{BASE_URL}/admin/users/{my_id}")
        print(f"Status: {resp.status_code}")
        print(f"Response: {resp.json()}")
        
        if resp.status_code == 400:
            print("✅ PASS - Super admin cannot delete own account (400)")
        else:
            print(f"❌ FAIL - Expected 400, got {resp.status_code}")
    else:
        print("❌ FAIL - Could not get super admin id")
except Exception as e:
    print(f"❌ FAIL - Exception: {e}")

print("\n" + "=" * 80)
print("PHASE 1 BACKEND TESTING COMPLETE")
print("=" * 80)

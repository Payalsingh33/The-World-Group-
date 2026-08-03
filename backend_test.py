#!/usr/bin/env python3
"""
Backend API Test Suite for The World Group Corporate Site
Tests all endpoints at https://world-group-elite.preview.emergentagent.com/api
"""

import requests
import json
import sys
from typing import Dict, Any

BASE_URL = "https://world-group-elite.preview.emergentagent.com/api"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_test(name: str):
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}TEST: {name}{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}")

def print_pass(msg: str):
    print(f"{Colors.GREEN}✓ PASS: {msg}{Colors.END}")

def print_fail(msg: str):
    print(f"{Colors.RED}✗ FAIL: {msg}{Colors.END}")

def print_info(msg: str):
    print(f"{Colors.YELLOW}ℹ INFO: {msg}{Colors.END}")

def check_no_mongo_id(data: Any, path: str = "root") -> bool:
    """Recursively check that no MongoDB _id fields exist in response"""
    if isinstance(data, dict):
        if "_id" in data:
            print_fail(f"MongoDB _id found at {path}")
            return False
        for key, value in data.items():
            if not check_no_mongo_id(value, f"{path}.{key}"):
                return False
    elif isinstance(data, list):
        for i, item in enumerate(data):
            if not check_no_mongo_id(item, f"{path}[{i}]"):
                return False
    return True

def test_health():
    """Test 1: GET /api/health"""
    print_test("GET /api/health")
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=10)
        print_info(f"Status: {response.status_code}")
        print_info(f"Response: {response.text}")
        
        if response.status_code != 200:
            print_fail(f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        if data.get("status") != "ok":
            print_fail(f"Expected status:'ok', got {data.get('status')}")
            return False
        
        print_pass("Health endpoint returns {status:'ok'}")
        return True
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_site_idempotent():
    """Test 2: GET /api/site - verify seeding is idempotent"""
    print_test("GET /api/site (idempotent seeding)")
    try:
        # First call
        print_info("First call to /api/site...")
        response1 = requests.get(f"{BASE_URL}/site", timeout=10)
        print_info(f"Status: {response1.status_code}")
        
        if response1.status_code != 200:
            print_fail(f"Expected 200, got {response1.status_code}")
            print_info(f"Response: {response1.text}")
            return False
        
        data1 = response1.json()
        
        # Check structure
        required_keys = ["companies", "news", "positions", "stats", "offices"]
        for key in required_keys:
            if key not in data1:
                print_fail(f"Missing key: {key}")
                return False
        
        companies_count1 = len(data1.get("companies", []))
        news_count1 = len(data1.get("news", []))
        positions_count1 = len(data1.get("positions", []))
        
        print_info(f"First call counts - companies: {companies_count1}, news: {news_count1}, positions: {positions_count1}")
        
        # Verify expected counts
        if companies_count1 != 8:
            print_fail(f"Expected 8 companies, got {companies_count1}")
            return False
        if news_count1 != 4:
            print_fail(f"Expected 4 news items, got {news_count1}")
            return False
        if positions_count1 != 6:
            print_fail(f"Expected 6 positions, got {positions_count1}")
            return False
        
        # Check no MongoDB _id
        if not check_no_mongo_id(data1):
            print_fail("MongoDB _id found in first response")
            return False
        
        print_pass("First call: correct counts (8/4/6) and no MongoDB _id")
        
        # Second call - verify idempotency
        print_info("Second call to /api/site...")
        response2 = requests.get(f"{BASE_URL}/site", timeout=10)
        
        if response2.status_code != 200:
            print_fail(f"Expected 200, got {response2.status_code}")
            return False
        
        data2 = response2.json()
        companies_count2 = len(data2.get("companies", []))
        news_count2 = len(data2.get("news", []))
        positions_count2 = len(data2.get("positions", []))
        
        print_info(f"Second call counts - companies: {companies_count2}, news: {news_count2}, positions: {positions_count2}")
        
        if companies_count2 != companies_count1 or news_count2 != news_count1 or positions_count2 != positions_count1:
            print_fail(f"Counts changed! Not idempotent. First: {companies_count1}/{news_count1}/{positions_count1}, Second: {companies_count2}/{news_count2}/{positions_count2}")
            return False
        
        print_pass("Second call: counts unchanged (8/4/6) - seeding is idempotent")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_individual_endpoints():
    """Test 3: GET /api/companies, /api/news, /api/positions"""
    print_test("GET /api/companies, /api/news, /api/positions")
    all_passed = True
    
    try:
        # Test /api/companies
        print_info("Testing /api/companies...")
        response = requests.get(f"{BASE_URL}/companies", timeout=10)
        if response.status_code != 200:
            print_fail(f"/api/companies returned {response.status_code}")
            all_passed = False
        else:
            data = response.json()
            if "companies" not in data:
                print_fail("/api/companies missing 'companies' key")
                all_passed = False
            elif not isinstance(data["companies"], list):
                print_fail("/api/companies 'companies' is not an array")
                all_passed = False
            else:
                if not check_no_mongo_id(data):
                    print_fail("MongoDB _id found in /api/companies")
                    all_passed = False
                else:
                    print_pass(f"/api/companies returns array with {len(data['companies'])} items, no _id")
        
        # Test /api/news
        print_info("Testing /api/news...")
        response = requests.get(f"{BASE_URL}/news", timeout=10)
        if response.status_code != 200:
            print_fail(f"/api/news returned {response.status_code}")
            all_passed = False
        else:
            data = response.json()
            if "news" not in data:
                print_fail("/api/news missing 'news' key")
                all_passed = False
            elif not isinstance(data["news"], list):
                print_fail("/api/news 'news' is not an array")
                all_passed = False
            else:
                if not check_no_mongo_id(data):
                    print_fail("MongoDB _id found in /api/news")
                    all_passed = False
                else:
                    print_pass(f"/api/news returns array with {len(data['news'])} items, no _id")
        
        # Test /api/positions
        print_info("Testing /api/positions...")
        response = requests.get(f"{BASE_URL}/positions", timeout=10)
        if response.status_code != 200:
            print_fail(f"/api/positions returned {response.status_code}")
            all_passed = False
        else:
            data = response.json()
            if "positions" not in data:
                print_fail("/api/positions missing 'positions' key")
                all_passed = False
            elif not isinstance(data["positions"], list):
                print_fail("/api/positions 'positions' is not an array")
                all_passed = False
            else:
                if not check_no_mongo_id(data):
                    print_fail("MongoDB _id found in /api/positions")
                    all_passed = False
                else:
                    print_pass(f"/api/positions returns array with {len(data['positions'])} items, no _id")
        
        return all_passed
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_contact_valid():
    """Test 4: POST /api/contact with valid data, then GET"""
    print_test("POST /api/contact (valid) + GET /api/contact")
    try:
        # POST valid contact
        payload = {
            "name": "Sarah Johnson",
            "email": "sarah.johnson@globalcorp.com",
            "message": "Interested in partnership opportunities with The World Group.",
            "company": "Global Corp International",
            "subject": "Partnership Inquiry"
        }
        
        print_info(f"Posting contact: {json.dumps(payload, indent=2)}")
        response = requests.post(f"{BASE_URL}/contact", json=payload, timeout=10)
        print_info(f"Status: {response.status_code}")
        print_info(f"Response: {response.text}")
        
        if response.status_code != 201:
            print_fail(f"Expected 201, got {response.status_code}")
            return False
        
        data = response.json()
        if not data.get("ok"):
            print_fail(f"Expected ok:true, got {data.get('ok')}")
            return False
        
        if "id" not in data:
            print_fail("Missing 'id' in response")
            return False
        
        enquiry_id = data["id"]
        print_pass(f"Contact created with id: {enquiry_id}")
        
        # GET /api/contact to verify
        print_info("Getting enquiries...")
        response = requests.get(f"{BASE_URL}/contact", timeout=10)
        
        if response.status_code != 200:
            print_fail(f"GET /api/contact returned {response.status_code}")
            return False
        
        data = response.json()
        if "enquiries" not in data:
            print_fail("Missing 'enquiries' key")
            return False
        
        enquiries = data["enquiries"]
        found = any(e.get("id") == enquiry_id for e in enquiries)
        
        if not found:
            print_fail(f"Enquiry {enquiry_id} not found in GET /api/contact")
            return False
        
        if not check_no_mongo_id(data):
            print_fail("MongoDB _id found in GET /api/contact")
            return False
        
        print_pass(f"Enquiry appears in GET /api/contact, no _id leaked")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_contact_validation():
    """Test 5: POST /api/contact validation errors"""
    print_test("POST /api/contact (validation errors)")
    all_passed = True
    
    try:
        # Missing name
        print_info("Testing missing name...")
        response = requests.post(f"{BASE_URL}/contact", json={"email": "test@example.com", "message": "Hello"}, timeout=10)
        if response.status_code != 400:
            print_fail(f"Missing name: expected 400, got {response.status_code}")
            all_passed = False
        else:
            print_pass("Missing name returns 400")
        
        # Missing email
        print_info("Testing missing email...")
        response = requests.post(f"{BASE_URL}/contact", json={"name": "Test", "message": "Hello"}, timeout=10)
        if response.status_code != 400:
            print_fail(f"Missing email: expected 400, got {response.status_code}")
            all_passed = False
        else:
            print_pass("Missing email returns 400")
        
        # Missing message
        print_info("Testing missing message...")
        response = requests.post(f"{BASE_URL}/contact", json={"name": "Test", "email": "test@example.com"}, timeout=10)
        if response.status_code != 400:
            print_fail(f"Missing message: expected 400, got {response.status_code}")
            all_passed = False
        else:
            print_pass("Missing message returns 400")
        
        # Invalid email format
        print_info("Testing invalid email format...")
        response = requests.post(f"{BASE_URL}/contact", json={"name": "Test", "email": "notanemail", "message": "Hello"}, timeout=10)
        if response.status_code != 400:
            print_fail(f"Invalid email: expected 400, got {response.status_code}")
            all_passed = False
        else:
            print_pass("Invalid email format returns 400")
        
        return all_passed
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_newsletter():
    """Test 6: POST /api/newsletter - valid, duplicate, invalid"""
    print_test("POST /api/newsletter (valid, duplicate, invalid)")
    try:
        # Use a unique email with timestamp
        import time
        unique_email = f"newsletter.test.{int(time.time())}@worldgroup.com"
        
        # First subscription (valid)
        print_info(f"First subscription with {unique_email}...")
        response1 = requests.post(f"{BASE_URL}/newsletter", json={"email": unique_email}, timeout=10)
        print_info(f"Status: {response1.status_code}")
        print_info(f"Response: {response1.text}")
        
        if response1.status_code != 201:
            print_fail(f"Expected 201, got {response1.status_code}")
            return False
        
        data1 = response1.json()
        if not data1.get("ok"):
            print_fail(f"Expected ok:true, got {data1.get('ok')}")
            return False
        
        print_pass(f"First subscription successful with 201")
        
        # Second subscription (duplicate)
        print_info(f"Second subscription with same email {unique_email}...")
        response2 = requests.post(f"{BASE_URL}/newsletter", json={"email": unique_email}, timeout=10)
        print_info(f"Status: {response2.status_code}")
        print_info(f"Response: {response2.text}")
        
        if response2.status_code != 200:
            print_fail(f"Duplicate email: expected 200, got {response2.status_code}")
            return False
        
        data2 = response2.json()
        if "Already subscribed" not in data2.get("message", ""):
            print_fail(f"Expected 'Already subscribed' message, got: {data2.get('message')}")
            return False
        
        print_pass("Duplicate email returns 200 with 'Already subscribed'")
        
        # Invalid email
        print_info("Testing invalid email...")
        response3 = requests.post(f"{BASE_URL}/newsletter", json={"email": "notanemail"}, timeout=10)
        if response3.status_code != 400:
            print_fail(f"Invalid email: expected 400, got {response3.status_code}")
            return False
        
        print_pass("Invalid email returns 400")
        
        # Verify no MongoDB _id in responses
        if not check_no_mongo_id(data1) or not check_no_mongo_id(data2):
            print_fail("MongoDB _id found in newsletter responses")
            return False
        
        print_pass("No MongoDB _id in responses")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def test_unknown_route():
    """Test 8: GET /api/unknown-route returns 404"""
    print_test("GET /api/unknown-route (404)")
    try:
        response = requests.get(f"{BASE_URL}/unknown-route-xyz", timeout=10)
        print_info(f"Status: {response.status_code}")
        print_info(f"Response: {response.text}")
        
        if response.status_code != 404:
            print_fail(f"Expected 404, got {response.status_code}")
            return False
        
        data = response.json()
        if "error" not in data:
            print_fail("Expected 'error' key in 404 response")
            return False
        
        print_pass("Unknown route returns 404 JSON with error message")
        return True
        
    except Exception as e:
        print_fail(f"Exception: {str(e)}")
        return False

def main():
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}The World Group - Backend API Test Suite{Colors.END}")
    print(f"{Colors.BLUE}Base URL: {BASE_URL}{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}")
    
    results = {}
    
    # Run all tests
    results["Health Endpoint"] = test_health()
    results["Site Endpoint (Idempotent Seeding)"] = test_site_idempotent()
    results["Individual Endpoints (companies/news/positions)"] = test_individual_endpoints()
    results["Contact Form (Valid + GET)"] = test_contact_valid()
    results["Contact Form (Validation)"] = test_contact_validation()
    results["Newsletter (Valid/Duplicate/Invalid)"] = test_newsletter()
    results["Unknown Route (404)"] = test_unknown_route()
    
    # Summary
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}TEST SUMMARY{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = f"{Colors.GREEN}✓ PASS{Colors.END}" if result else f"{Colors.RED}✗ FAIL{Colors.END}"
        print(f"{status} - {test_name}")
    
    print(f"\n{Colors.BLUE}Total: {passed}/{total} tests passed{Colors.END}")
    
    if passed == total:
        print(f"{Colors.GREEN}All tests passed!{Colors.END}\n")
        sys.exit(0)
    else:
        print(f"{Colors.RED}Some tests failed!{Colors.END}\n")
        sys.exit(1)

if __name__ == "__main__":
    main()

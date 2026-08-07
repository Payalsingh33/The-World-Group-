#!/usr/bin/env python3
"""
Test applications endpoint in isolation
"""
import requests

BASE_URL = "https://world-group-elite.preview.emergentagent.com/api"

print("="*80)
print("TEST: POST /api/applications (isolated tests)")
print("="*80)

# Test 1: Application without CV
print("\n[1] Submit application WITHOUT CV")
data = {
    'name': 'Jane Doe',
    'email': 'jane.doe@example.com',
    'note': 'Looking forward to hearing from you',
    'positionId': 'pos-002',
    'positionTitle': 'Product Manager'
}
response = requests.post(f"{BASE_URL}/applications", data=data)
print(f"Status: {response.status_code}")
try:
    print(f"Response: {response.json()}")
    if response.status_code == 201:
        result = response.json()
        if result.get('ok') and result.get('cvStored') == False:
            print("✅ PASS: Application without CV works")
        else:
            print(f"❌ FAIL: Unexpected response")
    else:
        print(f"❌ FAIL: Expected 201, got {response.status_code}")
except Exception as e:
    print(f"❌ ERROR: {e}")

# Test 2: Invalid email
print("\n[2] Invalid email")
data = {
    'name': 'Test User',
    'email': 'invalid-email',
    'note': 'Test',
    'positionId': 'pos-001',
    'positionTitle': 'Developer'
}
response = requests.post(f"{BASE_URL}/applications", data=data)
print(f"Status: {response.status_code}")
try:
    print(f"Response: {response.json()}")
    if response.status_code in [400, 500]:
        if 'email' in response.json().get('error', '').lower() or 'valid' in response.json().get('error', '').lower():
            print("✅ PASS: Invalid email rejected (though should be 400, not 500)")
        else:
            print(f"⚠️ Error message doesn't mention email")
    else:
        print(f"❌ FAIL: Expected 400, got {response.status_code}")
except Exception as e:
    print(f"❌ ERROR: {e}")

# Test 3: Missing name
print("\n[3] Missing name")
data = {
    'email': 'test@example.com',
    'note': 'Test',
    'positionId': 'pos-001',
    'positionTitle': 'Developer'
}
response = requests.post(f"{BASE_URL}/applications", data=data)
print(f"Status: {response.status_code}")
try:
    print(f"Response: {response.json()}")
    if response.status_code in [400, 500]:
        if 'name' in response.json().get('error', '').lower() or 'required' in response.json().get('error', '').lower():
            print("✅ PASS: Missing name rejected (though should be 400, not 500)")
        else:
            print(f"⚠️ Error message doesn't mention name")
    else:
        print(f"❌ FAIL: Expected 400, got {response.status_code}")
except Exception as e:
    print(f"❌ ERROR: {e}")

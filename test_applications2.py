#!/usr/bin/env python3
"""
Test applications endpoint with proper content types
"""
import requests

BASE_URL = "https://world-group-elite.preview.emergentagent.com/api"

print("="*80)
print("TEST: POST /api/applications with different content types")
print("="*80)

# Test 1: Application without CV using multipart (empty file field)
print("\n[1] Submit application WITHOUT CV (using multipart with no cv field)")
data = {
    'name': 'Jane Doe',
    'email': 'jane.doe@example.com',
    'note': 'Looking forward to hearing from you',
    'positionId': 'pos-002',
    'positionTitle': 'Product Manager'
}
# Send as multipart but without cv file
response = requests.post(f"{BASE_URL}/applications", data=data)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")

# Test 2: Try with explicit multipart
print("\n[2] Submit application WITHOUT CV (explicit multipart)")
from requests_toolbelt.multipart.encoder import MultipartEncoder
mp_encoder = MultipartEncoder(
    fields={
        'name': 'Jane Doe 2',
        'email': 'jane.doe2@example.com',
        'note': 'Looking forward to hearing from you',
        'positionId': 'pos-002',
        'positionTitle': 'Product Manager'
    }
)
response = requests.post(
    f"{BASE_URL}/applications",
    data=mp_encoder,
    headers={'Content-Type': mp_encoder.content_type}
)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
if response.status_code == 201:
    result = response.json()
    if result.get('ok') and result.get('cvStored') == False:
        print("✅ PASS: Application without CV works")

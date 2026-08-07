#!/usr/bin/env python3
"""
Test applications endpoint validation with proper multipart
"""
import requests
from requests_toolbelt.multipart.encoder import MultipartEncoder
import io
from PIL import Image
import random

BASE_URL = "https://world-group-elite.preview.emergentagent.com/api"

def generate_image(width, height, format='JPEG', quality=85):
    """Generate a random noise image"""
    img = Image.new('RGB', (width, height))
    pixels = img.load()
    for i in range(width):
        for j in range(height):
            pixels[i, j] = (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
    buffer = io.BytesIO()
    img.save(buffer, format=format, quality=quality)
    buffer.seek(0)
    return buffer.getvalue()

print("="*80)
print("TEST: POST /api/applications validation (proper multipart)")
print("="*80)

# Test 1: Invalid email
print("\n[1] Invalid email")
mp_encoder = MultipartEncoder(
    fields={
        'name': 'Test User',
        'email': 'invalid-email',
        'note': 'Test',
        'positionId': 'pos-001',
        'positionTitle': 'Developer'
    }
)
response = requests.post(
    f"{BASE_URL}/applications",
    data=mp_encoder,
    headers={'Content-Type': mp_encoder.content_type}
)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
if response.status_code in [400, 500]:
    error_msg = response.json().get('error', '').lower()
    if 'email' in error_msg or 'valid' in error_msg:
        if response.status_code == 400:
            print("✅ PASS: Invalid email rejected with 400")
        else:
            print("⚠️ MINOR: Invalid email rejected but with 500 instead of 400")
    else:
        print(f"❌ FAIL: Error message doesn't mention email: {error_msg}")
else:
    print(f"❌ FAIL: Expected 400, got {response.status_code}")

# Test 2: Missing name
print("\n[2] Missing name")
mp_encoder = MultipartEncoder(
    fields={
        'email': 'test@example.com',
        'note': 'Test',
        'positionId': 'pos-001',
        'positionTitle': 'Developer'
    }
)
response = requests.post(
    f"{BASE_URL}/applications",
    data=mp_encoder,
    headers={'Content-Type': mp_encoder.content_type}
)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
if response.status_code in [400, 500]:
    error_msg = response.json().get('error', '').lower()
    if 'name' in error_msg or 'required' in error_msg:
        if response.status_code == 400:
            print("✅ PASS: Missing name rejected with 400")
        else:
            print("⚠️ MINOR: Missing name rejected but with 500 instead of 400")
    else:
        print(f"❌ FAIL: Error message doesn't mention name: {error_msg}")
else:
    print(f"❌ FAIL: Expected 400, got {response.status_code}")

# Test 3: CV that is JPEG (not PDF)
print("\n[3] CV that is JPEG (not PDF)")
img_data = generate_image(400, 300, 'JPEG', 85)
mp_encoder = MultipartEncoder(
    fields={
        'name': 'Test User',
        'email': 'test@example.com',
        'note': 'Test',
        'positionId': 'pos-001',
        'positionTitle': 'Developer',
        'cv': ('resume.jpg', img_data, 'image/jpeg')
    }
)
response = requests.post(
    f"{BASE_URL}/applications",
    data=mp_encoder,
    headers={'Content-Type': mp_encoder.content_type}
)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
if response.status_code in [400, 500]:
    error_msg = response.json().get('error', '').lower()
    if 'unsupported' in error_msg or 'type' in error_msg or 'pdf' in error_msg:
        if response.status_code == 400:
            print("✅ PASS: JPEG CV rejected with 400")
        else:
            print("⚠️ MINOR: JPEG CV rejected but with 500 instead of 400")
    else:
        print(f"❌ FAIL: Error message doesn't mention file type: {error_msg}")
else:
    print(f"❌ FAIL: Expected 400, got {response.status_code}")

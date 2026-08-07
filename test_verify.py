#!/usr/bin/env python3
"""
Quick verification tests for specific scenarios
"""
import requests
import io
from PIL import Image
import random
import hashlib
import uuid

BASE_URL = "https://world-group-elite.preview.emergentagent.com/api"

def generate_image(width, height, format='JPEG', quality=85):
    """Generate a random noise image of specified size"""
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
print("TEST: Negative cases for /api/media/upload")
print("="*80)

# Test 1: Wrong mime type
print("\n[1] Upload .txt file (wrong mime)")
files = {'file': ('test.txt', b'This is a text file', 'text/plain')}
data = {'category': 'news'}
response = requests.post(f"{BASE_URL}/media/upload", files=files, data=data)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
if response.status_code == 400:
    print("✅ PASS")
else:
    print(f"❌ FAIL: Expected 400")

# Test 2: Missing file
print("\n[2] Missing file")
data = {'category': 'news'}
response = requests.post(f"{BASE_URL}/media/upload", data=data)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
if response.status_code == 400:
    print("✅ PASS")
else:
    print(f"❌ FAIL: Expected 400")

# Test 3: category=resumes with image
print("\n[3] category=resumes with image (should only accept PDF)")
img_data = generate_image(400, 300, 'JPEG', 85)
files = {'file': ('test.jpg', img_data, 'image/jpeg')}
data = {'category': 'resumes'}
response = requests.post(f"{BASE_URL}/media/upload", files=files, data=data)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
if response.status_code == 400:
    print("✅ PASS")
else:
    print(f"❌ FAIL: Expected 400")

# Test 4: Invalid category
print("\n[4] Invalid category")
img_data = generate_image(400, 300, 'JPEG', 85)
files = {'file': ('test.jpg', img_data, 'image/jpeg')}
data = {'category': 'invalid_category'}
response = requests.post(f"{BASE_URL}/media/upload", files=files, data=data)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
if response.status_code == 400:
    print("✅ PASS")
else:
    print(f"❌ FAIL: Expected 400")

print("\n" + "="*80)
print("TEST: Chunked upload with smaller file (~10MB)")
print("="*80)

# Generate a ~10MB image
print("\nGenerating ~10MB image...")
large_img = generate_image(2500, 2500, 'PNG', 95)
original_size = len(large_img)
original_md5 = hashlib.md5(large_img).hexdigest()
print(f"Generated image size: {original_size} bytes (~{original_size/1024/1024:.2f}MB)")
print(f"Original MD5: {original_md5}")

# Split into 4MB chunks
CHUNK_SIZE = 4 * 1024 * 1024
chunks = []
offset = 0
while offset < len(large_img):
    chunk = large_img[offset:offset + CHUNK_SIZE]
    chunks.append(chunk)
    offset += CHUNK_SIZE

print(f"Split into {len(chunks)} chunks")

upload_id = str(uuid.uuid4())
filename = "large-test-10mb.png"
content_type = "image/png"
category = "portfolio"

# Upload chunks
for i, chunk in enumerate(chunks):
    print(f"\nUploading chunk {i+1}/{len(chunks)} ({len(chunk)} bytes)")
    files = {'chunk': (f'chunk-{i}', chunk, 'application/octet-stream')}
    data = {
        'uploadId': upload_id,
        'index': str(i),
        'total': str(len(chunks)),
        'filename': filename,
        'contentType': content_type,
        'category': category,
        'size': str(original_size)
    }
    response = requests.post(f"{BASE_URL}/media/chunk", files=files, data=data)
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Response: {result}")
    
    if i < len(chunks) - 1:
        if response.status_code == 200 and result.get('ok') and not result.get('done'):
            print(f"✅ Chunk {i+1} accepted")
        else:
            print(f"❌ Chunk {i+1} failed")
            break
    else:
        if response.status_code == 201 and result.get('ok') and result.get('done'):
            print(f"✅ Upload complete")
            media = result['media']
            
            # Verify download
            print(f"\nVerifying download...")
            file_response = requests.get(f"{BASE_URL.replace('/api', '')}{media['url']}")
            if file_response.status_code == 200:
                downloaded_size = len(file_response.content)
                downloaded_md5 = hashlib.md5(file_response.content).hexdigest()
                print(f"Downloaded size: {downloaded_size}")
                print(f"Downloaded MD5: {downloaded_md5}")
                
                if downloaded_size == original_size and downloaded_md5 == original_md5:
                    print("✅ PASS: File reassembly is byte-perfect")
                else:
                    print("❌ FAIL: Size or MD5 mismatch")
            else:
                print(f"❌ FAIL: Download returned {file_response.status_code}")
        else:
            print(f"❌ Final chunk failed")

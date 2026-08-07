#!/usr/bin/env python3
"""
Test chunked upload with file under 15MB limit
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
print("TEST: Chunked upload with file UNDER 15MB limit")
print("="*80)

# Generate a ~10MB image (under 15MB limit)
print("\nGenerating ~10MB image...")
large_img = generate_image(2200, 2200, 'PNG', 90)
original_size = len(large_img)
original_md5 = hashlib.md5(large_img).hexdigest()
print(f"Generated image size: {original_size} bytes (~{original_size/1024/1024:.2f}MB)")
print(f"Original MD5: {original_md5}")

if original_size > 15 * 1024 * 1024:
    print("⚠️ Image is still over 15MB, trying smaller...")
    large_img = generate_image(1800, 1800, 'PNG', 85)
    original_size = len(large_img)
    original_md5 = hashlib.md5(large_img).hexdigest()
    print(f"New image size: {original_size} bytes (~{original_size/1024/1024:.2f}MB)")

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
filename = "large-test-under-15mb.png"
content_type = "image/png"
category = "portfolio"

# Upload chunks
success = True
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
            success = False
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
                print(f"Downloaded size: {downloaded_size} bytes")
                print(f"Downloaded MD5: {downloaded_md5}")
                print(f"Expected size: {original_size} bytes")
                print(f"Expected MD5: {original_md5}")
                
                if downloaded_size == original_size:
                    print("✅ Size matches")
                    if downloaded_md5 == original_md5:
                        print("✅ PASS: File reassembly is byte-perfect (MD5 match)")
                    else:
                        print("❌ FAIL: MD5 mismatch")
                else:
                    print(f"❌ FAIL: Size mismatch")
            else:
                print(f"❌ FAIL: Download returned {file_response.status_code}")
        else:
            print(f"❌ Final chunk failed")
            success = False

if success:
    print("\n✅ CHUNKED UPLOAD TEST PASSED")
else:
    print("\n❌ CHUNKED UPLOAD TEST FAILED")

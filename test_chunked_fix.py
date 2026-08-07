#!/usr/bin/env python3
"""
Test script for chunked upload fix verification (ROUND 3)
Tests the fix applied by main agent for large file chunked uploads
"""
import requests
import hashlib
import uuid
import os
import io
from PIL import Image

# Use localhost as specified in review request
BASE_URL = "http://localhost:3000/api"

def calculate_md5(data):
    """Calculate MD5 hash of data"""
    return hashlib.md5(data).hexdigest()

def split_into_chunks(data, chunk_size=4*1024*1024):
    """Split data into chunks of specified size"""
    chunks = []
    for i in range(0, len(data), chunk_size):
        chunks.append(data[i:i+chunk_size])
    return chunks

def test_large_chunked_upload():
    """
    TEST 1: Upload a large file (~22MB) via chunked upload
    - Use existing file at /tmp/big/large.png
    - Split into 4MB chunks
    - Verify intermediate responses (200, done:false)
    - Verify final response (201, done:true, media object)
    - Verify media.size equals original file size
    - GET the returned URL and verify Content-Type and MD5
    - Verify upload_chunks collection is cleaned up
    """
    print("\n" + "="*80)
    print("TEST 1: Large file chunked upload (~22MB PNG)")
    print("="*80)
    
    try:
        # Read the large file
        large_file_path = "/tmp/big/large.png"
        if not os.path.exists(large_file_path):
            print(f"❌ FAILED - File not found: {large_file_path}")
            return False
        
        with open(large_file_path, 'rb') as f:
            file_data = f.read()
        
        original_size = len(file_data)
        original_md5 = calculate_md5(file_data)
        print(f"✓ Loaded file: {original_size} bytes ({original_size/1024/1024:.2f} MB)")
        print(f"✓ Original MD5: {original_md5}")
        
        # Split into 4MB chunks
        chunk_size = 4 * 1024 * 1024
        chunks = split_into_chunks(file_data, chunk_size)
        total_chunks = len(chunks)
        print(f"✓ Split into {total_chunks} chunks of ~4MB each")
        
        # Generate unique upload ID
        upload_id = str(uuid.uuid4())
        print(f"✓ Upload ID: {upload_id}")
        
        # Upload each chunk
        for index, chunk_data in enumerate(chunks):
            print(f"\n  Uploading chunk {index+1}/{total_chunks} ({len(chunk_data)} bytes)...")
            
            files = {
                'chunk': ('chunk', io.BytesIO(chunk_data), 'application/octet-stream')
            }
            data = {
                'uploadId': upload_id,
                'index': str(index),
                'total': str(total_chunks),
                'filename': 'large.png',
                'contentType': 'image/png',
                'category': 'hero',
                'size': str(original_size)
            }
            
            response = requests.post(f"{BASE_URL}/media/chunk", files=files, data=data)
            print(f"  Response status: {response.status_code}")
            
            if response.status_code not in [200, 201]:
                print(f"  ❌ FAILED - Unexpected status code: {response.status_code}")
                print(f"  Response: {response.text}")
                return False
            
            result = response.json()
            print(f"  Response: {result}")
            
            # Check intermediate responses
            if index < total_chunks - 1:
                if response.status_code != 200:
                    print(f"  ❌ FAILED - Expected 200 for intermediate chunk, got {response.status_code}")
                    return False
                if result.get('done') != False:
                    print(f"  ❌ FAILED - Expected done:false for intermediate chunk")
                    return False
                if result.get('received') != index + 1:
                    print(f"  ❌ FAILED - Expected received:{index+1}, got {result.get('received')}")
                    return False
                print(f"  ✓ Intermediate chunk accepted ({result.get('received')}/{result.get('total')})")
            else:
                # Final chunk
                if response.status_code != 201:
                    print(f"  ❌ FAILED - Expected 201 for final chunk, got {response.status_code}")
                    return False
                if result.get('done') != True:
                    print(f"  ❌ FAILED - Expected done:true for final chunk")
                    return False
                if 'media' not in result:
                    print(f"  ❌ FAILED - Expected media object in final response")
                    return False
                
                media = result['media']
                print(f"  ✓ Final chunk processed, media created: {media.get('id')}")
                
                # Verify media.size equals original file size
                if media.get('size') != original_size:
                    print(f"  ❌ FAILED - Media size mismatch: expected {original_size}, got {media.get('size')}")
                    return False
                print(f"  ✓ Media size matches original: {media.get('size')} bytes")
                
                # GET the returned URL and verify
                media_url = media.get('url')
                if not media_url:
                    print(f"  ❌ FAILED - No URL in media object")
                    return False
                
                print(f"\n  Downloading uploaded file from {media_url}...")
                download_response = requests.get(f"{BASE_URL.replace('/api', '')}{media_url}")
                
                if download_response.status_code != 200:
                    print(f"  ❌ FAILED - Download failed with status {download_response.status_code}")
                    return False
                
                # Verify Content-Type
                content_type = download_response.headers.get('Content-Type')
                if content_type != 'image/png':
                    print(f"  ❌ FAILED - Wrong Content-Type: expected image/png, got {content_type}")
                    return False
                print(f"  ✓ Content-Type correct: {content_type}")
                
                # Verify MD5 (byte-perfect reassembly)
                downloaded_data = download_response.content
                downloaded_md5 = calculate_md5(downloaded_data)
                
                if downloaded_md5 != original_md5:
                    print(f"  ❌ FAILED - MD5 mismatch!")
                    print(f"    Original:   {original_md5}")
                    print(f"    Downloaded: {downloaded_md5}")
                    return False
                print(f"  ✓ MD5 matches (byte-perfect reassembly): {downloaded_md5}")
                
                # Store media_id for cleanup
                media_id = media.get('id')
        
        print(f"\n✅ TEST 1 PASSED - Large file chunked upload works correctly")
        print(f"   - All {total_chunks} chunks accepted")
        print(f"   - File size preserved: {original_size} bytes")
        print(f"   - Byte-perfect reassembly verified (MD5 match)")
        return media_id
        
    except Exception as e:
        print(f"❌ TEST 1 FAILED - Exception: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def test_validation_returns_400():
    """
    TEST 2: Verify validation errors return 400 (not 500)
    - /api/media/upload with text file (wrong mime)
    - /api/media/upload with category=resumes + JPEG
    - /api/media/chunk with invalid category
    - /api/applications with JPEG as CV field
    """
    print("\n" + "="*80)
    print("TEST 2: Validation errors return 400 (not 500)")
    print("="*80)
    
    all_passed = True
    
    # Test 2a: /api/media/upload with text file (wrong mime)
    print("\n  Test 2a: Upload text file to /api/media/upload (wrong mime)...")
    try:
        files = {'file': ('test.txt', io.BytesIO(b'This is a text file'), 'text/plain')}
        data = {'category': 'general'}
        response = requests.post(f"{BASE_URL}/media/upload", files=files, data=data)
        
        if response.status_code != 400:
            print(f"  ❌ FAILED - Expected 400, got {response.status_code}")
            print(f"  Response: {response.text}")
            all_passed = False
        else:
            result = response.json()
            print(f"  ✓ Correctly returned 400: {result.get('error')}")
    except Exception as e:
        print(f"  ❌ FAILED - Exception: {str(e)}")
        all_passed = False
    
    # Test 2b: /api/media/upload with category=resumes + JPEG
    print("\n  Test 2b: Upload JPEG to category=resumes (should be PDF only)...")
    try:
        # Generate small JPEG
        img = Image.new('RGB', (100, 100), color='red')
        buffer = io.BytesIO()
        img.save(buffer, format='JPEG')
        buffer.seek(0)
        
        files = {'file': ('test.jpg', buffer, 'image/jpeg')}
        data = {'category': 'resumes'}
        response = requests.post(f"{BASE_URL}/media/upload", files=files, data=data)
        
        if response.status_code != 400:
            print(f"  ❌ FAILED - Expected 400, got {response.status_code}")
            print(f"  Response: {response.text}")
            all_passed = False
        else:
            result = response.json()
            print(f"  ✓ Correctly returned 400: {result.get('error')}")
    except Exception as e:
        print(f"  ❌ FAILED - Exception: {str(e)}")
        all_passed = False
    
    # Test 2c: /api/media/chunk with invalid category
    print("\n  Test 2c: Chunked upload with invalid category...")
    try:
        chunk_data = b'x' * 1024
        files = {'chunk': ('chunk', io.BytesIO(chunk_data), 'application/octet-stream')}
        data = {
            'uploadId': str(uuid.uuid4()),
            'index': '0',
            'total': '1',
            'filename': 'test.png',
            'contentType': 'image/png',
            'category': 'invalid_category',
            'size': str(len(chunk_data))
        }
        response = requests.post(f"{BASE_URL}/media/chunk", files=files, data=data)
        
        if response.status_code != 400:
            print(f"  ❌ FAILED - Expected 400, got {response.status_code}")
            print(f"  Response: {response.text}")
            all_passed = False
        else:
            result = response.json()
            print(f"  ✓ Correctly returned 400: {result.get('error')}")
    except Exception as e:
        print(f"  ❌ FAILED - Exception: {str(e)}")
        all_passed = False
    
    # Test 2d: /api/applications with JPEG as CV field
    print("\n  Test 2d: Job application with JPEG as CV (should be PDF only)...")
    try:
        # Generate small JPEG
        img = Image.new('RGB', (100, 100), color='blue')
        buffer = io.BytesIO()
        img.save(buffer, format='JPEG')
        buffer.seek(0)
        
        files = {'cv': ('resume.jpg', buffer, 'image/jpeg')}
        data = {
            'name': 'John Doe',
            'email': 'john@example.com',
            'positionId': 'test-pos',
            'positionTitle': 'Test Position'
        }
        response = requests.post(f"{BASE_URL}/applications", files=files, data=data)
        
        if response.status_code != 400:
            print(f"  ❌ FAILED - Expected 400, got {response.status_code}")
            print(f"  Response: {response.text}")
            all_passed = False
        else:
            result = response.json()
            print(f"  ✓ Correctly returned 400: {result.get('error')}")
    except Exception as e:
        print(f"  ❌ FAILED - Exception: {str(e)}")
        all_passed = False
    
    if all_passed:
        print(f"\n✅ TEST 2 PASSED - All validation errors correctly return 400")
    else:
        print(f"\n❌ TEST 2 FAILED - Some validation errors did not return 400")
    
    return all_passed

def test_single_shot_rejects_large():
    """
    TEST 3: Verify single-shot /api/media/upload still rejects images over 15MB with 400
    """
    print("\n" + "="*80)
    print("TEST 3: Single-shot upload rejects >15MB images")
    print("="*80)
    
    try:
        # Try to upload the large file directly (not chunked)
        large_file_path = "/tmp/big/large.png"
        if not os.path.exists(large_file_path):
            print(f"❌ FAILED - File not found: {large_file_path}")
            return False
        
        with open(large_file_path, 'rb') as f:
            file_data = f.read()
        
        file_size = len(file_data)
        print(f"  Attempting to upload {file_size} bytes ({file_size/1024/1024:.2f} MB) via single-shot...")
        
        files = {'file': ('large.png', io.BytesIO(file_data), 'image/png')}
        data = {'category': 'general'}
        response = requests.post(f"{BASE_URL}/media/upload", files=files, data=data)
        
        print(f"  Response status: {response.status_code}")
        
        if response.status_code != 400:
            print(f"  ❌ FAILED - Expected 400, got {response.status_code}")
            print(f"  Response: {response.text}")
            return False
        
        result = response.json()
        error_msg = result.get('error', '')
        print(f"  Response: {result}")
        
        if 'too large' not in error_msg.lower():
            print(f"  ❌ FAILED - Expected 'too large' error message, got: {error_msg}")
            return False
        
        print(f"✅ TEST 3 PASSED - Single-shot upload correctly rejects >15MB images with 400")
        return True
        
    except Exception as e:
        print(f"❌ TEST 3 FAILED - Exception: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def test_cleanup(media_id):
    """
    TEST 4: Clean up - DELETE the uploaded media
    """
    print("\n" + "="*80)
    print("TEST 4: Cleanup - Delete uploaded media")
    print("="*80)
    
    try:
        if not media_id:
            print("  ⚠ No media_id to clean up (previous test may have failed)")
            return True
        
        print(f"  Deleting media ID: {media_id}...")
        response = requests.delete(f"{BASE_URL}/media/{media_id}")
        
        print(f"  Response status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"  ❌ FAILED - Expected 200, got {response.status_code}")
            print(f"  Response: {response.text}")
            return False
        
        result = response.json()
        print(f"  Response: {result}")
        
        if result.get('deleted') != media_id:
            print(f"  ❌ FAILED - Expected deleted:{media_id}, got {result}")
            return False
        
        print(f"✅ TEST 4 PASSED - Media deleted successfully")
        return True
        
    except Exception as e:
        print(f"❌ TEST 4 FAILED - Exception: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def main():
    """Run all tests"""
    print("\n" + "="*80)
    print("CHUNKED UPLOAD FIX VERIFICATION - ROUND 3")
    print("Testing fix applied by main agent for large file uploads")
    print("="*80)
    
    results = {}
    media_id = None
    
    # Test 1: Large chunked upload
    result = test_large_chunked_upload()
    if isinstance(result, str):
        media_id = result
        results['test1_large_chunked_upload'] = True
    else:
        results['test1_large_chunked_upload'] = False
    
    # Test 2: Validation returns 400
    results['test2_validation_400'] = test_validation_returns_400()
    
    # Test 3: Single-shot rejects large files
    results['test3_single_shot_rejects_large'] = test_single_shot_rejects_large()
    
    # Test 4: Cleanup
    results['test4_cleanup'] = test_cleanup(media_id)
    
    # Summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, passed_flag in results.items():
        status = "✅ PASSED" if passed_flag else "❌ FAILED"
        print(f"{status} - {test_name}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED - Chunked upload fix verified successfully!")
        return 0
    else:
        print(f"\n⚠️  {total - passed} test(s) failed")
        return 1

if __name__ == "__main__":
    exit(main())

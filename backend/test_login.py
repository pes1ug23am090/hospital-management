"""Test login endpoint"""
import requests
import json

url = "http://localhost:8000/auth/login"
data = {
    "username": "admin",
    "password": "admin123"
}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response Headers: {dict(response.headers)}")
    print(f"Response Text: {response.text}")
    if response.status_code == 200:
        result = response.json()
        print(f"\n[SUCCESS] Login works!")
        print(f"Token: {result.get('access_token', 'N/A')[:50]}...")
    else:
        try:
            error_detail = response.json()
            print(f"\n[ERROR] Login failed:")
            print(f"  Detail: {error_detail.get('detail', 'Unknown error')}")
        except:
            print(f"\n[ERROR] Login failed: {response.text}")
except Exception as e:
    print(f"[ERROR] {e}")
    import traceback
    traceback.print_exc()


import requests
from concurrent.futures import ThreadPoolExecutor
from collections import Counter

url = "http://127.0.0.1:5000/api/data"
headers = {"X-User-ID": "test_user_001"}

def send_request(_):
    response = requests.get(url, headers=headers)
    return response.status_code

print("Starting Concurrent Request Test...")

with ThreadPoolExecutor(max_workers=30) as executor:
    results = list(executor.map(send_request, range(30)))

counts = Counter(results)

print("Total Requests:", len(results))
print("Allowed Requests (200):", counts[200])
print("Blocked Requests (429):", counts[429])
print("Other Responses:", sum(v for k, v in counts.items() if k not in (200, 429)))

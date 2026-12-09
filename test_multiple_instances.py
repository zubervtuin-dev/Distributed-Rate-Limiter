import requests

user = "distributed_test_user"
headers = {"X-User-ID": user}

servers = [
    "http://127.0.0.1:5000/api/data",
    "http://127.0.0.1:5001/api/data"
]

print("Testing shared Redis counter...")

for i in range(1, 13):
    url = servers[(i - 1) % 2]
    response = requests.get(url, headers=headers)
    print(f"Request {i} via port {url.split(':')[2].split('/')[0]}: {response.status_code}")

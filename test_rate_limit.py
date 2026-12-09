import requests

url = "http://127.0.0.1:5000/api/data"

headers = {
    "X-User-ID": "student_003"
}

for i in range(1, 12):
    response = requests.get(url, headers=headers)

    print(
        f"Request {i}: "
        f"Status Code = {response.status_code}"
    )

    print(response.json())
    print("-------------------")

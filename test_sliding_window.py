from backend.algorithms.sliding_window import check_sliding_window

user_id = "sliding_test_user"

print("Starting Sliding Window Test...")

for i in range(1, 12):
    allowed, remaining = check_sliding_window(
        user_id,
        limit=10,
        window=60
    )

    if allowed:
        print(f"Request {i}: ALLOWED | Remaining: {remaining}")
    else:
        print(f"Request {i}: BLOCKED")

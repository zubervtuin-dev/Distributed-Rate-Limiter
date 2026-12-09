from backend.algorithms.token_bucket import check_token_bucket

user_id = "token_test_user"

print("Starting Token Bucket Test...")

for i in range(1, 13):
    allowed, remaining = check_token_bucket(
        user_id,
        capacity=10,
        refill_rate=1
    )

    if allowed:
        print(f"Request {i}: ALLOWED | Remaining tokens: {remaining}")
    else:
        print(f"Request {i}: BLOCKED")

import time
from backend.redis_client import redis_client

def check_sliding_window(user_id, limit=10, window=60):
    key = f"sliding_window:{user_id}"
    now = time.time()
    window_start = now - window

    pipe = redis_client.pipeline()

    pipe.zremrangebyscore(key, 0, window_start)
    pipe.zcard(key)

    results = pipe.execute()
    current_count = results[1]

    if current_count >= limit:
        return False, 0

    request_id = f"{now}:{time.time_ns()}"

    pipe = redis_client.pipeline()
    pipe.zadd(key, {request_id: now})
    pipe.expire(key, window)
    pipe.execute()

    remaining = limit - current_count - 1

    return True, remaining

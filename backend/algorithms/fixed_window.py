import redis
from backend.redis_client import redis_client

FIXED_WINDOW_SCRIPT = """
local current = redis.call('INCR', KEYS[1])

if current == 1 then
    redis.call('EXPIRE', KEYS[1], ARGV[1])
end

if current > tonumber(ARGV[2]) then
    return {0, 0}
end

return {1, tonumber(ARGV[2]) - current}
"""

def check_rate_limit(user_id, limit=10, window=60):
    if not user_id:
        raise ValueError("User ID is required")

    if limit < 1 or window < 1:
        raise ValueError("Limit and window must be positive")

    key = f"rate_limit:{user_id}"

    result = redis_client.eval(
        FIXED_WINDOW_SCRIPT,
        1,
        key,
        window,
        limit
    )

    return bool(result[0]), int(result[1])

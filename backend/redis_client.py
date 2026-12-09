import redis

redis_client = redis.Redis(
    host="localhost",
    port=6379,
    decode_responses=True,
    socket_connect_timeout=3,
    socket_timeout=3,
    health_check_interval=30
)


def check_redis_connection():
    try:
        return redis_client.ping()

    except redis.RedisError as error:
        print("Redis connection failed:", error)
        return False

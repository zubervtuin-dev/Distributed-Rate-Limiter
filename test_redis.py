from backend.redis_client import check_redis_connection

if check_redis_connection():
    print("Redis Connected Successfully!")
else:
    print("Redis Connection Failed!")
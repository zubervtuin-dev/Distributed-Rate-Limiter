from backend.database.mysql_client import get_db_connection

def get_dashboard_stats():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT
                    COUNT(*) AS total_requests,
                    SUM(CASE WHEN status_code = 200 THEN 1 ELSE 0 END) AS allowed_requests,
                    SUM(CASE WHEN status_code = 429 THEN 1 ELSE 0 END) AS blocked_requests,
                    COUNT(DISTINCT user_id) AS active_users
                FROM request_logs
            """)

            result = cursor.fetchone()

        return result

    finally:
        connection.close()

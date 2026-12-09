from backend.database.mysql_client import get_db_connection

def save_request_log(user_id, endpoint, status_code):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            sql = """
                INSERT INTO request_logs
                (user_id, endpoint, status_code)
                VALUES (%s, %s, %s)
            """
            cursor.execute(sql, (user_id, endpoint, status_code))

        connection.commit()

    finally:
        connection.close()


def get_recent_logs():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT id, user_id, endpoint, status_code, created_at
                FROM request_logs
                ORDER BY id DESC
                LIMIT 20
            """)
            return cursor.fetchall()

    finally:
        connection.close()

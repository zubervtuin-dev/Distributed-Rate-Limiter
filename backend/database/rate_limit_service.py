from backend.database.mysql_client import get_db_connection

def set_user_rate_limit(user_id, request_limit, window_seconds):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id FROM users WHERE user_id = %s",
                (user_id,)
            )
            user = cursor.fetchone()

            if not user:
                cursor.execute(
                    "INSERT INTO users (user_id, username) VALUES (%s, %s)",
                    (user_id, user_id)
                )

            cursor.execute(
                "SELECT id FROM rate_limits WHERE user_id = %s",
                (user_id,)
            )
            existing = cursor.fetchone()

            if existing:
                cursor.execute(
                    """
                    UPDATE rate_limits
                    SET request_limit = %s, window_seconds = %s
                    WHERE user_id = %s
                    """,
                    (request_limit, window_seconds, user_id)
                )
            else:
                cursor.execute(
                    """
                    INSERT INTO rate_limits
                    (user_id, request_limit, window_seconds)
                    VALUES (%s, %s, %s)
                    """,
                    (user_id, request_limit, window_seconds)
                )

        connection.commit()
        return True

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def get_user_rate_limit(user_id):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT request_limit, window_seconds
                FROM rate_limits
                WHERE user_id = %s
                """,
                (user_id,)
            )
            return cursor.fetchone()

    finally:
        connection.close()

from backend.database.mysql_client import test_mysql_connection

result = test_mysql_connection()

if result:
    print("MySQL Connected Successfully!")
    print("Database:", result["db_name"])
else:
    print("MySQL Connection Failed!")

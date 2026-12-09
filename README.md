Distributed Rate Limiter Dashboard

A Distributed Rate Limiter Dashboard is a web-based application designed to control, monitor, and manage API request traffic across multiple server instances using Redis.

The project implements the Fixed Window Rate Limiting Algorithm and provides an administrative dashboard for monitoring API requests, managing user-specific limits, viewing analytics, and generating simulated traffic.

---

1. Introduction

In modern web applications, multiple users send requests to servers simultaneously. Handling too many requests can overload servers, reduce performance, and affect service availability.

A Rate Limiter controls the number of requests a user can make within a specified time period.

This project implements a Distributed Rate Limiter using Flask and Redis. Redis maintains shared request counters so that multiple backend instances can enforce a consistent request limit.

The system also provides a web dashboard for administrators to monitor and manage rate-limiting activities.

2. Problem Statement

The main problem is to enforce a consistent request quota for each user across multiple server instances.

When independent servers maintain separate request counters, users may exceed the intended request limit by distributing requests across different instances.

Therefore, a centralized and reliable mechanism is required to maintain shared counters and perform atomic request updates and limit checks.

3. Objectives

- Enforce configurable request limits per user.
- Maintain shared rate-limit information across multiple Flask instances.
- Use Redis for centralized request counting.
- Implement atomic counter updates using Redis Lua scripting.
- Provide secure administrator authentication.
- Monitor API requests and response status codes.
- Maintain request logs and dashboard statistics.
- Allow administrators to configure custom rate limits.
- Generate simulated traffic for testing and demonstration.

4. Technologies Used

Technology| Purpose
Python| Backend programming
Flask| REST API development
Redis| Distributed request counter
MySQL| Database and request records
PyMySQL| Python-MySQL connectivity
HTML| Frontend structure
CSS| Frontend styling
JavaScript| Dynamic dashboard functionality
Chart.js| Graphical analytics
Flask-CORS| Frontend-backend communication
python-dotenv| Environment configuration
Git and GitHub| Version control

5. System Architecture

The system follows a frontend-backend architecture.

Frontend

The frontend provides an interactive dashboard for administrators. It communicates with the backend through HTTP requests and displays information received in JSON format.

Backend

The backend is developed using Flask. It handles administrator authentication, API requests, rate-limit checking, request logging, statistics, and traffic generation.

Redis

Redis stores shared request counters. It allows multiple backend instances to access the same rate-limit information.

MySQL Database

MySQL is used for persistent database operations such as storing and retrieving request logs and related application information.

Architecture Flow

       ADMIN / USER
             |
             v
      FRONTEND DASHBOARD
       HTML / CSS / JS
             |
             v
       FLASK BACKEND
             |
       +-----+------+
       |            |
       v            v
     REDIS        MYSQL
       |            |
       v            v
  Rate Limit     Request Logs
   Counters       and Data
       |            |
       +-----+------+
             |
             v
       JSON RESPONSE
             |
             v
      FRONTEND DISPLAY

6. Frontend Development

The frontend provides a user-friendly interface for managing and monitoring the Distributed Rate Limiter.

It is developed using HTML, CSS, and JavaScript.

6.1 Dashboard

The Dashboard provides an overview of system activity and important statistics.

It helps administrators understand API usage and monitor the current system status.

6.2 Analytics

The Analytics section displays graphical representations of request statistics.

Chart.js is used to visualize API activity and make statistical information easier to understand.

6.3 Custom Rate Limit

This section allows administrators to configure request limits for individual users.

The administrator can specify:

- User ID
- Request Limit
- Time Window in Seconds

6.4 Request Monitoring

The system maintains request logs containing user information, API endpoint details, response status codes, and timestamps.

6.5 Admin Login

The administrator must authenticate before accessing protected dashboard operations.

6.6 Traffic Generator

The Traffic Generator creates simulated API traffic for testing the rate-limiting mechanism.

Administrators can configure requests per second and the number of simulated users.

7. Backend Development

The backend is developed using Python and Flask.

It handles the application logic and provides REST API endpoints.

Main Backend Components

app.py

- Initializes the Flask application.
- Configures sessions and CORS.
- Handles administrator authentication.
- Provides public and protected API endpoints.
- Handles rate-limit checking.
- Provides dashboard statistics and request logs.
- Controls the traffic generator.

algorithms/fixed_window.py

Implements the Fixed Window Rate Limiting Algorithm.

redis_client.py

Handles Redis connection and health checking.

database/log_service.py

Handles request logging and retrieval of recent logs.

database/stats_service.py

Provides dashboard statistics.

database/rate_limit_service.py

Handles custom user-specific rate-limit configurations.

traffic_generator.py

Generates simulated API traffic for testing.

8. Rate Limiting Algorithm

The project uses the Fixed Window Rate Limiting Algorithm.

Definition

The Fixed Window Algorithm divides time into fixed intervals. Each user is allowed to make a specified number of requests within one interval.

For example:

- Request Limit: 10
- Time Window: 60 seconds

A user can make a maximum of 10 allowed requests within the configured window.

After the limit is reached, additional requests are rejected until the next window begins.

Working Process

1. A user sends an API request.
2. The backend identifies the user using the User ID.
3. The system retrieves the user's configured request limit.
4. Redis checks and updates the request counter.
5. If the request is within the limit, access is allowed.
6. If the request exceeds the limit, the server returns HTTP 429.
7. The counter expires according to the configured time window.

Algorithm Flow

       START
          |
          v
    Receive Request
          |
          v
     Identify User
          |
          v
    Get Rate Limit
          |
          v
    Check Redis Counter
          |
          v
   Is Limit Available?
       /       \
     YES        NO
      |          |
      v          v
  Allow       Reject
  Request     Request
      |          |
      v          v
  HTTP 200    HTTP 429
       \        /
          v
         END

9. Role of Redis

Redis is an in-memory data store used to maintain shared request counters.

In a distributed environment, multiple backend instances must access the same rate-limit information.

Redis provides centralized storage for these counters.

Why Redis?

- Fast read and write operations.
- Shared storage across multiple backend instances.
- Automatic key expiration using TTL.
- Atomic operations using Lua scripts.
- Suitable for real-time rate limiting.

Atomic Operations

The project uses a Redis Lua script for atomic counter update and decision-making.

This prevents concurrent requests from incorrectly bypassing the configured request limit.

10. Database Management

The project uses MySQL for persistent database operations.

PyMySQL provides connectivity between Python and MySQL.

Database service modules separate logging, statistics, and custom rate-limit operations from the main Flask application.

11. API Endpoints

Public APIs

Endpoint| Method| Description
"/"| GET| Check backend status
"/health"| GET| Check Redis health
"/api/data"| GET| Access rate-limited API

Admin APIs

Endpoint| Method| Description
"/api/admin/login"| POST| Administrator login
"/api/admin/session"| GET| Check login session
"/api/admin/logout"| POST| Administrator logout
"/api/admin/stats"| GET| Retrieve dashboard statistics
"/api/admin/logs"| GET| Retrieve recent request logs
"/api/admin/rate-limits"| POST| Update custom rate limits
"/api/admin/rate-limits/<user_id>"| GET| Retrieve a user's rate limit
"/api/admin/traffic/start"| POST| Start traffic generation
"/api/admin/traffic/stop"| POST| Stop traffic generation
"/api/admin/traffic/status"| GET| Check traffic generator status

12. Default Rate Limit Configuration

The default configuration in the backend is:

Parameter| Value
Default Request Limit| 10
Default Time Window| 60 seconds
HTTP Success Status| 200
HTTP Rate Limit Status| 429
Redis Failure Status| 503

Custom request limits can be configured for individual users through the administrator dashboard.

13. Project Directory Structure

Distributed-Rate-Limiter/
│
├── backend/
│   ├── algorithms/
│   │   └── fixed_window.py
│   │
│   ├── database/
│   │   ├── log_service.py
│   │   ├── stats_service.py
│   │   └── rate_limit_service.py
│   │
│   ├── app.py
│   ├── redis_client.py
│   └── traffic_generator.py
│
├── frontend/
│   ├── index.html
│   ├── CSS files
│   └── JavaScript files
│
├── backup/
│
├── requirements.txt
├── .gitignore
└── README.md

Note: The frontend filenames above are illustrative. Actual filenames should match the repository.

14. Installation and Execution

Prerequisites

- Python installed on the system.
- Redis server installed and running.
- MySQL server installed and configured.
- Git installed.
- Visual Studio Code or another code editor.

Step 1: Clone Repository

git clone https://github.com/zubervtuin-dev/Distributed-Rate-Limiter.git

Step 2: Open Project Directory

cd Distributed-Rate-Limiter

Step 3: Create Virtual Environment

python -m venv venv

Step 4: Activate Virtual Environment

Windows PowerShell:

.\venv\Scripts\Activate.ps1

Step 5: Install Dependencies

python -m pip install -r requirements.txt

Step 6: Configure Environment Variables

Create a ".env" file in the project root directory.

Configure the required variables:

ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD_HASH=your_password_hash
SECRET_KEY=your_secret_key

Configure Redis and MySQL connection settings according to the project's configuration.

Do not upload ".env" to GitHub.

Step 7: Start Redis and MySQL

Ensure that Redis and MySQL services are running and their connection settings are correct.

Step 8: Start Backend

python -m backend.app

The backend runs at:

http://127.0.0.1:5000

Step 9: Start Frontend

Open the frontend folder using VS Code Live Server or another suitable static web server.

The frontend should run on the configured frontend address and port.
python -m http.server 8000 --bind 127.0.0.1 --directory frontend

15. Testing

The application can be tested using the following operations:

- Check backend health.
- Check Redis connectivity.
- Log in as administrator.
- Send API requests using different User IDs.
- Verify allowed requests.
- Exceed the configured request limit.
- Verify HTTP 429 responses.
- Configure custom rate limits.
- Check request logs and dashboard statistics.
- Start and stop automatic traffic generation.

16. Expected Results

The system is designed to provide the following results:

- Requests within the configured limit are accepted.
- Requests exceeding the limit are rejected.
- Redis maintains shared request counters.
- Multiple backend instances use centralized rate-limit information.
- Administrators can configure individual user limits.
- Request activity can be monitored through the dashboard.
- Simulated traffic can be generated for testing.

17. Advantages

- Centralized request management.
- Consistent rate limiting across server instances.
- Improved API traffic control.
- Fast counter operations using Redis.
- Configurable user-specific limits.
- Real-time monitoring through a web dashboard.
- Modular backend architecture.

18. Limitations

- Redis and MySQL services must be available for their respective operations.
- The current implementation uses the Fixed Window algorithm.
- Production deployment requires additional security and infrastructure configuration.
- Traffic generator results depend on the local testing environment.

19. Future Enhancements

- Cloud-based deployment.
- Support for additional rate-limiting algorithms.
- Advanced analytics and reporting.
- Improved monitoring and alerting.
- Enhanced administrator management.

20. Conclusion

The Distributed Rate Limiter Dashboard provides a centralized approach to controlling API request traffic across multiple server instances.

By combining Flask, Redis, MySQL, and web technologies, the project provides request control, administrator management, traffic monitoring, and analytics.

The system demonstrates how distributed rate limiting can help maintain consistent request quotas and improve API traffic management.

---

Project: Distributed Rate Limiter Dashboard

GitHub Repository: https://github.com/zubervtuin-dev/Distributed-Rate-Limiter

Developed for: Academic Mini Project

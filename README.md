Distributed Rate Limiter Dashboard

A web-based Distributed Rate Limiter Dashboard developed using Flask, Redis, Python, and JavaScript.

1. Project Overview

The Distributed Rate Limiter is designed to control the number of requests made by users within a specific time period across multiple server instances.

It uses Redis as a shared storage system to maintain request counters and ensure consistent rate limiting.

2. Objectives

- Enforce configurable request limits for users.
- Share rate-limit data across multiple server instances.
- Use Redis for centralized request tracking.
- Provide an admin dashboard to monitor API activity.
- Maintain request logs and dashboard statistics.
- Support custom rate limits for individual users.

3. Technologies Used

- Python
- Flask
- Redis
- MySQL
- HTML
- CSS
- JavaScript
- Chart.js

4. Key Features

- Admin Login and Authentication
- Distributed Rate Limiting
- Fixed Window Algorithm
- Redis-based Request Counter
- Custom User Rate Limits
- Request Logging
- Dashboard Analytics
- Automatic Traffic Generator
- API Health Monitoring

5. Project Structure

Distributed-Rate-Limiter/
│
├── backend/
│   ├── algorithms/
│   ├── database/
│   ├── app.py
│   ├── redis_client.py
│   └── traffic_generator.py
│
├── frontend/
├── requirements.txt
├── README.md
└── .gitignore

6. Installation and Setup

Step 1: Clone the Repository

git clone https://github.com/zubervtuin-dev/Distributed-Rate-Limiter.git

Step 2: Open Project Folder

cd Distributed-Rate-Limiter

Step 3: Create Virtual Environment

python -m venv venv

Step 4: Activate Virtual Environment

Windows:

.\venv\Scripts\Activate.ps1

Step 5: Install Dependencies

python -m pip install -r requirements.txt

Step 6: Configure Environment Variables

Create a ".env" file and configure:

- ADMIN_USERNAME
- ADMIN_PASSWORD_HASH
- SECRET_KEY
- Redis connection settings required by the project

Never upload your actual ".env" file or secret credentials to GitHub.

Step 7: Start Redis Server

Make sure Redis is installed and running.

Step 8: Run Backend

python -m backend.app

7. API Endpoints

Endpoint| Method| Purpose
"/"| GET| Backend status
"/health"| GET| Redis health check
"/api/data"| GET| Rate-limited API
"/api/admin/login"| POST| Admin login
"/api/admin/session"| GET| Check admin session
"/api/admin/logout"| POST| Admin logout
"/api/admin/stats"| GET| Dashboard statistics
"/api/admin/logs"| GET| Request logs
"/api/admin/rate-limits"| POST| Update user limits
"/api/admin/traffic/start"| POST| Start traffic generator
"/api/admin/traffic/stop"| POST| Stop traffic generator

8. Rate Limiting

The project uses the Fixed Window Rate Limiting Algorithm.

Default configuration:

- Request Limit: 10 requests
- Time Window: 60 seconds

Custom limits can also be configured for individual users.

9. Future Enhancements

- Improved monitoring and analytics.
- Enhanced dashboard visualizations.
- Deployment on a cloud platform.

10. License

This project is developed for academic purposes.

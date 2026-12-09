# Distributed Rate Limiter

## Project Overview
A distributed API throttling system using Python, Flask, Redis and MySQL.

## Features
- Fixed Window, Sliding Window and Token Bucket algorithms
- Redis shared counters
- HTTP 429 responses
- Custom user rate limits
- MySQL request logging
- Admin dashboard
- Concurrent request testing

## Run Backend
python -m backend.app

## Run Frontend
python -m http.server 8000 --bind 127.0.0.1 --directory frontend

## Dashboard
http://127.0.0.1:8000

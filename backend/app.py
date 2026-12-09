import os
from functools import wraps

from flask import Flask, jsonify, request, session
from dotenv import load_dotenv
from flask_cors import CORS
from werkzeug.security import check_password_hash
from redis.exceptions import RedisError

from backend.algorithms.fixed_window import check_rate_limit
from backend.database.log_service import save_request_log, get_recent_logs
from backend.database.stats_service import get_dashboard_stats
from backend.database.rate_limit_service import (
    set_user_rate_limit,
    get_user_rate_limit
)
from backend.traffic_generator import traffic_generator
from backend.redis_client import check_redis_connection


# Require credentials from environment variables
load_dotenv()

ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME")
ADMIN_PASSWORD_HASH = os.environ.get("ADMIN_PASSWORD_HASH")
SECRET_KEY = os.environ.get("SECRET_KEY")

if not ADMIN_USERNAME or not ADMIN_PASSWORD_HASH or not SECRET_KEY:
    raise RuntimeError(
        "Missing ADMIN_USERNAME, ADMIN_PASSWORD_HASH, or SECRET_KEY environment variable."
    )


app = Flask(__name__)
app.secret_key = SECRET_KEY

app.config["MAX_CONTENT_LENGTH"] = 16 * 1024
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = False  # Local HTTP development only


CORS(
    app,
    resources={r"/api/*": {
        "origins": [
            "http://127.0.0.1:8000",
            "http://localhost:8000"
        ]
    }},
    supports_credentials=True
)


# ADMIN AUTHENTICATION
def admin_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        if not session.get("is_admin"):
            return jsonify({"error": "Admin login required"}), 401
        return function(*args, **kwargs)

    return wrapper


@app.route("/")
def home():
    return jsonify({
        "project": "Distributed Rate Limiter",
        "status": "Online"
    })


@app.route("/health")
def health():
    redis_healthy = check_redis_connection()

    if not redis_healthy:
        return jsonify({
            "status": "unhealthy",
            "redis": "disconnected"
        }), 503

    return jsonify({
        "status": "healthy",
        "redis": "connected"
    }), 200


# ADMIN LOGIN
@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Valid JSON object is required"}), 400

    username = data.get("username")
    password = data.get("password")

    if not isinstance(username, str) or not isinstance(password, str):
        return jsonify({"error": "Username and password are required"}), 400

    if (
        username != ADMIN_USERNAME
        or not check_password_hash(ADMIN_PASSWORD_HASH, password)
    ):
        return jsonify({"error": "Invalid username or password"}), 401

    session.clear()
    session["is_admin"] = True

    return jsonify({
        "message": "Admin login successful",
        "authenticated": True
    }), 200


# CHECK LOGIN SESSION
@app.route("/api/admin/session")
def admin_session():
    return jsonify({
        "authenticated": bool(session.get("is_admin"))
    })


# ADMIN LOGOUT
@app.route("/api/admin/logout", methods=["POST"])
def admin_logout():
    session.clear()
    return jsonify({"message": "Logged out successfully"}), 200


# PUBLIC RATE-LIMITED API
@app.route("/api/data")
def get_data():
    user_id = request.headers.get("X-User-ID", "guest").strip()
    endpoint = request.path

    if not user_id or len(user_id) > 100:
        return jsonify({"error": "Invalid User ID"}), 400

    custom_limit = get_user_rate_limit(user_id)

    if custom_limit:
        limit = custom_limit["request_limit"]
        window = custom_limit["window_seconds"]
    else:
        limit = 10
        window = 60

    try:
        allowed, remaining = check_rate_limit(
            user_id,
            limit=limit,
            window=window
        )

    except RedisError as error:
        app.logger.error("Redis rate limiter unavailable: %s", error)

        return jsonify({
            "error": "Rate limiter temporarily unavailable",
            "message": "Please try again later."
        }), 503

    if not allowed:
        save_request_log(user_id, endpoint, 429)

        return jsonify({
            "error": "Too Many Requests",
            "message": "Rate limit exceeded. Try again later."
        }), 429, {"Retry-After": str(window)}

    save_request_log(user_id, endpoint, 200)

    return jsonify({
        "message": "Request successful!",
        "user_id": user_id,
        "remaining_requests": remaining
    }), 200


# PROTECTED ADMIN APIs
@app.route("/api/admin/stats")
@admin_required
def admin_stats():
    return jsonify(get_dashboard_stats())


@app.route("/api/admin/logs")
@admin_required
def admin_logs():
    logs = get_recent_logs()

    for log in logs:
        log["created_at"] = log["created_at"].isoformat()

    return jsonify(logs)


@app.route("/api/admin/rate-limits", methods=["POST"])
@admin_required
def update_rate_limit():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Valid JSON object is required"}), 400

    user_id = data.get("user_id")
    request_limit = data.get("request_limit")
    window_seconds = data.get("window_seconds")

    if (
        not isinstance(user_id, str)
        or not user_id.strip()
        or len(user_id.strip()) > 100
    ):
        return jsonify({"error": "Valid user_id is required"}), 400

    try:
        if isinstance(request_limit, bool) or isinstance(window_seconds, bool):
            raise ValueError

        request_limit = int(request_limit)
        window_seconds = int(window_seconds)

    except (ValueError, TypeError):
        return jsonify({"error": "Limits must be whole numbers"}), 400

    if request_limit < 1 or window_seconds < 1:
        return jsonify({"error": "Limits must be greater than zero"}), 400

    set_user_rate_limit(user_id.strip(), request_limit, window_seconds)

    return jsonify({
        "message": "User rate limit updated successfully",
        "user_id": user_id.strip(),
        "request_limit": request_limit,
        "window_seconds": window_seconds
    }), 200


@app.route("/api/admin/rate-limits/<user_id>")
@admin_required
def user_rate_limit(user_id):
    limit = get_user_rate_limit(user_id)

    if not limit:
        return jsonify({"error": "Rate limit not found"}), 404

    return jsonify({
        "user_id": user_id,
        "request_limit": limit["request_limit"],
        "window_seconds": limit["window_seconds"]
    })


# AUTOMATIC TRAFFIC GENERATOR APIs
@app.route("/api/admin/traffic/start", methods=["POST"])
@admin_required
def start_traffic():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Valid JSON object is required"}), 400

    try:
        rps = data.get("requests_per_second", 1)
        users = data.get("total_users", 5)

        if isinstance(rps, bool) or isinstance(users, bool):
            raise ValueError

        rps = int(rps)
        users = int(users)

    except (ValueError, TypeError):
        return jsonify({"error": "Values must be whole numbers"}), 400

    if not 1 <= rps <= 20:
        return jsonify({
            "error": "Requests per second must be between 1 and 20"
        }), 400

    if not 1 <= users <= 100:
        return jsonify({
            "error": "Users must be between 1 and 100"
        }), 400

    started = traffic_generator.start(rps, users)

    if not started:
        return jsonify({
            "error": "Traffic generator is already running"
        }), 409

    return jsonify({
        "message": "Traffic generator started",
        "status": traffic_generator.get_status()
    }), 200


@app.route("/api/admin/traffic/stop", methods=["POST"])
@admin_required
def stop_traffic():
    stopped = traffic_generator.stop()

    if not stopped:
        return jsonify({
            "message": "Traffic generator is already stopped"
        }), 200

    return jsonify({
        "message": "Traffic generator stop requested"
    }), 200


@app.route("/api/admin/traffic/status")
@admin_required
def traffic_status():
    return jsonify(traffic_generator.get_status()), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
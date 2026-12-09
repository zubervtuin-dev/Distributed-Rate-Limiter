from flask import Flask, jsonify, request
from flask_cors import CORS

from backend.algorithms.fixed_window import check_rate_limit
from backend.database.log_service import save_request_log, get_recent_logs
from backend.database.stats_service import get_dashboard_stats
from backend.database.rate_limit_service import (
    set_user_rate_limit,
    get_user_rate_limit
)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024
CORS(app, resources={r"/api/*": {"origins": ["http://127.0.0.1:8000", "http://localhost:8000"]}})

@app.route("/")
def home():
    return jsonify({
        "project": "Distributed Rate Limiter",
        "status": "Online"
    })

@app.route("/health")
def health():
    return jsonify({"status": "healthy"})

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

    allowed, remaining = check_rate_limit(
        user_id,
        limit=limit,
        window=window
    )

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

@app.route("/api/admin/stats")
def admin_stats():
    return jsonify(get_dashboard_stats())

@app.route("/api/admin/logs")
def admin_logs():
    logs = get_recent_logs()
    for log in logs:
        log["created_at"] = log["created_at"].isoformat()
    return jsonify(logs)

@app.route("/api/admin/rate-limits", methods=["POST"])
def update_rate_limit():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Valid JSON object is required"}), 400

    user_id = data.get("user_id")
    request_limit = data.get("request_limit")
    window_seconds = data.get("window_seconds")

    if not isinstance(user_id, str) or not user_id.strip() or len(user_id.strip()) > 100:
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
def user_rate_limit(user_id):
    limit = get_user_rate_limit(user_id)
    if not limit:
        return jsonify({"error": "Rate limit not found"}), 404
    return jsonify({
        "user_id": user_id,
        "request_limit": limit["request_limit"],
        "window_seconds": limit["window_seconds"]
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

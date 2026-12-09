import threading
import time
import urllib.request
import urllib.error


class TrafficGenerator:

    def __init__(self):
        self.lock = threading.Lock()
        self.stop_event = threading.Event()
        self.thread = None

        self.running = False
        self.requests_per_second = 1
        self.total_users = 5

        self.total_requests = 0
        self.successful_requests = 0
        self.blocked_requests = 0
        self.failed_requests = 0

    def start(self, requests_per_second=1, total_users=5):

        with self.lock:
            if self.running:
                return False

            self.requests_per_second = requests_per_second
            self.total_users = total_users

            self.total_requests = 0
            self.successful_requests = 0
            self.blocked_requests = 0
            self.failed_requests = 0

            self.stop_event.clear()
            self.running = True

            self.thread = threading.Thread(
                target=self._run,
                daemon=True
            )
            self.thread.start()

        return True

    def stop(self):

        with self.lock:
            if not self.running:
                return False

            self.stop_event.set()

        return True

    def _send_request(self, user_id):

        url = "http://127.0.0.1:5000/api/data"

        req = urllib.request.Request(
            url,
            headers={"X-User-ID": user_id},
            method="GET"
        )

        try:
            with urllib.request.urlopen(req, timeout=5) as response:
                status = response.status

        except urllib.error.HTTPError as error:
            status = error.code

        except Exception:
            with self.lock:
                self.failed_requests += 1
            return

        with self.lock:
            self.total_requests += 1

            if status == 200:
                self.successful_requests += 1
            elif status == 429:
                self.blocked_requests += 1
            else:
                self.failed_requests += 1

    def _run(self):

        user_number = 0
        interval = 1 / self.requests_per_second

        try:
            while not self.stop_event.is_set():

                user_id = f"auto_user_{(user_number % self.total_users) + 1:03d}"

                self._send_request(user_id)
                user_number += 1

                if self.stop_event.wait(interval):
                    break

        finally:
            with self.lock:
                self.running = False

    def get_status(self):

        with self.lock:
            return {
                "running": self.running,
                "requests_per_second": self.requests_per_second,
                "total_users": self.total_users,
                "total_requests": self.total_requests,
                "successful_requests": self.successful_requests,
                "blocked_requests": self.blocked_requests,
                "failed_requests": self.failed_requests
            }


traffic_generator = TrafficGenerator()

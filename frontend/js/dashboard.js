let requestChart;
let trafficChart;
let comparisonChart;

let latestStats = {
    total: 0,
    allowed: 0,
    blocked: 0
};

let redirectingToLogin = false;

const API = "http://127.0.0.1:5000";

// ======================================
// AUTHENTICATED API REQUEST
// ======================================

async function adminFetch(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: "include"
    });

    if (response.status === 401) {
        if (!redirectingToLogin) {
            redirectingToLogin = true;
            window.location.replace("login.html");
        }
        throw new Error("Admin session expired. Please login again.");
    }

    return response;
}

// ======================================
// CHART DEFAULTS
// ======================================

if (typeof Chart !== "undefined") {
    Chart.defaults.color = "#aeb4d8";
    Chart.defaults.font.family = "Segoe UI, Arial, sans-serif";
}

// ======================================
// LOGOUT BUTTON
// ======================================

function addLogoutButton() {
    if (document.getElementById("adminLogoutButton")) return;

    const button = document.createElement("button");

    button.id = "adminLogoutButton";
    button.textContent = "Logout";

    button.style.cssText = `
        position: fixed;
        top: 18px;
        right: 25px;
        z-index: 9999;
        padding: 10px 18px;
        background: #ff5a3c;
        color: white;
        border: none;
        border-radius: 8px;
        font-weight: bold;
        cursor: pointer;
    `;

    button.addEventListener("click", async () => {
        try {
            await fetch(`${API}/api/admin/logout`, {
                method: "POST",
                credentials: "include"
            });

            window.location.replace("login.html");
        } catch (error) {
            console.error("Logout error:", error);
            alert("Unable to logout. Please try again.");
        }
    });

    document.body.appendChild(button);
}

// ======================================
// DASHBOARD STATISTICS
// ======================================

async function loadDashboardStats() {
    try {
        const response = await adminFetch(`${API}/api/admin/stats`);

        if (!response.ok) throw new Error("Stats API failed");

        const data = await response.json();

        const total = Number(data.total_requests || 0);
        const allowed = Number(data.allowed_requests || 0);
        const blocked = Number(data.blocked_requests || 0);
        const users = Number(data.active_users || 0);

        latestStats = { total, allowed, blocked };

        document.getElementById("total").textContent = total;
        document.getElementById("allowed").textContent = allowed;
        document.getElementById("blocked").textContent = blocked;
        document.getElementById("users").textContent = users;

        updateRequestChart();
        updateComparisonChart();

    } catch (error) {
        console.error("Dashboard stats error:", error);
    }
}

// ======================================
// DOUGHNUT CHART
// ======================================

function updateRequestChart() {
    const canvas = document.getElementById("requestChart");

    if (!canvas || typeof Chart === "undefined") return;

    const values = [latestStats.allowed, latestStats.blocked];

    if (!requestChart) {
        requestChart = new Chart(canvas, {
            type: "doughnut",
            data: {
                labels: ["Allowed Requests", "Blocked Requests"],
                datasets: [{
                    data: values,
                    backgroundColor: ["#2ee6c5", "#ff5a3c"],
                    borderColor: "#11132c",
                    borderWidth: 4,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "70%",
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#eef0ff",
                            padding: 20
                        }
                    }
                }
            }
        });
    } else {
        requestChart.data.datasets[0].data = values;
        requestChart.update();
    }
}

// ======================================
// BAR CHART
// ======================================

function updateComparisonChart() {
    const canvas = document.getElementById("comparisonChart");

    if (!canvas || typeof Chart === "undefined") return;

    const values = [latestStats.allowed, latestStats.blocked];

    if (!comparisonChart) {
        comparisonChart = new Chart(canvas, {
            type: "bar",
            data: {
                labels: ["Allowed", "Blocked"],
                datasets: [{
                    label: "Total Requests",
                    data: values,
                    backgroundColor: ["#2ee6c5", "#ff5a3c"],
                    borderRadius: 9,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: "#eef0ff" }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: "#aeb4d8" },
                        grid: { display: false }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: "#aeb4d8",
                            precision: 0
                        },
                        grid: {
                            color: "rgba(139,150,220,0.12)"
                        }
                    }
                }
            }
        });
    } else {
        comparisonChart.data.datasets[0].data = values;
        comparisonChart.update();
    }
}

// ======================================
// API TRAFFIC LINE GRAPH
// ======================================

function updateTrafficChart(logs) {
    const canvas = document.getElementById("trafficChart");

    if (!canvas || typeof Chart === "undefined") return;

    const now = new Date();
    const labels = [];
    const counts = [];

    for (let i = 9; i >= 0; i--) {
        const time = new Date(now);

        time.setSeconds(0, 0);
        time.setMinutes(time.getMinutes() - i);

        labels.push(
            time.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            })
        );

        counts.push(0);
    }

    logs.forEach(log => {
        const requestTime = new Date(log.created_at);

        if (isNaN(requestTime.getTime())) return;

        requestTime.setSeconds(0, 0);

        const label = requestTime.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        const index = labels.indexOf(label);

        if (index !== -1) counts[index]++;
    });

    if (!trafficChart) {
        trafficChart = new Chart(canvas, {
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: "API Requests",
                    data: counts,
                    borderColor: "#2ee6c5",
                    backgroundColor: "rgba(46,230,197,0.13)",
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointBackgroundColor: "#2ee6c5",
                    pointBorderColor: "#11132c"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: "index"
                },
                plugins: {
                    legend: {
                        labels: { color: "#eef0ff" }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: "#aeb4d8",
                            maxRotation: 0
                        },
                        grid: { display: false }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: "#aeb4d8",
                            precision: 0
                        },
                        grid: {
                            color: "rgba(139,150,220,0.12)"
                        }
                    }
                }
            }
        });
    } else {
        trafficChart.data.labels = labels;
        trafficChart.data.datasets[0].data = counts;
        trafficChart.update();
    }
}

// ======================================
// RECENT API REQUEST LOGS
// ======================================

async function loadRecentLogs() {
    const table = document.getElementById("logsTable");

    try {
        const response = await adminFetch(`${API}/api/admin/logs`);

        if (!response.ok) throw new Error("Logs API failed");

        const logs = await response.json();

        if (!Array.isArray(logs)) {
            throw new Error("Invalid logs response");
        }

        updateTrafficChart(logs);

        if (!table) return;

        if (logs.length === 0) {
            table.innerHTML =
                '<tr><td colspan="5">No request logs found</td></tr>';
            return;
        }

        table.innerHTML = "";

        logs.forEach(log => {
            const row = document.createElement("tr");

            const values = [
                log.id,
                log.user_id,
                log.endpoint,
                log.status_code,
                new Date(log.created_at).toLocaleString()
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "-";
                row.appendChild(cell);
            });

            row.children[3].className =
                Number(log.status_code) === 200
                    ? "status-200"
                    : "status-429";

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Dashboard logs error:", error);

        if (table) {
            table.innerHTML =
                '<tr><td colspan="5">Unable to load request logs</td></tr>';
        }

        updateTrafficChart([]);
    }
}

// ======================================
// REFRESH DASHBOARD
// ======================================

async function refreshDashboard() {
    await Promise.all([
        loadDashboardStats(),
        loadRecentLogs()
    ]);
}

// ======================================
// CUSTOM RATE LIMIT FORM
// ======================================

const limitForm = document.getElementById("limitForm");

if (limitForm) {
    limitForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const userId = document.getElementById("limitUserId").value.trim();
        const requestLimit = Number(document.getElementById("requestLimit").value);
        const windowSeconds = Number(document.getElementById("windowSeconds").value);
        const message = document.getElementById("limitMessage");

        message.textContent = "Updating...";
        message.style.color = "#f6d48f";

        try {
            const response = await adminFetch(`${API}/api/admin/rate-limits`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_id: userId,
                    request_limit: requestLimit,
                    window_seconds: windowSeconds
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Update failed");
            }

            message.textContent = "Success! Rate limit updated.";
            message.style.color = "#2ee6c5";

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "#ff5a3c";
        }
    });
}

// ======================================
// VERIFY SESSION BEFORE LOADING DATA
// ======================================

async function startDashboard() {
    try {
        const response = await fetch(`${API}/api/admin/session`, {
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Unable to verify admin session");
        }

        const data = await response.json();

        if (!data.authenticated) {
            window.location.replace("login.html");
            return;
        }

        addLogoutButton();

        await refreshDashboard();

        startTrafficStatusPolling();

        setInterval(refreshDashboard, 5000);

    } catch (error) {
        console.error("Authentication error:", error);
        window.location.replace("login.html");
    }
}

startDashboard();

// ======================================
// AUTO TRAFFIC GENERATOR
// ======================================

let trafficStatusInterval = null;

function updateTrafficGeneratorUI(data) {
    document.getElementById("trafficTotal").textContent =
        Number(data.total_requests || 0);

    document.getElementById("trafficSuccessful").textContent =
        Number(data.successful_requests || 0);

    document.getElementById("trafficBlocked").textContent =
        Number(data.blocked_requests || 0);

    document.getElementById("trafficFailed").textContent =
        Number(data.failed_requests || 0);

    const running = Boolean(data.running);

    const status = document.getElementById("trafficStatus");
    const statusText = document.getElementById("trafficStatusText");

    status.classList.toggle("running", running);
    statusText.textContent = running ? "Running" : "Stopped";

    document.getElementById("startTrafficBtn").disabled = running;
    document.getElementById("stopTrafficBtn").disabled = !running;
}

async function loadTrafficGeneratorStatus() {
    try {
        const response = await adminFetch(
            `${API}/api/admin/traffic/status`
        );

        if (!response.ok) {
            throw new Error("Unable to load traffic generator status");
        }

        const data = await response.json();
        updateTrafficGeneratorUI(data);

    } catch (error) {
        console.error("Traffic generator status error:", error);
    }
}

function startTrafficStatusPolling() {
    loadTrafficGeneratorStatus();

    if (trafficStatusInterval) {
        clearInterval(trafficStatusInterval);
    }

    trafficStatusInterval = setInterval(
        loadTrafficGeneratorStatus,
        2000
    );
}

// START TRAFFIC BUTTON

const startTrafficBtn = document.getElementById("startTrafficBtn");

if (startTrafficBtn) {
    startTrafficBtn.addEventListener("click", async function() {
        const rps = Number(
            document.getElementById("trafficRps").value
        );

        const users = Number(
            document.getElementById("trafficUsers").value
        );

        const message = document.getElementById("trafficMessage");

        if (!Number.isInteger(rps) || rps < 1 || rps > 20) {
            message.textContent = "Requests per second must be between 1 and 20.";
            message.style.color = "#ff5a3c";
            return;
        }

        if (!Number.isInteger(users) || users < 1 || users > 100) {
            message.textContent = "Simulated users must be between 1 and 100.";
            message.style.color = "#ff5a3c";
            return;
        }

        startTrafficBtn.disabled = true;
        message.textContent = "Starting traffic generator...";
        message.style.color = "#f6d48f";

        try {
            const response = await adminFetch(
                `${API}/api/admin/traffic/start`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        requests_per_second: rps,
                        total_users: users
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Unable to start traffic generator"
                );
            }

            message.textContent =
                result.message || "Traffic generator started successfully.";

            message.style.color = "#2ee6c5";

            await loadTrafficGeneratorStatus();

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "#ff5a3c";
            startTrafficBtn.disabled = false;
        }
    });
}

// STOP TRAFFIC BUTTON

const stopTrafficBtn = document.getElementById("stopTrafficBtn");

if (stopTrafficBtn) {
    stopTrafficBtn.addEventListener("click", async function() {
        stopTrafficBtn.disabled = true;

        const message = document.getElementById("trafficMessage");

        message.textContent = "Stopping traffic generator...";
        message.style.color = "#f6d48f";

        try {
            const response = await adminFetch(
                `${API}/api/admin/traffic/stop`,
                {
                    method: "POST"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Unable to stop traffic generator"
                );
            }

            message.textContent =
                result.message || "Traffic generator stop requested.";

            message.style.color = "#2ee6c5";

            await loadTrafficGeneratorStatus();

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "#ff5a3c";
            stopTrafficBtn.disabled = false;
        }
    });
}

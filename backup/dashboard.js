let requestChart;
let trafficChart;
let comparisonChart;

let latestStats = {
    total: 0,
    allowed: 0,
    blocked: 0
};

if (typeof Chart !== "undefined") {
    Chart.defaults.color = "#aeb4d8";
    Chart.defaults.font.family = "Segoe UI, Arial, sans-serif";
}

// ======================================
// DASHBOARD STATISTICS
// ======================================

async function loadDashboardStats() {
    try {
        const response = await fetch("http://127.0.0.1:5000/api/admin/stats");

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
// Based on recent API logs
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
        const response = await fetch("http://127.0.0.1:5000/api/admin/logs");

        if (!response.ok) throw new Error("Logs API failed");

        const logs = await response.json();

        if (!Array.isArray(logs)) {
            throw new Error("Invalid logs response");
        }

        updateTrafficChart(logs);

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

        table.innerHTML =
            '<tr><td colspan="5">Unable to load request logs</td></tr>';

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

refreshDashboard();
setInterval(refreshDashboard, 5000);

// ======================================
// CUSTOM RATE LIMIT FORM
// ======================================

document.getElementById("limitForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const userId = document.getElementById("limitUserId").value.trim();
    const requestLimit = Number(document.getElementById("requestLimit").value);
    const windowSeconds = Number(document.getElementById("windowSeconds").value);
    const message = document.getElementById("limitMessage");

    message.textContent = "Updating...";
    message.style.color = "#f6d48f";

    try {
        const response = await fetch("http://127.0.0.1:5000/api/admin/rate-limits", {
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

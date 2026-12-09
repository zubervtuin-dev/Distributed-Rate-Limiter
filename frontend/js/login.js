const form = document.getElementById("loginForm");
const message = document.getElementById("loginMessage");
const button = document.getElementById("loginButton");

// If already logged in, open dashboard
async function checkExistingSession() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/admin/session",
            { credentials: "include" }
        );

        const data = await response.json();

        if (data.authenticated) {
            window.location.href = "index.html";
        }
    } catch (error) {
        message.textContent = "Cannot connect to backend. Start the Flask server.";
    }
}

checkExistingSession();

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "";
    button.disabled = true;
    button.textContent = "Signing in...";

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/admin/login",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Login failed");
        }

        window.location.href = "index.html";

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Sign In";
    }
});

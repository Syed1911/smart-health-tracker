// Determine the backend API URL. In production, change PROD_BACKEND_URL to your deployed backend URL.
const PROD_BACKEND_URL = ""; // e.g. "https://my-health-tracker-backend.onrender.com"
const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
const BASE_URL = isLocal ? `http://${window.location.hostname}:5000` : (PROD_BACKEND_URL || window.location.origin);
const API = `${BASE_URL}/api`;
let socket = null;

// Global Setup
document.addEventListener("DOMContentLoaded", () => {
    // Check dark mode preference
    if (localStorage.getItem("theme") === "light") {
        document.body.classList.add("light-mode");
    }

    // Protect routes
    const isAuthPage = window.location.pathname.includes("login.html") || 
                       window.location.pathname.includes("register.html") ||
                       window.location.pathname.includes("index.html") ||
                       window.location.pathname.endsWith("/");

    const token = localStorage.getItem("token");

    if (!token && !isAuthPage && !window.location.pathname.includes("forgot-password.html")) {
        window.location.href = "login.html";
        return;
    }

    if (token && isAuthPage && !window.location.pathname.includes("index.html")) {
        window.location.href = "dashboard.html";
    }

    // Setup Socket if logged in
    if (token && typeof io !== "undefined") {
        setupSocket();
    }
});

/* THEME TOGGLE */
function toggleTheme() {
    document.body.classList.toggle("light-mode");
    if (document.body.classList.contains("light-mode")) {
        localStorage.setItem("theme", "light");
    } else {
        localStorage.setItem("theme", "dark");
    }
}

/* LOGOUT */
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

/* GLOBAL TOAST */
function showToast(msg, type = "success", title = "Notification") {
    const toastEl = document.getElementById('msgToast') || document.getElementById('socketToast');
    if (!toastEl) return;
    
    // reset classes
    toastEl.className = `toast align-items-center border-0 text-bg-${type}`;
    
    const bodyText = document.getElementById('toastBodyText');
    if (bodyText) {
        bodyText.innerText = msg;
    } else {
        document.getElementById('toastTitle').innerText = title;
        document.getElementById('toastMsg').innerText = msg;
    }

    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

/* SOCKET.IO SETUP */
function setupSocket() {
    try {
        socket = io(BASE_URL);
        
        socket.on("connect", () => {
            console.log("Connected to real-time server");
            const userStr = localStorage.getItem("user");
            if(userStr) {
                const user = JSON.parse(userStr);
                socket.emit("join", user.id);
            }
        });

        socket.on("notification", (data) => {
            // For dashboard socket toast
            const toastEl = document.getElementById('socketToast');
            if (toastEl) {
                document.getElementById('toastTitle').innerText = data.title;
                document.getElementById('toastMsg').innerText = data.message;
                
                let icon = "🔔";
                let type = "primary";
                if(data.type === "reminder") { icon = "💧"; type = "info"; }
                if(data.type === "achievement") { icon = "🏆"; type = "warning"; }
                
                document.getElementById('toastIcon').innerText = icon;
                toastEl.className = `toast align-items-center glass-panel border-glass text-bg-${type}`;
                
                const toast = new bootstrap.Toast(toastEl);
                toast.show();
            } else {
                showToast(data.message, "info", data.title);
            }
        });
    } catch(e) {
        console.warn("Socket.io not loaded or failed", e);
    }
}

/* COMMON API HELPER */
async function fetchAPI(endpoint, method = "GET", body = null) {
    const token = localStorage.getItem("token");
    const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(`${API}${endpoint}`, options);
    
    if (response.status === 401) {
        logout(); // Token expired
        throw new Error("Unauthorized");
    }

    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
}

/* PWA SERVICE WORKER REGISTRATION */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('Service Worker registered', reg))
      .catch(err => console.log('Service Worker failed', err));
  });
}

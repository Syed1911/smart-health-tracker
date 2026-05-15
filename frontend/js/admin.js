document.addEventListener("DOMContentLoaded", () => {
    // Basic check if admin
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if(user.role !== "admin") {
        document.body.innerHTML = "<h2 class='text-center mt-5 text-danger'>Access Denied. Admins Only.</h2>";
        setTimeout(() => window.location.href="dashboard.html", 2000);
        return;
    }
    loadStats();
});

function showTab(tabId) {
    document.querySelectorAll('.admin-tab').forEach(el => el.classList.add('d-none'));
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    
    document.getElementById(tabId).classList.remove('d-none');
    event.currentTarget.classList.add('active');

    if(tabId === 'statsTab') loadStats();
    if(tabId === 'usersTab') loadUsers();
    if(tabId === 'recordsTab') loadRecords();
}

async function loadStats() {
    try {
        const res = await fetchAPI("/admin/stats");
        if(res.ok) {
            document.getElementById("adTotalUsers").innerText = res.data.totalUsers;
            document.getElementById("adTotalRecords").innerText = res.data.totalRecords;
            document.getElementById("adTotalWorkouts").innerText = res.data.totalWorkouts;
            document.getElementById("adNewUsers").innerText = res.data.newUsersThisWeek;
        }
    } catch(e) {
        showToast("Failed to load stats", "danger");
    }
}

async function loadUsers() {
    const tbody = document.getElementById("adminUserList");
    try {
        const res = await fetchAPI("/admin/users");
        if(res.ok) {
            tbody.innerHTML = "";
            res.data.forEach(u => {
                const date = new Date(u.createdAt).toLocaleDateString();
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>
                        <div class="d-flex align-items-center gap-2">
                            <img src="${u.profileImage ? 'http://'+window.location.hostname+':5000/uploads/'+u.profileImage : 'https://via.placeholder.com/30'}" class="rounded-circle object-fit-cover" width="30" height="30">
                            ${u.username}
                        </div>
                    </td>
                    <td>${u.email}</td>
                    <td><span class="badge ${u.role==='admin'?'bg-danger':'bg-primary'}">${u.role}</span></td>
                    <td>${date}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-warning me-2" onclick="toggleRole('${u._id}')" title="Toggle Role">
                            <i class="fa-solid fa-user-shield"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteUser('${u._id}')" title="Delete">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch(e) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-danger text-center">Failed to load users.</td></tr>`;
    }
}

async function loadRecords() {
    const tbody = document.getElementById("adminRecordList");
    try {
        const res = await fetchAPI("/admin/records");
        if(res.ok) {
            tbody.innerHTML = "";
            res.data.forEach(r => {
                const date = new Date(r.createdAt).toLocaleString();
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${r.userId ? r.userId.email : 'Deleted User'}</td>
                    <td>${date}</td>
                    <td>${r.calories}</td>
                    <td>${r.steps}</td>
                    <td>${r.waterIntake || 0}</td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch(e) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-danger text-center">Failed to load records.</td></tr>`;
    }
}

async function deleteUser(id) {
    if(!confirm("DANGER: Delete user and ALL their data?")) return;
    const res = await fetchAPI(`/admin/users/${id}`, "DELETE");
    if(res.ok) {
        showToast("User deleted completely");
        loadUsers();
    } else {
        showToast(res.data.message || "Failed", "danger");
    }
}

async function toggleRole(id) {
    if(!confirm("Change this user's admin status?")) return;
    const res = await fetchAPI(`/admin/users/${id}/role`, "PUT");
    if(res.ok) {
        showToast(res.data.message);
        loadUsers();
    } else {
        showToast("Failed", "danger");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadProfile();
});

async function loadProfile() {
    try {
        const res = await fetchAPI("/auth/profile");
        if(res.ok) {
            const user = res.data;
            // Update UI
            document.getElementById("displayUsername").innerText = user.username;
            document.getElementById("displayEmail").innerText = user.email;
            document.getElementById("profStreak").innerText = user.streak || 0;
            document.getElementById("profScore").innerText = user.healthScore || 0;
            
            if(user.profileImage) {
                document.getElementById("profilePreview").src = `http://${window.location.hostname}:5000/uploads/${user.profileImage}`;
            }

            // Populate Form
            document.getElementById("pUsername").value = user.username || "";
            document.getElementById("pAge").value = user.age || "";
            document.getElementById("pGender").value = user.gender || "";
            document.getElementById("pHeight").value = user.height || "";
            document.getElementById("pWeight").value = user.weight || "";
            document.getElementById("pBio").value = user.bio || "";
        }
    } catch (err) {
        showToast("Failed to load profile", "danger");
    }
}

async function updateProfileDetails() {
    const btn = document.getElementById("saveProfileBtn");
    btn.disabled = true;
    btn.innerHTML = "Saving...";

    const body = {
        username: document.getElementById("pUsername").value,
        age: document.getElementById("pAge").value,
        gender: document.getElementById("pGender").value,
        height: document.getElementById("pHeight").value,
        weight: document.getElementById("pWeight").value,
        bio: document.getElementById("pBio").value,
    };

    const res = await fetchAPI("/auth/profile", "PUT", body);
    
    if(res.ok) {
        showToast("Profile updated successfully!");
        // Update local storage user partial
        const lsUser = JSON.parse(localStorage.getItem("user") || "{}");
        lsUser.username = body.username;
        localStorage.setItem("user", JSON.stringify(lsUser));
        
        loadProfile(); // refresh top UI
    } else {
        showToast("Failed to update profile", "danger");
    }
    
    btn.disabled = false;
    btn.innerHTML = "Save Changes";
}

async function updatePassword() {
    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;

    const btn = document.getElementById("changePassBtn");
    btn.disabled = true;
    btn.innerHTML = "Updating...";

    const res = await fetchAPI("/auth/change-password", "PUT", { currentPassword, newPassword });
    
    if(res.ok) {
        showToast("Password changed successfully!");
        document.getElementById("passwordForm").reset();
    } else {
        showToast(res.data.message || "Failed to change password", "danger");
    }
    
    btn.disabled = false;
    btn.innerHTML = "Update Password";
}

async function uploadProfile() {
    const fileInput = document.getElementById("profileImage");
    if(!fileInput.files.length) return;

    const formData = new FormData();
    formData.append("image", fileInput.files[0]);

    const token = localStorage.getItem("token");
    try {
        const response = await fetch(`${API}/auth/upload`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` },
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            showToast("Avatar updated!");
            document.getElementById("profilePreview").src = `http://${window.location.hostname}:5000/uploads/${data.image}`;
            
            const lsUser = JSON.parse(localStorage.getItem("user") || "{}");
            lsUser.profileImage = data.image;
            localStorage.setItem("user", JSON.stringify(lsUser));
        } else {
            showToast("Failed to upload image", "danger");
        }
    } catch(err) {
        showToast("Connection failed", "danger");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadWorkouts();
});

async function loadWorkouts() {
    const list = document.getElementById("workoutList");
    
    try {
        const res = await fetchAPI("/workouts");
        if (res.ok) {
            list.innerHTML = "";
            if(res.data.length === 0) {
                list.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-secondary">No workouts logged yet.</td></tr>`;
                return;
            }

            res.data.forEach(w => {
                const date = new Date(w.date).toLocaleDateString();
                const icon = getWorkoutIcon(w.type);
                
                let intBadge = "";
                if(w.intensity === "high") intBadge = `<span class="badge bg-danger">High</span>`;
                else if(w.intensity === "medium") intBadge = `<span class="badge bg-warning text-dark">Medium</span>`;
                else intBadge = `<span class="badge bg-info text-dark">Low</span>`;

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${date}</td>
                    <td class="text-capitalize"><i class="${icon} me-2 text-primary"></i>${w.type}</td>
                    <td>${w.duration} min</td>
                    <td>${intBadge}</td>
                    <td class="text-warning fw-bold">${w.caloriesBurned} kcal</td>
                    <td class="text-secondary small">${w.notes || "-"}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteWorkout('${w._id}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                `;
                list.appendChild(tr);
            });
        }
    } catch (err) {
        list.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Failed to load workouts.</td></tr>`;
    }
}

async function saveWorkout() {
    const type = document.getElementById("wType").value;
    const duration = document.getElementById("wDuration").value;
    const intensity = document.getElementById("wIntensity").value;
    const caloriesBurned = document.getElementById("wCalories").value;
    const notes = document.getElementById("wNotes").value;

    const btn = document.getElementById("wSaveBtn");
    btn.disabled = true;
    btn.innerHTML = "Saving...";

    const body = { type, duration, intensity, notes };
    if(caloriesBurned) body.caloriesBurned = caloriesBurned;

    const res = await fetchAPI("/workouts", "POST", body);
    
    if (res.ok) {
        showToast("Workout logged successfully!");
        const modal = bootstrap.Modal.getInstance(document.getElementById('addWorkoutModal'));
        modal.hide();
        document.getElementById("workoutForm").reset();
        loadWorkouts();
    } else {
        showToast("Failed to log workout", "danger");
    }

    btn.disabled = false;
    btn.innerHTML = "Save Workout";
}

async function deleteWorkout(id) {
    if(!confirm("Are you sure you want to delete this workout?")) return;
    
    const res = await fetchAPI(`/workouts/${id}`, "DELETE");
    if (res.ok) {
        showToast("Workout deleted", "info");
        loadWorkouts();
    } else {
        showToast("Delete failed", "danger");
    }
}

function getWorkoutIcon(type) {
    const icons = {
        cardio: "fa-solid fa-heart-pulse",
        strength: "fa-solid fa-dumbbell",
        yoga: "fa-solid fa-person-praying",
        hiit: "fa-solid fa-fire-flame-curved",
        cycling: "fa-solid fa-bicycle",
        swimming: "fa-solid fa-person-swimming",
        running: "fa-solid fa-person-running",
        walking: "fa-solid fa-shoe-prints",
        other: "fa-solid fa-person"
    };
    return icons[type] || icons.other;
}

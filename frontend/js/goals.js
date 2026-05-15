document.addEventListener("DOMContentLoaded", () => {
    loadGoals();
});

async function loadGoals() {
    const grid = document.getElementById("goalsGrid");
    
    try {
        const res = await fetchAPI("/goals");
        if (res.ok) {
            grid.innerHTML = "";
            if(res.data.length === 0) {
                grid.innerHTML = `<div class="col-12 text-center py-5 text-secondary">No active goals. Set one up!</div>`;
                return;
            }

            res.data.forEach(g => {
                const percent = Math.min(Math.round((g.current / g.target) * 100), 100);
                const isComplete = g.completed;
                
                const card = document.createElement("div");
                card.className = "col-md-6 col-xl-4";
                card.innerHTML = `
                    <div class="glass-panel position-relative ${isComplete ? 'border-success' : ''}">
                        ${isComplete ? '<span class="position-absolute top-0 end-0 badge bg-success m-3"><i class="fa-solid fa-check"></i> Done</span>' : ''}
                        
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div>
                                <h5 class="fw-bold mb-1">${g.title}</h5>
                                <small class="text-secondary text-capitalize">${g.type}</small>
                            </div>
                            <button class="btn btn-sm btn-outline-danger border-0" onclick="deleteGoal('${g._id}')">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>

                        <div class="mb-3">
                            <div class="d-flex justify-content-between text-secondary small mb-1">
                                <span>Progress</span>
                                <span>${g.current} / ${g.target}</span>
                            </div>
                            <div class="progress" style="height: 8px; background: rgba(255,255,255,0.1);">
                                <div class="progress-bar ${isComplete ? 'bg-success' : 'bg-brand'}" style="width: ${percent}%;"></div>
                            </div>
                        </div>

                        <div class="d-flex justify-content-between align-items-center">
                            <span class="text-warning small fw-bold"><i class="fa-solid fa-fire me-1"></i>${g.streak} Day Streak</span>
                            ${!isComplete ? `
                                <div class="input-group input-group-sm w-auto">
                                    <input type="number" id="update_${g._id}" class="form-control bg-transparent text-white border-glass" style="width: 70px;" placeholder="Add" min="1">
                                    <button class="btn btn-outline-primary" onclick="updateProgress('${g._id}', ${g.current})">Add</button>
                                </div>
                            ` : `<span class="badge bg-success bg-opacity-25 text-success">Completed Today</span>`}
                        </div>
                    </div>
                `;
                grid.appendChild(card);
            });
        }
    } catch (err) {
        grid.innerHTML = `<div class="col-12 text-center py-5 text-danger">Failed to load goals.</div>`;
    }
}

async function saveGoal() {
    const type = document.getElementById("gType").value;
    const target = document.getElementById("gTarget").value;
    const title = document.getElementById("gTitle").value;

    const btn = document.getElementById("gSaveBtn");
    btn.disabled = true;

    const res = await fetchAPI("/goals", "POST", { type, target, title });
    
    if (res.ok) {
        showToast("Goal created successfully!");
        const modal = bootstrap.Modal.getInstance(document.getElementById('addGoalModal'));
        modal.hide();
        document.getElementById("goalForm").reset();
        loadGoals();
    } else {
        showToast("Failed to create goal", "danger");
    }

    btn.disabled = false;
}

async function updateProgress(id, current) {
    const addInput = document.getElementById(`update_${id}`);
    if(!addInput || !addInput.value) return;

    const added = parseFloat(addInput.value);
    const newCurrent = current + added;

    const res = await fetchAPI(`/goals/${id}`, "PUT", { current: newCurrent });
    if(res.ok) {
        if(res.data.goal.completed) {
            // Trigger confetti or special sound in real app
            showToast("Goal Completed! Great job! 🏆", "success");
        } else {
            showToast("Progress updated", "info");
        }
        loadGoals();
    } else {
        showToast("Update failed", "danger");
    }
}

async function deleteGoal(id) {
    if(!confirm("Delete this goal?")) return;
    const res = await fetchAPI(`/goals/${id}`, "DELETE");
    if(res.ok) {
        showToast("Goal deleted", "info");
        loadGoals();
    }
}

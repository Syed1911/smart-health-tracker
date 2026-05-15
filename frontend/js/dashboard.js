let mainChartInstance = null;

document.addEventListener("DOMContentLoaded", async () => {
    loadDashboardData();
});

async function loadDashboardData() {
    try {
        // Load Profile info for top nav
        const userStr = localStorage.getItem("user");
        if (userStr) {
            const user = JSON.parse(userStr);
            document.getElementById("topUsername").innerText = user.username;
            document.getElementById("greeting").innerText = `Good Morning, ${user.username.split(' ')[0]}!`;
            document.getElementById("streakDisplay").innerText = user.streak || 0;
            document.getElementById("healthScoreDisplay").innerText = user.healthScore || 0;
            
            // Adjust SVG ring based on score
            const scoreCircle = document.getElementById("scoreCircle");
            if(scoreCircle) {
                const score = user.healthScore || 0;
                scoreCircle.setAttribute("stroke-dasharray", `${score}, 100`);
                if(score > 70) scoreCircle.style.stroke = "var(--brand-secondary)";
                else if (score > 40) scoreCircle.style.stroke = "var(--warning)";
                else scoreCircle.style.stroke = "var(--danger)";
            }

            if(user.profileImage) {
                document.getElementById("topAvatar").src = `http://${window.location.hostname}:5000/uploads/${user.profileImage}`;
            }
        }

        // Load latest health record
        const res = await fetchAPI("/health");
        if (res.ok && res.data.length > 0) {
            // Assume the first one is today's for quick stats display
            const today = res.data[0];
            document.getElementById("dashCalories").innerHTML = `${today.calories} <span class="fs-6 text-secondary fw-normal">kcal</span>`;
            document.getElementById("dashWater").innerHTML = `${today.waterIntake || 0} <span class="fs-6 text-secondary fw-normal">L</span>`;
            document.getElementById("dashSteps").innerText = today.steps || 0;
            document.getElementById("dashSleep").innerHTML = `${today.sleepHours || 0} <span class="fs-6 text-secondary fw-normal">hr</span>`;
        }

        // Load Chart
        const weekRes = await fetchAPI("/health/analytics/weekly");
        if(weekRes.ok) renderMainChart(weekRes.data);

    } catch(err) {
        console.error("Dashboard load error", err);
    }
}

async function quickAddRecord() {
    const steps = document.getElementById("quickSteps").value;
    const calories = document.getElementById("quickCalories").value;
    const waterIntake = document.getElementById("quickWater").value;
    const sleepHours = document.getElementById("quickSleep").value;

    const btn = document.getElementById("quickAddBtn");
    btn.disabled = true;

    const res = await fetchAPI("/health", "POST", { steps, calories, waterIntake, sleepHours });
    
    if (res.ok) {
        showToast("Record saved successfully!", "success");
        // Clear inputs
        document.getElementById("quickSteps").value = "";
        document.getElementById("quickCalories").value = "";
        document.getElementById("quickWater").value = "";
        document.getElementById("quickSleep").value = "";
        // Refresh dashboard
        loadDashboardData();
    } else {
        showToast("Failed to save record.", "danger");
    }
    btn.disabled = false;
}

function calculateBMI() {
    const weight = parseFloat(document.getElementById("bmiWeight").value);
    const heightCm = parseFloat(document.getElementById("bmiHeight").value);
    
    if(!weight || !heightCm) return;
    
    const heightM = heightCm / 100;
    const bmi = (weight / (heightM * heightM)).toFixed(1);
    
    document.getElementById("bmiValue").innerText = bmi;
    
    const badge = document.getElementById("bmiCategoryBadge");
    if (bmi < 18.5) {
        badge.innerText = "Underweight";
        badge.className = "badge bg-info";
    } else if (bmi < 25) {
        badge.innerText = "Normal";
        badge.className = "badge bg-success";
    } else if (bmi < 30) {
        badge.innerText = "Overweight";
        badge.className = "badge bg-warning text-dark";
    } else {
        badge.innerText = "Obese";
        badge.className = "badge bg-danger";
    }
    
    document.getElementById("bmiResultContainer").classList.remove("d-none");
}

function renderMainChart(data) {
    const ctx = document.getElementById('mainChart');
    if (!ctx) return;
    
    if(mainChartInstance) mainChartInstance.destroy();

    const labels = data.map(d => new Date(d.createdAt).toLocaleDateString(undefined, {weekday: 'short'}));
    const calories = data.map(d => d.calories || 0);
    const steps = data.map(d => d.steps || 0);

    // Get CSS variables for colors
    const rootStyles = getComputedStyle(document.documentElement);
    const primaryStr = rootStyles.getPropertyValue('--brand-primary').trim() || '#3b82f6';
    const secondaryStr = rootStyles.getPropertyValue('--brand-secondary').trim() || '#10b981';

    mainChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels.length ? labels : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            datasets: [
                {
                    label: 'Steps',
                    data: steps.length ? steps : [0,0,0,0,0],
                    backgroundColor: secondaryStr,
                    borderRadius: 4,
                    yAxisID: 'y'
                },
                {
                    label: 'Calories',
                    data: calories.length ? calories : [0,0,0,0,0],
                    backgroundColor: primaryStr,
                    borderRadius: 4,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { type: 'linear', display: true, position: 'left', grid: { color: 'rgba(255,255,255,0.05)' } },
                y1: { type: 'linear', display: true, position: 'right', grid: { drawOnChartArea: false } },
                x: { grid: { display: false } }
            },
            plugins: {
                legend: { labels: { color: '#94a3b8' } }
            }
        }
    });
}

function triggerWaterReminder() {
    if(socket) {
        const user = JSON.parse(localStorage.getItem("user"));
        socket.emit("water-reminder", user.id);
    } else {
        showToast("Socket not connected", "danger");
    }
}

/* AI CHATBOT LOGIC */
function askAI() {
    const input = document.getElementById("aiInput");
    const message = input.value.trim();
    if(!message) return;

    // Show modal
    const aiModal = new bootstrap.Modal(document.getElementById('aiModal'));
    const responseEl = document.getElementById('aiResponse');
    const spinner = document.getElementById('aiSpinner');
    
    responseEl.innerText = "";
    spinner.classList.remove('d-none');
    aiModal.show();

    // Simulate AI delay
    setTimeout(() => {
        spinner.classList.add('d-none');
        let reply = "";
        const lower = message.toLowerCase();
        
        if (lower.includes("diet") || lower.includes("food") || lower.includes("plan")) {
            const isVeg = lower.includes("veg") && !lower.includes("non");
            const isNonVeg = lower.includes("non veg") || lower.includes("non-veg") || lower.includes("nonveg");
            const isUnderweight = lower.includes("under") || lower.includes("gain");
            const isOverweight = lower.includes("over") || lower.includes("lose") || lower.includes("loss");

            if (isVeg && isUnderweight) {
                reply = "🥗 Veg & Weight Gain Plan: Focus on calorie-dense foods like nuts, seeds, avocados, paneer, whole grains, and protein-rich lentils.";
            } else if (isVeg && isOverweight) {
                reply = "🥗 Veg & Weight Loss Plan: Focus on high-fiber, low-calorie foods. Include leafy greens, salads, clear soups, and lean proteins like tofu or sprouts.";
            } else if (isNonVeg && isUnderweight) {
                reply = "🍗 Non-Veg & Weight Gain Plan: Include lean meats, eggs, fish, along with complex carbs like sweet potatoes and healthy fats like avocados.";
            } else if (isNonVeg && isOverweight) {
                reply = "🍗 Non-Veg & Weight Loss Plan: Opt for grilled chicken, boiled eggs, and baked fish. Avoid fried foods and pair your proteins with lots of vegetables.";
            } else if (isVeg) {
                reply = "🥗 Veg Diet Plan: A balanced mix of complex carbs, plant-based proteins (lentils, paneer, tofu), and healthy fats (nuts, seeds).";
            } else if (isNonVeg) {
                reply = "🍗 Non-Veg Diet Plan: A balanced diet including lean chicken, fish, eggs, along with a good portion of vegetables and whole grains.";
            } else if (isUnderweight) {
                reply = "🥑 Weight Gain Plan: Eat in a caloric surplus. Focus on nutrient-dense foods like nuts, whole milk, eggs, lean meats, and whole grains.";
            } else if (isOverweight) {
                reply = "🍏 Weight Loss Plan: Eat in a caloric deficit. Emphasize high-volume, low-calorie foods like veggies, lean proteins, and stay hydrated.";
            } else {
                reply = "🥗 General Diet Plan: Focus on a balanced diet with a good mix of macronutrients. Please specify if you are looking for veg, non-veg, weight loss, or weight gain plans for more personalized suggestions!";
            }
        } else if (lower.includes("workout") || lower.includes("exercise")) {
            reply = "🏋️‍♂️ A 30-minute HIIT session is perfect for today! It burns around 300 kcal.";
        } else if (lower.includes("sleep")) {
            reply = "😴 Make sure to cut off screen time 1 hour before bed to hit your 8-hour goal.";
        } else {
            reply = "💡 Stay consistent! Every step counts towards a healthier you. Is there a specific goal you want help with?";
        }
        
        responseEl.innerText = reply;
        input.value = "";
    }, 1500);
}

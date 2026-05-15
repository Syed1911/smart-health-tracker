let charts = {};

document.addEventListener("DOMContentLoaded", () => {
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.05)';
    loadAnalytics();
});

async function loadAnalytics() {
    const range = document.getElementById("timeRange").value;
    
    try {
        const [healthRes, workoutRes] = await Promise.all([
            fetchAPI(`/health/analytics/${range}`),
            fetchAPI(`/workouts/analytics/weekly`) // In a real app we'd have a monthly route too
        ]);

        if (healthRes.ok) {
            renderHealthCharts(healthRes.data);
        }
        if (workoutRes.ok) {
            renderWorkoutChart(workoutRes.data);
        }

    } catch(err) {
        console.error("Analytics failed to load", err);
        showToast("Failed to load chart data", "danger");
    }
}

function renderHealthCharts(data) {
    if(charts.calSteps) charts.calSteps.destroy();
    if(charts.waterSleep) charts.waterSleep.destroy();

    const labels = data.map(d => new Date(d.createdAt).toLocaleDateString(undefined, {month:'short', day:'numeric'}));
    const calories = data.map(d => d.calories || 0);
    const steps = data.map(d => d.steps || 0);
    const water = data.map(d => d.waterIntake || 0);
    const sleep = data.map(d => d.sleepHours || 0);

    const rootStyles = getComputedStyle(document.documentElement);
    const cPrimary = rootStyles.getPropertyValue('--brand-primary').trim();
    const cSecondary = rootStyles.getPropertyValue('--brand-secondary').trim();
    const cWarning = rootStyles.getPropertyValue('--warning').trim();
    const cInfo = rootStyles.getPropertyValue('--info').trim();

    // Calories & Steps
    charts.calSteps = new Chart(document.getElementById('calStepsChart'), {
        type: 'line',
        data: {
            labels,
            datasets: [
                { label: 'Calories', data: calories, borderColor: cPrimary, tension: 0.4, yAxisID: 'y' },
                { label: 'Steps', data: steps, borderColor: cSecondary, tension: 0.4, yAxisID: 'y1' }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            scales: {
                y: { type: 'linear', position: 'left' },
                y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false } }
            }
        }
    });

    // Water & Sleep
    charts.waterSleep = new Chart(document.getElementById('waterSleepChart'), {
        type: 'bar',
        data: {
            labels,
            datasets: [
                { label: 'Water (L)', data: water, backgroundColor: cInfo, borderRadius: 4, yAxisID: 'y' },
                { label: 'Sleep (Hrs)', data: sleep, backgroundColor: cWarning, borderRadius: 4, yAxisID: 'y1' }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            scales: {
                y: { type: 'linear', position: 'left' },
                y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false } }
            }
        }
    });
}

function renderWorkoutChart(data) {
    if(charts.workouts) charts.workouts.destroy();
    
    // Group by date
    const dateMap = {};
    data.forEach(w => {
        const d = new Date(w.date).toLocaleDateString(undefined, {month:'short', day:'numeric'});
        if(!dateMap[d]) dateMap[d] = 0;
        dateMap[d] += w.duration;
    });

    const rootStyles = getComputedStyle(document.documentElement);
    const cAccent = rootStyles.getPropertyValue('--brand-accent').trim();

    charts.workouts = new Chart(document.getElementById('workoutChart'), {
        type: 'line',
        data: {
            labels: Object.keys(dateMap),
            datasets: [{
                label: 'Workout Duration (mins)',
                data: Object.values(dateMap),
                borderColor: cAccent,
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
        }
    });
}

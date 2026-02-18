const calendarGrid = document.getElementById('calendar-grid');
const monthYear = document.getElementById('month-year');
const prevBtn = document.getElementById('prev-month');
const nextBtn = document.getElementById('next-month');

const totalCompletedEl = document.getElementById('total-completed');
const currentStreakEl = document.getElementById('current-streak');

let today = new Date();
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

let completedDays = JSON.parse(localStorage.getItem('completedDays')) || {};

// Generate calendar and update summary
function generateCalendar(month, year) {
    calendarGrid.innerHTML = '';

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
    monthYear.innerText = `${monthName} ${year}`;

    // Empty slots for first day
    for (let i = 0; i < firstDay; i++) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'day empty';
        calendarGrid.appendChild(emptyDiv);
    }

    // Keep track for summary
    let completedCount = 0;
    let streak = 0;
    let maxStreak = 0;

    // Generate days
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'day';
        dayDiv.innerText = day;

        const key = `${year}-${month}-${day}`;

        if (completedDays[key]) {
            dayDiv.classList.add(`completed-${completedDays[key]}`);
            completedCount++;
        }

        dayDiv.addEventListener('click', () => {
            if (!completedDays[key]) completedDays[key] = 1;
            else if (completedDays[key] < 5) completedDays[key]++;
            else delete completedDays[key];

            dayDiv.className = 'day';
            if (completedDays[key]) dayDiv.classList.add(`completed-${completedDays[key]}`);
            localStorage.setItem('completedDays', JSON.stringify(completedDays));

            updateSummary();
        });

        calendarGrid.appendChild(dayDiv);
    }

    updateSummary();
}

// Update habit summary
function updateSummary() {
    let completedCount = 0;
    let streak = 0;
    let maxStreak = 0;
    let lastDate = null;

    // Sort keys to calculate streak
    const keys = Object.keys(completedDays).sort((a,b) => new Date(a) - new Date(b));

    keys.forEach(key => {
        completedCount++;
        const date = new Date(key);
        if (lastDate) {
            const diff = (date - lastDate) / (1000 * 60 * 60 * 24);
            if (diff === 1) streak++;
            else streak = 1;
        } else {
            streak = 1;
        }
        if (streak > maxStreak) maxStreak = streak;
        lastDate = date;
    });

    totalCompletedEl.innerText = completedCount;
    currentStreakEl.innerText = maxStreak;
}

// Navigation buttons
prevBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    generateCalendar(currentMonth, currentYear);
});

nextBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    generateCalendar(currentMonth, currentYear);
});

// Initialize
generateCalendar(currentMonth, currentYear);

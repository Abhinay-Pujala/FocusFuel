// FocusFuel AI - Main Application Logic
class FocusFuelAI {
    constructor() {
        this.timer = {
            startTime: null,
            elapsedTime: 0,
            isRunning: false,
            interval: null
        };
        
        this.currentDate = new Date();
        this.currentMonth = new Date();
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadDailyGoal();
        this.updateDailySummary();
        this.renderCalendar();
        this.updateStreakDisplay();
        this.loadTodaysSessions();
        const savedPlan = localStorage.getItem("lastPlan");
        if (savedPlan) {
            const planContent = document.getElementById('planContent');
            const planOutput = document.getElementById('planOutput');
    
            planContent.innerHTML = savedPlan;
            planOutput.classList.remove('hidden');
            this.bindPlanEvents(); // So toggle/download/delete buttons work again
}

    }

    bindEvents() {
        // AI Plan Maker Events
        document.getElementById('generatePlanBtn').addEventListener('click', () => this.generatePlan());
        
        // Timer Events
        document.getElementById('startBtn').addEventListener('click', () => this.startTimer());
        document.getElementById('stopBtn').addEventListener('click', () => this.togglePauseResume());
        document.getElementById('stopBtnR').addEventListener('click', () => this.stopTimer());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetTimer());
        
        // Calendar Navigation Events
        document.getElementById('prevMonth').addEventListener('click', () => this.navigateMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.navigateMonth(1));
        
        // Daily Goal Change Event
        document.getElementById('dailyGoal').addEventListener('change', () => this.updateDailyGoal());
        
        // Modal Events
        document.getElementById('closeDayInfo').addEventListener('click', () => this.closeDayInfo());
        document.getElementById('dayInfoModal').addEventListener('click', (e) => {
            if (e.target.id === 'dayInfoModal') {
                this.closeDayInfo();
            }
        });
    }

    bindPlanEvents() {
        // Plan Control Events (bound after plan is generated)
        const toggleBtn = document.getElementById('togglePlanBtn');
        const removeBtn = document.getElementById('removePlanBtn');
        const downloadBtn = document.getElementById('downloadPlanBtn');
        
        if (toggleBtn && !toggleBtn.hasAttribute('data-bound')) {
            toggleBtn.addEventListener('click', () => this.togglePlan());
            toggleBtn.setAttribute('data-bound', 'true');
        }
        
        if (removeBtn && !removeBtn.hasAttribute('data-bound')) {
            removeBtn.addEventListener('click', () => this.removePlan());
            removeBtn.setAttribute('data-bound', 'true');
        }
        
        if (downloadBtn && !downloadBtn.hasAttribute('data-bound')) {
            downloadBtn.addEventListener('click', () => this.downloadPlanAsPDF());
            downloadBtn.setAttribute('data-bound', 'true');
        }
    }
// API_KEY= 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
    // AI Plan Maker Functions
    // async generatePlan() {
    //     const goalInput = document.getElementById('goalInput');
    //     const generateBtn = document.getElementById('generatePlanBtn');
    //     const planOutput = document.getElementById('planOutput');
    //     const planContent = document.getElementById('planContent');
    //     const btnText = generateBtn.querySelector('.btn-text');
    //     const spinner = generateBtn.querySelector('.loading-spinner');

    //     if (!goalInput.value.trim()) {
    //         alert('Please enter your goals first!');
    //         return;
    //     }

    //     // Show loading state
    //     btnText.textContent = 'Generating...';
    //     spinner.classList.remove('hidden');
    //     generateBtn.disabled = true;

    //     // Simulate API call delay
    //     await new Promise(resolve => setTimeout(resolve, 2000));

    //     // TODO: Replace with actual OpenRouter API call
        
    //     const apiResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    //         method: "POST",
    //         headers: {
    //         "Authorization": "Bearer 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",
    //         "Content-Type": "application/json"
    //         },
    //         body: JSON.stringify({
    //                 model: "openai/gpt-3.5-turbo", // or try 'openai/gpt-3.5-turbo'
    //                 messages: [
    //                         { role: "system", content: "You are a motivational productivity coach." },
    //                         { role: "user", content: `Create a work plan for: ${goalInput.value}, in ${availableTime} minutes.` }
    //                         ],  
    //                         })
    //                                             });

    //             const json = await apiResponse.json();
    //             console.log("API response:", json); // 👈 check what comes back

    //             const aiPlan = json.choices?.[0]?.message?.content || "⚠️ No plan generated.";
    //             planContent.innerHTML = `<div class="plan-section"><p>${aiPlan}</p></div>`;


        
    //     // Get available time from select input
    //     // const availableTime = parseInt(document.getElementById('availableTime').value);
        
    //     // // For now, use a structured dummy response
    //     // const dummyPlan = this.generateDummyPlan(goalInput.value, availableTime);
        
    //     // planContent.innerHTML = dummyPlan;
    //     planOutput.classList.remove('hidden');
        
    //     // Bind plan control events
    //     this.bindPlanEvents();

    //     // Reset button state
    //     btnText.textContent = 'Generate Plan';
    //     spinner.classList.add('hidden');
    //     generateBtn.disabled = false;
    // }

    async generatePlan() {
    const goalInput = document.getElementById('goalInput');
    const availableTime = parseInt(document.getElementById('availableTime').value);
    const generateBtn = document.getElementById('generatePlanBtn');
    const planOutput = document.getElementById('planOutput');
    const planContent = document.getElementById('planContent');
    const btnText = generateBtn.querySelector('.btn-text');
    const spinner = generateBtn.querySelector('.loading-spinner');

    if (!goalInput.value.trim()) {
        alert('Please enter your goals first!');
        return;
    }

    // Show loading UI
    btnText.textContent = 'Generating...';
    spinner.classList.remove('hidden');
    generateBtn.disabled = true;

    try {
        const response = await fetch("/api/ai-plan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                prompt: `My goal: ${goalInput.value}. I have ${availableTime} minutes. Create a clear, bullet-style productivity plan for me.`
            })
        });

        const json = await response.json();
        console.log("🔎 API Response:", json);

        if (json.result) {
            const planText = json.result;
            planContent.innerHTML = `<div class="plan-section"><p>${planText.replace(/\n/g, "<br>")}</p></div>`;
            localStorage.setItem("lastPlan", planContent.innerHTML);
        } else {
            planContent.innerHTML = `<p>⚠️ No plan was generated. Try again later.</p>`;
        }
    } catch (err) {
        console.error("❌ Error:", err);
        planContent.innerHTML = `<p>⚠️ Failed to connect to AI. Try again later.</p>`;
    }

    localStorage.setItem("lastPlan", planContent.innerHTML);
    planOutput.classList.remove('hidden');
    this.bindPlanEvents();

    // Reset button state
    btnText.textContent = 'Generate Plan';
    spinner.classList.add('hidden');
    generateBtn.disabled = false;
}


    generateDummyPlan(goals, availableMinutes) {
        const sessions = Math.floor(availableMinutes / 30); // 25 min work + 5 min break
        const workSessions = Math.max(1, Math.floor(sessions * 0.8)); // 80% work, 20% breaks
        
        let scheduleHtml = '';
        for (let i = 1; i <= workSessions; i++) {
            scheduleHtml += `<li><strong>Session ${i}:</strong> Focus on ${i === 1 ? 'primary objectives' : i <= Math.ceil(workSessions * 0.7) ? 'core tasks' : 'review and polish'} (25 min)</li>`;
            if (i < workSessions) {
                scheduleHtml += `<li><strong>Break:</strong> Rest and recharge (5 min)</li>`;
            }
        }
        
        return `
            <div class="plan-section">
                <h4>🎯 Focus Objectives</h4>
                <p>Based on your goals: "<em>${goals}</em>" and your available ${availableMinutes} minutes, here's your optimized plan:</p>
                <ul>
                    <li>Complete ${workSessions} focused work sessions of 25 minutes each</li>
                    <li>Take strategic breaks to maintain high performance</li>
                    <li>Prioritize your most important tasks first</li>
                </ul>
            </div>
            
            <div class="plan-section">
                <h4>⏰ Time-Optimized Schedule</h4>
                <ul>
                    ${scheduleHtml}
                </ul>
                <p><strong>Total productive time:</strong> ${workSessions * 25} minutes</p>
            </div>
            
            <div class="plan-section">
                <h4>🧠 Productivity Tips</h4>
                <ul>
                    <li>Eliminate distractions (phone, social media, notifications)</li>
                    <li>Set a specific intention for each session</li>
                    <li>Use this timer to track each 25-minute block</li>
                    <li>Take breaks seriously - they boost your next session's quality</li>
                </ul>
            </div>
        `;
    }

    // Plan Control Functions
    togglePlan() {
        const planContent = document.getElementById('planContent');
        const toggleIcon = document.getElementById('toggleIcon');
        
        if (planContent.classList.contains('collapsed')) {
            planContent.classList.remove('collapsed');
            toggleIcon.textContent = '−';
        } else {
            planContent.classList.add('collapsed');
            toggleIcon.textContent = '+';
        }
    }
    copyPlan() {
  const planText = document.getElementById("planContent");
  if (!planText) {
    return;
  }

navigator.clipboard.writeText(planText.innerText)

this.showCopyToast();
    
}

showCopyToast() {
  const toast = document.getElementById("copyToast");
  toast.classList.add("show");
  toast.classList.remove("hide");

  setTimeout(() => {
    toast.classList.add("hide");
    toast.classList.remove("show");
  }, 2000);
}



    removePlan() {
        const planOutput = document.getElementById('planOutput');
        const goalInput = document.getElementById('goalInput');
        
        // Hide the plan output
        planOutput.classList.add('hidden');
        
        // Clear the goal input
        goalInput.value = '';
        
        // Reset plan content
        document.getElementById('planContent').innerHTML = '';
        document.getElementById('planContent').classList.remove('collapsed');
        document.getElementById('toggleIcon').textContent = '−';
        // Remove saved plan from localStorage
        localStorage.removeItem("lastPlan");
        

    }

    downloadPlanAsPDF() {
        const planContent = document.getElementById('planContent');
        const goalInput = document.getElementById('goalInput');
        const availableTime = document.getElementById('availableTime');
        
        if (!planContent.innerHTML.trim()) {
            alert('No plan to download! Please generate a plan first.');
            return;
        }
        
        // Create a clean version for download
        const downloadContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FocusFuel AI - Productivity Plan</title>
    <style>
        body { 
            font-family: 'Arial', sans-serif; 
            padding: 30px; 
            line-height: 1.6; 
            color: #1f2937;
            max-width: 800px;
            margin: 0 auto;
        }
        h1 { 
            color: #6366f1; 
            text-align: center; 
            margin-bottom: 30px; 
            font-size: 2.5rem;
        }
        .meta { 
            background: #f8fafc; 
            padding: 20px; 
            border-radius: 12px; 
            margin-bottom: 30px; 
            border-left: 4px solid #6366f1;
        }
        .meta p { margin: 8px 0; font-size: 1.1rem; }
        .meta strong { color: #4f46e5; }
        h4 { 
            color: #4f46e5; 
            margin-top: 25px; 
            margin-bottom: 15px;
            font-size: 1.3rem;
        }
        ul { margin-left: 25px; }
        li { 
            margin-bottom: 10px; 
            font-size: 1rem;
        }
        .plan-section { 
            margin-bottom: 30px; 
            padding: 20px;
            border-radius: 8px;
            background: #f9fafb;
        }
        strong { color: #1f2937; }
        @media print {
            body { padding: 20px; }
            .meta { background: #f0f0f0 !important; }
            .plan-section { background: #f5f5f5 !important; }
        }
    </style>
</head>
<body>
    <h1>🎯 FocusFuel AI - Productivity Plan</h1>
    <div class="meta">
        <p><strong>Goals:</strong> ${goalInput.value}</p>
        <p><strong>Available Time:</strong> ${availableTime.options[availableTime.selectedIndex].text}</p>
        <p><strong>Generated:</strong> ${new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        })}</p>
    </div>
    <div class="plan-content">
        ${planContent.innerHTML}
    </div>
    <footer style="margin-top: 40px; text-align: center; color: #6b7280; font-size: 0.9rem;">
        <p>Generated by FocusFuel AI - Your Productivity Companion</p>
    </footer>
</body>
</html>`;
        
        // Create blob and download
        const blob = new Blob([downloadContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `FocusFuel-AI-Plan-${new Date().toISOString().split('T')[0]}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // Show feedback
        const downloadBtn = document.getElementById('downloadPlanBtn');
        const originalText = downloadBtn.textContent;
        downloadBtn.textContent = '✓';
        downloadBtn.style.background = 'rgba(16, 185, 129, 0.2)';
        setTimeout(() => {
            downloadBtn.textContent = originalText;
            downloadBtn.style.background = '';
        }, 2000);
    }

    // TODO: Implement actual OpenRouter API integration
    async callOpenRouterAPI(goals) {
        // This will be implemented when integrating with OpenRouter
        // const apiKey = process.env.OPENROUTER_API_KEY || 'your-api-key';
        // const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        //     method: 'POST',
        //     headers: {
        //         'Authorization': `Bearer ${apiKey}`,
        //         'Content-Type': 'application/json'
        //     },
        //     body: JSON.stringify({
        //         model: 'anthropic/claude-3-sonnet',
        //         messages: [{
        //             role: 'user',
        //             content: `Create a detailed productivity plan for: ${goals}`
        //         }]
        //     })
        // });
        // return response.json();
    }

    // Timer Functions
    startTimer() {
    if (!this.timer.isRunning) {
        const durationMinutes = parseInt(document.getElementById('sessionDuration')?.value) || 25;

        this.timer.originalDuration = durationMinutes * 60;
        this.timer.remainingTime = this.timer.originalDuration;
        this.timer.isRunning = true;
        this.timer.isPaused = false;

        document.getElementById('startBtn').disabled = true;
        document.getElementById('stopBtn').disabled = false;
        document.getElementById('stopBtn').textContent = 'Pause';
        document.getElementById('sessionStatus').textContent = 'Focus session in progress...';

        this.timer.interval = setInterval(() => {
            if (this.timer.isRunning && !this.timer.isPaused) {
                this.timer.remainingTime--;

                if (this.timer.remainingTime <= 0) {
                    clearInterval(this.timer.interval);
                    this.timer.isRunning = false;
                    document.getElementById('timerDisplay').textContent = '00:00';
                    document.getElementById('startBtn').disabled = false;
                    document.getElementById('stopBtn').disabled = true;
                    
                    document.getElementById('stopBtn').textContent = 'Pause';

                    const actualSessionTime = this.timer.originalDuration;

                    if (actualSessionTime >= 60) {
                        this.saveSession(actualSessionTime);
                        document.getElementById('sessionStatus').textContent =
                            `Session completed! Duration: ${this.formatTime(actualSessionTime)}`;
                    } else {
                        document.getElementById('sessionStatus').textContent =
                            `Session too short (${actualSessionTime}s). Minimum 1 minute required.`;
                    }

                    this.triggerMotivationalMessage();
                } else {
                    document.getElementById('timerDisplay').textContent = this.formatTime(this.timer.remainingTime);
                }
            }
        }, 1000);
    }

    document.getElementById('stopBtnR').disabled = false;
    
}




    togglePauseResume() {
    const btn = document.getElementById('stopBtn');

    if (this.timer.isRunning && !this.timer.isPaused) {
        this.timer.isPaused = true;
        btn.textContent = 'Resume';
        document.getElementById('sessionStatus').textContent = '⏸️ Session paused';
    } else if (this.timer.isRunning && this.timer.isPaused) {
        this.timer.isPaused = false;
        btn.textContent = 'Pause';
        document.getElementById('sessionStatus').textContent = '▶️ Focus session resumed...';
    }
    document.getElementById('stopBtnR').disabled = false;
}




    stopTimer() {
    if (this.timer.isRunning) {
        this.timer.isRunning = false;
        clearInterval(this.timer.interval);

        const actualSessionTime = this.timer.originalDuration - this.timer.remainingTime;

        if (actualSessionTime >= 60) {
            this.saveSession(actualSessionTime);
            document.getElementById('sessionStatus').textContent = 
                `Session completed! Duration: ${this.formatTime(actualSessionTime)}`;
        } else {
            document.getElementById('sessionStatus').textContent = 
                `Session too short (${actualSessionTime}s). Minimum 1 minute required.`;
        }

        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
        document.getElementById('stopBtnR').disabled = true;
    }
}


    resetTimer() {
        this.timer.isRunning = false;
        this.timer.elapsedTime = 0;
        clearInterval(this.timer.interval);
        
        document.getElementById('timerDisplay').textContent= '00:00';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
        document.getElementById('sessionStatus').textContent = '';
    }

    updateTimer() {
        if (this.timer.isRunning) {
            this.timer.elapsedTime = Date.now() - this.timer.startTime;
            const seconds = Math.floor(this.timer.elapsedTime / 1000);
            document.getElementById('timerDisplay').textContent = this.formatTime(seconds);
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // Session Management
    saveSession(duration) {
    const today = this.getTodayString();
    const sessions = this.getTodaySessions();

    // 1. Save to your original per-day key
    sessions.push({
        duration: duration,
        timestamp: Date.now()
    });

    localStorage.setItem(`sessions_${today}`, JSON.stringify(sessions));

    // 2. Save to global chart data key for line chart
    const chartData = JSON.parse(localStorage.getItem("focusSessions") || "[]");

    chartData.push({
        date: today,
        minutes: Math.round(duration / 60)
    });

    localStorage.setItem("focusSessions", JSON.stringify(chartData));

    // 3. Update UI
    this.updateDailySummary();
    this.renderCalendar();
    this.updateStreakDisplay();
}




    triggerMotivationalMessage() {
    const messages = [
        "🔥 Great job! Another session down, you're on fire!",
        "🎯 You stayed focused. That's how goals are crushed!",
        "💡 Small steps = big change. Keep going!",
        "⏳ Your time is valuable and you used it well!"
    ];
    const random = messages[Math.floor(Math.random() * messages.length)];
    const msgBox = document.getElementById('motivationalMessage');
        msgBox.textContent = random;
        msgBox.classList.remove('hidden');

    // Optional: Hide after 10 seconds
    setTimeout(() => {
        msgBox.classList.add('hidden');
    }, 10000);

    }

    getTodaySessions() {
        const today = this.getTodayString();
        const sessions = localStorage.getItem(`sessions_${today}`);
        return sessions ? JSON.parse(sessions) : [];
    }

    loadTodaysSessions() {
        // This ensures the daily summary is updated when the app loads
        this.updateDailySummary();
    }

    getTodayString() {
        const today = new Date();
        // Use local date to avoid timezone issues
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`; // YYYY-MM-DD format
    }

    getDateString(date) {
        // Helper function to get local date string
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Daily Summary Functions
    updateDailySummary() {
        const sessions = this.getTodaySessions();
        const sessionCount = sessions.length;
        const totalTime = sessions.reduce((sum, session) => sum + session.duration, 0);
        const totalMinutes = Math.floor(totalTime / 60);

        document.getElementById('dailySessions').textContent = sessionCount;
        document.getElementById('dailyTime').textContent = `${totalMinutes} minutes`;

        // Get current daily goal
        const dailyGoal = parseInt(document.getElementById('dailyGoal').value);
        
        // Update progress bar based on current goal
        const progressPercentage = Math.min((totalMinutes / dailyGoal) * 100, 100);
        document.getElementById('progressFill').style.width = `${progressPercentage}%`;
    }

    updateDailyGoal() {
        // Save the new goal to localStorage
        const newGoal = document.getElementById('dailyGoal').value;
        localStorage.setItem('dailyGoal', newGoal);
        
        // Update the progress bar with the new goal
        this.updateDailySummary();
    }

    loadDailyGoal() {
        // Load saved goal from localStorage
        const savedGoal = localStorage.getItem('dailyGoal');
        if (savedGoal) {
            document.getElementById('dailyGoal').value = savedGoal;
        }
    }

    // Calendar Functions
    renderCalendar() {
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];

        // Update month title
        document.getElementById('currentMonth').textContent = 
            `${monthNames[this.currentMonth.getMonth()]} ${this.currentMonth.getFullYear()}`;

        // Get first day of month and number of days
        const firstDay = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), 1);
        const lastDay = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        const calendarDays = document.getElementById('calendarDays');
        calendarDays.innerHTML = '';

        // Generate 42 days (6 weeks)
        for (let i = 0; i < 42; i++) {
            const day = new Date(startDate);
            day.setDate(startDate.getDate() + i);

            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day.getDate();
            dayElement.setAttribute('data-date', this.getDateString(day));

            // Check if day is in current month
            if (day.getMonth() !== this.currentMonth.getMonth()) {
                dayElement.classList.add('other-month');
            }

            // Check if day is today
            const today = new Date();
            if (day.toDateString() === today.toDateString()) {
                dayElement.classList.add('today');
            }

            // Check if day has sessions
            const dayString = this.getDateString(day);
            const daySessions = localStorage.getItem(`sessions_${dayString}`);
            if (daySessions && JSON.parse(daySessions).length > 0) {
                dayElement.classList.add('has-session');
                
                // Calculate total time for this day
                const sessions = JSON.parse(daySessions);
                const totalMinutes = Math.floor(sessions.reduce((sum, session) => sum + session.duration, 0) / 60);
                dayElement.setAttribute('data-time', `${totalMinutes}m`);
            }

            // Add click event for day information
            dayElement.addEventListener('click', () => this.showDayInfo(this.getDateString(day)));

            calendarDays.appendChild(dayElement);
        }
    }

    navigateMonth(direction) {
        this.currentMonth.setMonth(this.currentMonth.getMonth() + direction);
        this.renderCalendar();
    }

    // Streak Calculation
    updateStreakDisplay() {
        const streak = this.calculateStreak();
        document.getElementById('streakCounter').textContent = `🔥 Current Streak: ${streak} days`;
    }

    calculateStreak() {
        let streak = 0;
        const today = new Date();
        
        // First check if today has valid sessions
        const todaySessions = this.getTodaySessions();
        const todayValidSessions = todaySessions.filter(session => session.duration >= 60);
        if (todayValidSessions.length > 0) {
            streak++;
        }
        
        // Then start from yesterday and count backwards
        let checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - 1);

        while (true) {
            const dateString = this.getDateString(checkDate);
            const sessions = localStorage.getItem(`sessions_${dateString}`);
            
            if (sessions && JSON.parse(sessions).length > 0) {
                // Check if any session is at least 1 minute
                const parsedSessions = JSON.parse(sessions);
                const validSessions = parsedSessions.filter(session => session.duration >= 60);
                
                if (validSessions.length > 0) {
                    streak++;
                    checkDate.setDate(checkDate.getDate() - 1);
                } else {
                    break;
                }
            } else {
                break;
            }
        }

        return streak;
    }

    // Day Information Modal Functions
    showDayInfo(dateString) {
        const sessions = localStorage.getItem(`sessions_${dateString}`);
        const modal = document.getElementById('dayInfoModal');
        const title = document.getElementById('dayInfoTitle');
        const content = document.getElementById('dayInfoContent');
        
        const date = new Date(dateString + 'T00:00:00');
        const formattedDate = date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        title.textContent = formattedDate;
        
        if (sessions && JSON.parse(sessions).length > 0) {
            const parsedSessions = JSON.parse(sessions);
            const totalTime = parsedSessions.reduce((sum, session) => sum + session.duration, 0);
            const totalMinutes = Math.floor(totalTime / 60);
            const validSessions = parsedSessions.filter(session => session.duration >= 60);
            
            content.innerHTML = `
                <div class="day-stats">
                    <div class="stat-item">
                        <span class="stat-label">Total Sessions:</span>
                        <span class="stat-value">${parsedSessions.length}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Valid Sessions (≥1 min):</span>
                        <span class="stat-value">${validSessions.length}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Total Focus Time:</span>
                        <span class="stat-value">${totalMinutes} minutes</span>
                    </div>
                </div>
                
                <h4 style="margin-top: 1.5rem; margin-bottom: 1rem; color: var(--primary-color);">Session Details:</h4>
                <div class="session-list">
                    ${parsedSessions.map((session, index) => {
                        const sessionMinutes = Math.floor(session.duration / 60);
                        const sessionSeconds = session.duration % 60;
                        const timestamp = new Date(session.timestamp).toLocaleTimeString();
                        return `
                            <div class="session-item" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(255, 255, 255, 0.1); border-radius: 8px; margin-bottom: 0.5rem;">
                                <span>Session ${index + 1}</span>
                                <span>${sessionMinutes}:${sessionSeconds.toString().padStart(2, '0')} at ${timestamp}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        } else {
            content.innerHTML = `
                <div class="no-data" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    <p>No focus sessions recorded for this day.</p>
                    <p>Start a timer session to track your productivity!</p>
                </div>
            `;
        }
        
        modal.classList.remove('hidden');
    }
    
    closeDayInfo() {
        document.getElementById('dayInfoModal').classList.add('hidden');
    }

    // Utility Functions
    checkNewDay() {
        const currentDate = new Date().toDateString();
        const lastDate = localStorage.getItem('lastActiveDate');
        
        if (lastDate !== currentDate) {
            localStorage.setItem('lastActiveDate', currentDate);
            this.updateDailySummary();
            this.renderCalendar();
            this.updateStreakDisplay();
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FocusFuelAI();
    
    // Check for new day every minute
    setInterval(() => app.checkNewDay(), 60000);
});

// Add some CSS classes dynamically for plan sections
const style = document.createElement('style');
style.textContent = `
    .plan-section {
        margin-bottom: 1.5rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid #e5e7eb;
    }
    
    .plan-section:last-child {
        border-bottom: none;
        margin-bottom: 0;
        padding-bottom: 0;
    }
    
    .plan-section h4 {
        color: var(--primary-color);
        margin-bottom: 0.75rem;
        font-weight: 600;
        font-size: 1.1rem;
    }
    
    .plan-section ul {
        margin-left: 1.5rem;
        margin-top: 0.5rem;
    }
    
    .plan-section li {
        margin-bottom: 0.5rem;
        line-height: 1.6;
    }
    
    .plan-section strong {
        color: var(--text-primary);
        font-weight: 600;
    }
`;
document.head.appendChild(style);

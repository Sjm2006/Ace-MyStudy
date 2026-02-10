// DOM Elements
const subjectForm = document.getElementById('subject-form');
const subjectNameInput = document.getElementById('subject-name');
const examDateInput = document.getElementById('exam-date');
const dailyHoursInput = document.getElementById('daily-hours');
const hoursRangeInput = document.getElementById('hours-range');
const generatePlanBtn = document.getElementById('generate-plan-btn');
const subjectsContainer = document.getElementById('subjects-container');
const studyPlanContainer = document.getElementById('study-plan-container');
const clearSubjectsBtn = document.getElementById('clear-subjects-btn');
const resetPlanBtn = document.getElementById('reset-plan-btn');
const resetAllBtn = document.getElementById('reset-all-btn');
const generatePlanPromptBtn = document.getElementById('generate-plan-prompt');
const themeToggle = document.getElementById('theme-toggle');
const newQuoteBtn = document.getElementById('new-quote-btn');
const subjectFilter = document.getElementById('subject-filter');
const showCompletedBtn = document.getElementById('show-completed');
const prevPeriodBtn = document.getElementById('prev-period');
const nextPeriodBtn = document.getElementById('next-period');
const currentPeriodEl = document.getElementById('current-period');
const refreshAnalyticsBtn = document.getElementById('refresh-analytics');
const aiSuggestBtn = document.getElementById('ai-suggest-btn');
const aiModal = document.getElementById('ai-modal');
const aiModalClose = document.getElementById('ai-modal-close');
const aiModalContent = document.getElementById('ai-modal-content');

// Stats Elements
const subjectCountEl = document.getElementById('subjects-count');
const daysCountEl = document.getElementById('days-count');
const focusScoreEl = document.getElementById('focus-score');
const streakCountEl = document.getElementById('streak-count');
const completionRateEl = document.getElementById('completion-rate');
const weeklyProgressEl = document.getElementById('weekly-progress');

// Set minimum exam date to today
const today = new Date();
today.setHours(0, 0, 0, 0);
const todayStr = today.toISOString().split('T')[0];
examDateInput.setAttribute('min', todayStr);
examDateInput.value = todayStr;

// Initialize app state
window.subjects = [];
window.dailyStudyHours = 3;
window.studyPlan = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Load theme preference
    const savedTheme = localStorage.getItem('studyPlanner_theme') || 'light';
    document.body.className = `theme-${savedTheme}`;
    updateThemeToggle(savedTheme);

    // Set up event listeners
    setupEventListeners();

    // Load data from localStorage
    loadFromLocalStorage();

    // Render UI
    renderSubjectsList();
    renderStudyPlan();
    updateStats();
    updateSubjectFilter();

    // Initialize UI elements
    initializeDifficultyButtons();
    syncHoursInputs();

    // Generate initial quote
    generateQuote();

    // Show analytics if plan exists
    if (window.studyPlan && window.studyPlan.length > 0) {
        document.querySelector('.analytics-section').style.display = 'block';
    }
});

// Set up all event listeners
function setupEventListeners() {
    // Form submission
    subjectForm.addEventListener('submit', handleAddSubject);

    // Plan generation
    generatePlanBtn.addEventListener('click', generateStudyPlan);
    generatePlanPromptBtn.addEventListener('click', generateStudyPlan);

    // Subject management
    clearSubjectsBtn.addEventListener('click', clearSubjects);
    resetPlanBtn.addEventListener('click', resetStudyPlan);
    resetAllBtn.addEventListener('click', resetAllData);

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Quote refresh
    newQuoteBtn.addEventListener('click', generateQuote);

    // Subject filter and view toggles
    subjectFilter.addEventListener('change', filterStudyPlan);
    showCompletedBtn.addEventListener('click', toggleCompletedSessions);

    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    document.querySelectorAll('.plan-view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.plan-view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Date navigation
    prevPeriodBtn.addEventListener('click', navigatePeriod);
    nextPeriodBtn.addEventListener('click', navigatePeriod);

    // Analytics refresh
    refreshAnalyticsBtn.addEventListener('click', refreshAnalytics);

    // AI Suggestions
    aiSuggestBtn.addEventListener('click', showAISuggestions);
    aiModalClose.addEventListener('click', closeAIModal);
    aiModal.addEventListener('click', (e) => {
        if (e.target === aiModal) closeAIModal();
    });

    // Hours input synchronization
    dailyHoursInput.addEventListener('input', () => {
        hoursRangeInput.value = dailyHoursInput.value;
        window.dailyStudyHours = parseFloat(dailyHoursInput.value) || 3;
        saveToLocalStorage();
    });

    hoursRangeInput.addEventListener('input', () => {
        dailyHoursInput.value = hoursRangeInput.value;
        window.dailyStudyHours = parseFloat(hoursRangeInput.value) || 3;
        saveToLocalStorage();
    });

    // Event delegation for dynamic elements
    subjectsContainer.addEventListener('click', handleSubjectsContainerClick);
    studyPlanContainer.addEventListener('change', handleStudyPlanChange);
}

// Initialize difficulty buttons
function initializeDifficultyButtons() {
    document.querySelectorAll('.difficulty-btn').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.difficulty-btn').forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        });
    });
}

// Sync hours inputs
function syncHoursInputs() {
    dailyHoursInput.value = window.dailyStudyHours || 3;
    hoursRangeInput.value = window.dailyStudyHours || 3;
}

// Load data from localStorage
function loadFromLocalStorage() {
    // Load subjects
    const savedSubjects = localStorage.getItem('studyPlanner_subjects');
    window.subjects = savedSubjects ? JSON.parse(savedSubjects) : [];

    // Load daily study hours
    const savedDailyHours = localStorage.getItem('studyPlanner_dailyHours');
    window.dailyStudyHours = savedDailyHours ? parseFloat(savedDailyHours) : 3;

    // Load study plan
    const savedPlan = localStorage.getItem('studyPlanner_studyPlan');
    window.studyPlan = savedPlan ? JSON.parse(savedPlan) : null;

    // Load theme preference
    const savedTheme = localStorage.getItem('studyPlanner_theme');
    if (savedTheme) {
        document.body.className = `theme-${savedTheme}`;
    }
}

// Save data to localStorage
function saveToLocalStorage() {
    localStorage.setItem('studyPlanner_subjects', JSON.stringify(window.subjects));
    localStorage.setItem('studyPlanner_dailyHours', window.dailyStudyHours.toString());
    localStorage.setItem('studyPlanner_studyPlan', JSON.stringify(window.studyPlan));
    localStorage.setItem('studyPlanner_theme', document.body.className.replace('theme-', ''));
}

// Toggle theme
function toggleTheme() {
    const currentTheme = document.body.className.includes('dark') ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.className = `theme-${newTheme}`;
    updateThemeToggle(newTheme);
    localStorage.setItem('studyPlanner_theme', newTheme);
}

// Update theme toggle icon
function updateThemeToggle(theme) {
    const moonIcon = themeToggle.querySelector('.fa-moon');
    const sunIcon = themeToggle.querySelector('.fa-sun');
    if (theme === 'dark') {
        moonIcon.style.opacity = '0';
        sunIcon.style.opacity = '1';
    } else {
        moonIcon.style.opacity = '1';
        sunIcon.style.opacity = '0';
    }
}

// Handle adding a new subject
function handleAddSubject(e) {
    e.preventDefault();
    const name = subjectNameInput.value.trim();
    const difficulty = document.querySelector('.difficulty-btn.active').dataset.level;
    const examDateStr = examDateInput.value;

    // Validate exam date is not in the past
    const examDate = new Date(examDateStr);
    examDate.setHours(0, 0, 0, 0);
    if (examDate < today) {
        alert('Exam date cannot be in the past. Please select a future date.');
        return;
    }

    // Create subject object
    const newSubject = {
        id: Date.now().toString(),
        name,
        difficulty,
        examDate: examDateStr
    };

    // Add to subjects array
    window.subjects.push(newSubject);

    // Save and render
    saveToLocalStorage();
    renderSubjectsList();
    updateStats();
    updateSubjectFilter();

    // Reset form
    subjectForm.reset();
    examDateInput.value = todayStr;
    document.querySelector('.difficulty-btn[data-level="medium"]').click();

    // Show success message
    alert(`Subject "${name}" added successfully!`);
}

// Render the list of subjects
function renderSubjectsList() {
    if (window.subjects.length === 0) {
        subjectsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎓</div>
                <h3>No Subjects Added Yet</h3>
                <p>Add your first subject to begin creating your personalized study plan</p>
                <div class="empty-illustration">
                    <div class="book-stack">
                        <div class="book"></div>
                        <div class="book"></div>
                        <div class="book"></div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // Sort subjects by exam date (closest first)
    const sortedSubjects = [...window.subjects].sort((a, b) =>
        new Date(a.examDate) - new Date(b.examDate)
    );

    subjectsContainer.innerHTML = sortedSubjects.map(subject => {
        const examDate = new Date(subject.examDate);
        const formattedDate = examDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        const difficultyClass = subject.difficulty;
        const difficultyLabel = subject.difficulty.charAt(0).toUpperCase() + subject.difficulty.slice(1);

        // Calculate progress for this subject
        const subjectProgress = calculateSubjectProgress(subject.id);

        return `
            <div class="subject-card ${difficultyClass}" data-id="${subject.id}">
                <div class="subject-info">
                    <div class="subject-name ${difficultyClass}">${subject.name}</div>
                    <div class="subject-details">
                        <div class="subject-detail-item">
                            <i class="fas fa-calendar-day"></i>
                            <span>Exam: ${formattedDate}</span>
                        </div>
                        <div class="subject-detail-item">
                            <i class="fas fa-chart-line"></i>
                            <span>Difficulty: ${difficultyLabel}</span>
                        </div>
                        <div class="subject-detail-item">
                            <i class="fas fa-clock"></i>
                            <span>${getTotalStudyHours(subject.id)} hrs allocated</span>
                        </div>
                    </div>
                    <div class="subject-progress">
                        <div class="progress-label-small">
                            <span>Progress</span>
                            <span>${subjectProgress}%</span>
                        </div>
                        <div class="progress-bar-small">
                            <div class="progress-fill-small" style="width: ${subjectProgress}%"></div>
                        </div>
                    </div>
                </div>
                <div class="subject-actions">
                    <button class="btn btn-secondary btn-sm edit-subject" data-id="${subject.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm delete-subject" data-id="${subject.id}">
                        <i class="fas fa-trash-alt"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Calculate progress for a subject
function calculateSubjectProgress(subjectId) {
    if (!window.studyPlan) return 0;
    let totalSessions = 0;
    let completedSessions = 0;
    window.studyPlan.forEach(day => {
        day.sessions.forEach(session => {
            if (session.subjectId === subjectId) {
                totalSessions++;
                if (session.completed) completedSessions++;
            }
        });
    });
    return totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
}

// Get total study hours allocated to a subject
function getTotalStudyHours(subjectId) {
    if (!window.studyPlan) return 0;
    let totalHours = 0;
    window.studyPlan.forEach(day => {
        day.sessions.forEach(session => {
            if (session.subjectId === subjectId) {
                totalHours += session.duration;
            }
        });
    });
    return totalHours.toFixed(1);
}

// Handle clicks in the subjects container (edit/delete)
function handleSubjectsContainerClick(e) {
    if (e.target.closest('.delete-subject')) {
        const subjectId = e.target.closest('.delete-subject').dataset.id;
        deleteSubject(subjectId);
    } else if (e.target.closest('.edit-subject')) {
        const subjectId = e.target.closest('.edit-subject').dataset.id;
        editSubject(subjectId);
    }
}

// Delete a subject
function deleteSubject(id) {
    if (confirm('Are you sure you want to delete this subject?')) {
        const subjectName = window.subjects.find(s => s.id === id)?.name;
        window.subjects = window.subjects.filter(subject => subject.id !== id);
        saveToLocalStorage();
        renderSubjectsList();
        updateStats();
        updateSubjectFilter();

        // If study plan exists, prompt to regenerate
        if (window.studyPlan) {
            if (confirm('Subject deleted. Would you like to regenerate your study plan?')) {
                generateStudyPlan();
            }
        }
    }
}

// Edit a subject
function editSubject(id) {
    const subject = window.subjects.find(s => s.id === id);
    if (!subject) return;

    // Populate form with subject data
    subjectNameInput.value = subject.name;
    examDateInput.value = subject.examDate;

    // Set difficulty button
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.level === subject.difficulty);
    });

    // Change form submit button text
    const submitBtn = subjectForm.querySelector('button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Subject';
    submitBtn.dataset.editingId = id;

    // Scroll to form
    document.querySelector('.input-section').scrollIntoView({ behavior: 'smooth' });

    // Change form submit handler temporarily
    subjectForm.onsubmit = (e) => {
        e.preventDefault();
        updateSubject(id);
    };
}

// Update an existing subject
function updateSubject(id) {
    const name = subjectNameInput.value.trim();
    const difficulty = document.querySelector('.difficulty-btn.active').dataset.level;
    const examDateStr = examDateInput.value;

    // Validate exam date
    const examDate = new Date(examDateStr);
    examDate.setHours(0, 0, 0, 0);
    if (examDate < today) {
        alert('Exam date cannot be in the past. Please select a future date.');
        return;
    }

    // Find and update subject
    const subjectIndex = window.subjects.findIndex(s => s.id === id);
    if (subjectIndex !== -1) {
        const oldName = window.subjects[subjectIndex].name;
        window.subjects[subjectIndex] = {
            id,
            name,
            difficulty,
            examDate: examDateStr
        };

        // Save and render
        saveToLocalStorage();
        renderSubjectsList();
        updateStats();
        updateSubjectFilter();

        // Reset form
        subjectForm.reset();
        examDateInput.value = todayStr;
        document.querySelector('.difficulty-btn[data-level="medium"]').click();
        const submitBtn = subjectForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-plus"></i> Add Subject';
        delete submitBtn.dataset.editingId;
        subjectForm.onsubmit = handleAddSubject;

        // Prompt to regenerate plan
        if (window.studyPlan) {
            if (confirm('Subject updated. Would you like to regenerate your study plan?')) {
                generateStudyPlan();
            }
        }
    }
}

// Clear all subjects
function clearSubjects() {
    if (window.subjects.length === 0) {
        alert('No subjects to clear.');
        return;
    }

    if (confirm('Are you sure you want to clear all subjects? This will also reset your study plan.')) {
        const subjectCount = window.subjects.length;
        window.subjects = [];
        window.studyPlan = null;
        saveToLocalStorage();
        renderSubjectsList();
        renderStudyPlan();
        updateStats();
        updateSubjectFilter();
        document.querySelector('.analytics-section').style.display = 'none';
        alert(`${subjectCount} subjects cleared successfully!`);
    }
}

// Generate the study plan
function generateStudyPlan() {
    if (window.subjects.length === 0) {
        alert('Please add at least one subject before generating a study plan.');
        return;
    }

    // Get and validate daily study hours
    const dailyHours = parseFloat(dailyHoursInput.value);
    if (isNaN(dailyHours) || dailyHours <= 0) {
        alert('Please enter valid daily study hours (greater than 0).');
        return;
    }
    window.dailyStudyHours = dailyHours;

    // Find the last exam date
    const examDates = window.subjects.map(s => new Date(s.examDate));
    const lastExamDate = new Date(Math.max(...examDates));
    lastExamDate.setHours(0, 0, 0, 0);

    // Initialize study plan array
    const plan = [];
    let currentDate = new Date(today);

    // Generate plan from today until the last exam date
    while (currentDate <= lastExamDate) {
        // Get active subjects (exams on or after current date)
        const activeSubjects = window.subjects.filter(subject => {
            const examDate = new Date(subject.examDate);
            examDate.setHours(0, 0, 0, 0);
            return examDate >= currentDate;
        });

        if (activeSubjects.length > 0) {
            // Calculate weights for each subject based on difficulty and urgency
            const subjectWeights = activeSubjects.map(subject => {
                // Calculate days until exam
                const examDate = new Date(subject.examDate);
                examDate.setHours(0, 0, 0, 0);
                const timeDiff = examDate - currentDate;
                const daysUntilExam = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1; // +1 to avoid division by zero

                // Get difficulty weight (Easy: 1, Medium: 2, Hard: 3)
                const difficultyWeight = getDifficultyWeight(subject.difficulty);

                // Calculate urgency factor (closer exams have higher urgency)
                const urgencyFactor = 1 / daysUntilExam;

                // Final weight combines difficulty and urgency
                return {
                    subject,
                    weight: difficultyWeight * urgencyFactor
                };
            });

            // Calculate total weight
            const totalWeight = subjectWeights.reduce((sum, sw) => sum + sw.weight, 0);

            // Calculate time allocation for each subject
            const daySessions = subjectWeights.map(sw => {
                // Calculate proportional time allocation
                const timeAllocation = (sw.weight / totalWeight) * dailyHours;

                // Round to nearest 0.25 hours (15 minutes)
                const roundedHours = Math.round(timeAllocation * 4) / 4;

                return {
                    subjectId: sw.subject.id,
                    subjectName: sw.subject.name,
                    subjectDifficulty: sw.subject.difficulty,
                    duration: roundedHours,
                    completed: false
                };
            });

            // Add day to plan
            plan.push({
                date: currentDate.toISOString().split('T')[0],
                sessions: daySessions
            });
        }

        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1);
    }

    // Save the study plan
    window.studyPlan = plan;
    saveToLocalStorage();
    renderStudyPlan();
    updateStats();

    // Show analytics section
    document.querySelector('.analytics-section').style.display = 'block';

    // Show success message
    alert(`Study plan generated for ${plan.length} days!`);

    // Scroll to plan section
    document.querySelector('.plan-section').scrollIntoView({ behavior: 'smooth' });
}

// Get difficulty weight (Easy: 1, Medium: 2, Hard: 3)
function getDifficultyWeight(difficulty) {
    switch(difficulty) {
        case 'easy': return 1;
        case 'medium': return 2;
        case 'hard': return 3;
        default: return 2;
    }
}

// Render the study plan
function renderStudyPlan() {
    if (!window.studyPlan || window.studyPlan.length === 0) {
        studyPlanContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🚀</div>
                <h3>Ready to Generate Your Plan</h3>
                <p>Add subjects and click "Generate Smart Plan" to create your personalized study schedule</p>
                <button id="generate-plan-prompt" class="btn btn-accent btn-lg">
                    <i class="fas fa-bolt"></i> Generate Study Plan
                </button>
                <div class="features-showcase">
                    <div class="feature-item">
                        <div class="feature-icon"><i class="fas fa-brain"></i></div>
                        <div class="feature-text">AI-Powered scheduling that adapts to your learning pace</div>
                    </div>
                    <div class="feature-item">
                        <div class="feature-icon"><i class="fas fa-shield-alt"></i></div>
                        <div class="feature-text">100% offline - your data never leaves your device</div>
                    </div>
                    <div class="feature-item">
                        <div class="feature-icon"><i class="fas fa-chart-pie"></i></div>
                        <div class="feature-text">Visual progress tracking with completion analytics</div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // Render each day in the study plan
    studyPlanContainer.innerHTML = window.studyPlan.map((day, dayIndex) => {
        const date = new Date(day.date);
        const formattedDate = date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        // Check if this is today or a past date
        const isToday = isSameDate(date, today);
        const isPast = date < today && !isToday;

        // Calculate total study time for the day
        const totalHours = day.sessions.reduce((sum, session) => sum + session.duration, 0);

        // Calculate completion percentage
        const completedSessions = day.sessions.filter(s => s.completed).length;
        const completionPercentage = Math.round((completedSessions / day.sessions.length) * 100);

        return `
            <div class="day-card ${isPast ? 'past-day' : ''} ${isToday ? 'today' : ''}" data-date="${day.date}">
                <div class="day-header">
                    <span>${formattedDate}</span>
                    <span class="day-total">${totalHours.toFixed(1)} hrs</span>
                </div>
                <div class="day-content">
                    <div class="day-subjects">
                        ${day.sessions.map((session, sessionIndex) => `
                            <div class="subject-session ${session.subjectDifficulty}" data-day-index="${dayIndex}" data-session-index="${sessionIndex}">
                                <input
                                    type="checkbox"
                                    class="session-checkbox"
                                    ${session.completed ? 'checked' : ''}
                                >
                                <div class="session-details">
                                    <div class="session-subject">${session.subjectName}</div>
                                    <div class="session-duration">${session.duration.toFixed(1)} hours</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="day-progress">
                        <div class="day-progress-fill" style="width: ${completionPercentage}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Handle checkbox changes in study plan
function handleStudyPlanChange(e) {
    if (e.target.classList.contains('session-checkbox')) {
        const sessionEl = e.target.closest('.subject-session');
        const dayIndex = parseInt(sessionEl.dataset.dayIndex);
        const sessionIndex = parseInt(sessionEl.dataset.sessionIndex);
        const isChecked = e.target.checked;

        // Update study plan data
        if (window.studyPlan && window.studyPlan[dayIndex]) {
            window.studyPlan[dayIndex].sessions[sessionIndex].completed = isChecked;
            saveToLocalStorage();

            // Update the progress bar
            const dayCard = sessionEl.closest('.day-card');
            const progressFill = dayCard.querySelector('.day-progress-fill');
            const sessions = window.studyPlan[dayIndex].sessions;
            const completed = sessions.filter(s => s.completed).length;
            const percentage = Math.round((completed / sessions.length) * 100);
            progressFill.style.width = `${percentage}%`;

            // Update subject progress bars
            renderSubjectsList();

            // Update stats
            updateStats();
        }
    }
}

// Reset the study plan
function resetStudyPlan() {
    if (!window.studyPlan) {
        alert('No study plan to reset.');
        return;
    }

    if (confirm('Are you sure you want to reset your study plan? Your subjects will be preserved.')) {
        window.studyPlan = null;
        saveToLocalStorage();
        renderStudyPlan();
        updateStats();
        document.querySelector('.analytics-section').style.display = 'none';
        alert('Study plan reset successfully!');
    }
}

// Reset all data
function resetAllData() {
    if (confirm('Are you sure you want to reset the entire planner? All data will be permanently lost.')) {
        window.subjects = [];
        window.dailyStudyHours = 3;
        window.studyPlan = null;
        localStorage.removeItem('studyPlanner_subjects');
        localStorage.removeItem('studyPlanner_dailyHours');
        localStorage.removeItem('studyPlanner_studyPlan');
        dailyHoursInput.value = '3';
        hoursRangeInput.value = '3';
        renderSubjectsList();
        renderStudyPlan();
        updateStats();
        updateSubjectFilter();
        document.querySelector('.analytics-section').style.display = 'none';
        alert('Entire planner reset successfully!');
    }
}

// Helper function to check if two dates are the same day
function isSameDate(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
}

// Update stats display
function updateStats() {
    // Subjects count
    subjectCountEl.textContent = window.subjects.length;

    // Study days count
    daysCountEl.textContent = window.studyPlan ? window.studyPlan.length : 0;

    // Focus score (simulated)
    focusScoreEl.textContent = window.studyPlan ?
        Math.min(100, Math.round((window.studyPlan.reduce((sum, day) =>
            sum + day.sessions.filter(s => s.completed).length, 0) /
            (window.studyPlan.length * 3)) * 100)) : 0;

    // Streak count (simulated)
    streakCountEl.textContent = window.studyPlan ?
        Math.min(30, Math.round(window.studyPlan.filter(day => {
            const date = new Date(day.date);
            return date <= today && day.sessions.every(s => s.completed);
        }).length)) : 0;

    // Completion rate
    if (window.studyPlan) {
        const totalSessions = window.studyPlan.reduce((sum, day) => sum + day.sessions.length, 0);
        const completedSessions = window.studyPlan.reduce((sum, day) =>
            sum + day.sessions.filter(s => s.completed).length, 0);
        const completionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
        completionRateEl.textContent = `${completionRate}%`;

        // Update weekly progress bar
        weeklyProgressEl.style.width = `${Math.min(100, completionRate + 15)}%`;
    } else {
        completionRateEl.textContent = '0%';
        weeklyProgressEl.style.width = '35%';
    }
}

// Update subject filter dropdown
function updateSubjectFilter() {
    subjectFilter.innerHTML = '<option value="all">All Subjects</option>';
    window.subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = subject.name;
        subjectFilter.appendChild(option);
    });
}

// Filter study plan
function filterStudyPlan() {
    const filterValue = subjectFilter.value;
    const showCompleted = showCompletedBtn.classList.contains('active');

    document.querySelectorAll('.day-card').forEach(card => {
        let showCard = true;

        // Filter by subject
        if (filterValue !== 'all') {
            const hasSubject = Array.from(card.querySelectorAll('.session-subject')).some(el => {
                const session = window.studyPlan[parseInt(card.dataset.dayIndex)].sessions[parseInt(el.closest('.subject-session').dataset.sessionIndex)];
                return session.subjectId === filterValue;
            });
            showCard = hasSubject;
        }

        // Filter completed sessions
        if (!showCompleted) {
            const allCompleted = Array.from(card.querySelectorAll('.session-checkbox')).every(cb => cb.checked);
            if (allCompleted) showCard = false;
        }

        card.style.display = showCard ? 'block' : 'none';
    });
}

// Toggle completed sessions visibility
function toggleCompletedSessions() {
    showCompletedBtn.classList.toggle('active');
    filterStudyPlan();
}

// Navigate period (simplified)
function navigatePeriod(e) {
    const direction = e.target.closest('#prev-period') ? -1 : 1;
    alert(`Navigating ${direction > 0 ? 'forward' : 'backward'} one week`);
}

// Refresh analytics
function refreshAnalytics() {
    if (window.studyPlan) {
        alert('Analytics refreshed successfully!');
    } else {
        alert('No study plan to analyze.');
    }
}

// Generate quote
function generateQuote() {
    const quotes = [
        {text: "The expert in anything was once a beginner.", author: "Helen Hayes"},
        {text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier"},
        {text: "The secret of getting ahead is getting started.", author: "Mark Twain"},
        {text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson"},
        {text: "The will to prepare has to be greater than the will to win.", author: "Bryant Gumbel"},
        {text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar"},
        {text: "The journey of a thousand miles begins with one step.", author: "Lao Tzu"},
        {text: "The only way to do great work is to love what you do.", author: "Steve Jobs"}
    ];

    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    document.getElementById('motivational-quote').textContent = `"${randomQuote.text}"`;
    document.querySelector('.quote-author').textContent = `— ${randomQuote.author}`;
}

// AI Study Suggestions Feature
function showAISuggestions() {
    if (window.subjects.length === 0) {
        alert('Please add at least one subject to get AI-powered suggestions.');
        return;
    }

    // Generate AI suggestions
    const suggestions = generateAISuggestions();

    // Create and show modal
    createAISuggestionsModal(suggestions);
}

function closeAIModal() {
    aiModal.classList.remove('active');
}

function generateAISuggestions() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const totalSubjects = window.subjects.length;
    const hardSubjects = window.subjects.filter(s => s.difficulty === 'hard');
    const mediumSubjects = window.subjects.filter(s => s.difficulty === 'medium');
    const easySubjects = window.subjects.filter(s => s.difficulty === 'easy');
    const urgentSubjects = window.subjects.filter(s => {
        const examDate = new Date(s.examDate);
        const daysUntilExam = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
        return daysUntilExam <= 7;
    });

    const totalStudyHours = window.studyPlan ?
        window.studyPlan.reduce((sum, day) => sum + day.sessions.reduce((s, sess) => s + sess.duration, 0), 0) : 0;

    // Calculate average daily hours
    const studyDays = window.studyPlan ? window.studyPlan.length : 1;
    const avgDailyHours = totalStudyHours / studyDays;

    // Generate suggestions
    return {
        summary: generateSummary(totalSubjects, hardSubjects.length, urgentSubjects.length, totalStudyHours),
        priority: generatePrioritySuggestions(urgentSubjects, hardSubjects),
        schedule: generateScheduleSuggestions(avgDailyHours, studyDays),
        techniques: generateTechniqueSuggestions(hardSubjects, mediumSubjects, easySubjects),
        resources: generateResourceSuggestions(window.subjects)
    };
}

function generateSummary(totalSubjects, hardCount, urgentCount, totalHours) {
    return `
        You have <span class="subject-highlight">${totalSubjects} subjects</span> with a total of <span class="time-highlight">${totalHours.toFixed(1)} hours</span> of study time allocated.
        ${urgentCount > 0 ? `❗ You have <span class="subject-highlight">${urgentCount} urgent subject(s)</span> with exams within 7 days!` : '✅ No immediate exam pressure - great planning!'}
        ${hardCount > 0 ? `⚠️ Focus extra attention on your <span class="subject-highlight">${hardCount} hard subject(s)</span>.` : ''}
    `;
}

function generatePrioritySuggestions(urgentSubjects, hardSubjects) {
    const suggestions = [];

    if (urgentSubjects.length > 0) {
        suggestions.push({
            title: "Urgent Exam Alert",
            content: `You have ${urgentSubjects.length} subject(s) with exams in the next week. Prioritize these immediately: ${urgentSubjects.map(s => `<strong>${s.name}</strong>`).join(', ')}.`,
            priority: "high"
        });
    }

    if (hardSubjects.length > 0) {
        suggestions.push({
            title: "Focus on Difficult Subjects",
            content: `Your hard subjects (${hardSubjects.map(s => `<strong>${s.name}</strong>`).join(', ')}) require 40-50% more study time than easy subjects. Consider doubling your daily allocation for these.`,
            priority: "high"
        });
    }

    if (urgentSubjects.length === 0) {
        suggestions.push({
            title: "Maintain Consistent Progress",
            content: `Since you have no immediate exam pressure, maintain a steady pace. Aim for 30-45 minute focused sessions with 5-minute breaks using the Pomodoro technique.`,
            priority: "medium"
        });
    }

    return suggestions;
}

function generateScheduleSuggestions(avgHours, totalDays) {
    const suggestions = [];

    if (avgHours > 6) {
        suggestions.push({
            title: "Avoid Burnout",
            content: `Your average daily study time is <span class="time-highlight">${avgHours.toFixed(1)} hours</span>. Consider breaking this into 2-3 hour blocks with proper breaks to maintain focus and retention.`,
            priority: "high"
        });
    }

    suggestions.push({
        title: "Optimal Study Times",
        content: `Schedule your hardest subjects during your peak energy hours (typically morning for most people). Save easier subjects for when you're tired.`,
        priority: "medium"
    });

    suggestions.push({
        title: "Review Sessions",
        content: `Add 15-20 minute review sessions at the end of each day to reinforce what you learned. This improves retention by up to 70%.`,
        priority: "medium"
    });

    return suggestions;
}

function generateTechniqueSuggestions(hardSubjects, mediumSubjects, easySubjects) {
    const suggestions = [];

    if (hardSubjects.length > 0) {
        suggestions.push({
            title: "Active Recall for Hard Subjects",
            content: `For difficult subjects like ${hardSubjects.map(s => `<strong>${s.name}</strong>`).join(', ')}, use active recall techniques: close your notes and try to explain concepts from memory. This is 3x more effective than passive re-reading.`,
            priority: "high"
        });
    }

    suggestions.push({
        title: "Spaced Repetition",
        content: `Review material at increasing intervals (1 day, 3 days, 1 week, 2 weeks). This leverages the spacing effect for long-term retention.`,
        priority: "medium"
    });

    suggestions.push({
        title: "Feynman Technique",
        content: `Explain concepts in simple language as if teaching someone else. If you can't explain it simply, you don't understand it well enough.`,
        priority: "medium"
    });

    return suggestions;
}

function generateResourceSuggestions(subjects) {
    const suggestions = [];

    suggestions.push({
        title: "Subject-Specific Resources",
        content: `For each subject, identify 2-3 high-quality resources (textbooks, YouTube channels, online courses) and stick to them. Too many resources can lead to confusion.`,
        priority: "low"
    });

    suggestions.push({
        title: "Practice Problems",
        content: `Allocate 30-40% of your study time to solving practice problems and past exam papers. This is the most effective way to prepare for exams.`,
        priority: "high"
    });

    return suggestions;
}

function createAISuggestionsModal(suggestions) {
    let html = `
        <div class="ai-summary">
            <h3><i class="fas fa-info-circle"></i> AI Analysis Summary</h3>
            <p>${suggestions.summary}</p>
        </div>
    `;

    // Priority Suggestions
    if (suggestions.priority.length > 0) {
        html += `
            <div class="suggestion-category">
                <h3><i class="fas fa-exclamation-triangle"></i> Priority Actions</h3>
                ${suggestions.priority.map(s => `
                    <div class="suggestion-item">
                        <h4>${s.title} <span class="priority-badge priority-${s.priority}">${s.priority.toUpperCase()}</span></h4>
                        <p>${s.content}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Schedule Suggestions
    if (suggestions.schedule.length > 0) {
        html += `
            <div class="suggestion-category">
                <h3><i class="fas fa-calendar-alt"></i> Schedule Optimization</h3>
                ${suggestions.schedule.map(s => `
                    <div class="suggestion-item">
                        <h4>${s.title} <span class="priority-badge priority-${s.priority}">${s.priority.toUpperCase()}</span></h4>
                        <p>${s.content}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Technique Suggestions
    if (suggestions.techniques.length > 0) {
        html += `
            <div class="suggestion-category">
                <h3><i class="fas fa-brain"></i> Study Techniques</h3>
                ${suggestions.techniques.map(s => `
                    <div class="suggestion-item">
                        <h4>${s.title} <span class="priority-badge priority-${s.priority}">${s.priority.toUpperCase()}</span></h4>
                        <p>${s.content}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Resource Suggestions
    if (suggestions.resources.length > 0) {
        html += `
            <div class="suggestion-category">
                <h3><i class="fas fa-book"></i> Resource Management</h3>
                ${suggestions.resources.map(s => `
                    <div class="suggestion-item">
                        <h4>${s.title} <span class="priority-badge priority-${s.priority}">${s.priority.toUpperCase()}</span></h4>
                        <p>${s.content}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    html += `
        <div class="ai-actions">
            <button class="btn btn-primary" id="apply-suggestions-btn">
                <i class="fas fa-check"></i> Apply Suggestions
            </button>
            <button class="btn btn-secondary" id="close-suggestions-btn">
                <i class="fas fa-times"></i> Close
            </button>
        </div>
    `;

    aiModalContent.innerHTML = html;

    // Show modal
    aiModal.classList.add('active');

    // Set up button listeners
    document.getElementById('apply-suggestions-btn').addEventListener('click', () => {
        alert('Suggestions applied! Consider regenerating your study plan to incorporate these recommendations.');
        closeAIModal();
    });

    document.getElementById('close-suggestions-btn').addEventListener('click', closeAIModal);
}
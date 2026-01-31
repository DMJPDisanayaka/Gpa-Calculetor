// GPA Calculator Application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initApp();
});

// Application State
let state = {
    courses: [],
    history: [],
    currentGPA: 0.0,
    totalCredits: 0,
    totalPoints: 0,
    currentTheme: 'light'
};

// Grade point mapping
const GRADE_POINTS = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'F': 0.0
};

// Grade scale information
const GRADE_SCALE = [
    { grade: 'A+', points: 4.0, percentage: '97-100%', description: 'Excellent' },
    { grade: 'A', points: 4.0, percentage: '93-96%', description: 'Excellent' },
    { grade: 'A-', points: 3.7, percentage: '90-92%', description: 'Excellent' },
    { grade: 'B+', points: 3.3, percentage: '87-89%', description: 'Good' },
    { grade: 'B', points: 3.0, percentage: '83-86%', description: 'Good' },
    { grade: 'B-', points: 2.7, percentage: '80-82%', description: 'Good' },
    { grade: 'C+', points: 2.3, percentage: '77-79%', description: 'Satisfactory' },
    { grade: 'C', points: 2.0, percentage: '73-76%', description: 'Satisfactory' },
    { grade: 'C-', points: 1.7, percentage: '70-72%', description: 'Satisfactory' },
    { grade: 'D+', points: 1.3, percentage: '67-69%', description: 'Passing' },
    { grade: 'D', points: 1.0, percentage: '65-66%', description: 'Passing' },
    { grade: 'F', points: 0.0, percentage: '0-64%', description: 'Failing' }
];

// Initialize the application
function initApp() {
    // Load saved data from localStorage
    loadSavedData();
    
    // Initialize views
    initViews();
    
    // Initialize event listeners
    initEventListeners();
    
    // Initialize grade scale table
    initGradeScaleTable();
    
    // Add first course row if no courses exist
    if (state.courses.length === 0) {
        addCourseRow();
    } else {
        // Load saved courses into the table
        loadCoursesToTable();
    }
    
    // Update UI with loaded data
    updateUI();
}

// Load data from localStorage
function loadSavedData() {
    // Load theme
    const savedTheme = localStorage.getItem('gpaCalculatorTheme');
    if (savedTheme) {
        state.currentTheme = savedTheme;
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            const themeIcon = document.getElementById('theme-icon');
            if (themeIcon) {
                themeIcon.classList.replace('fa-moon', 'fa-sun');
            }
        }
    }
    
    // Load history
    const savedHistory = localStorage.getItem('gpaHistory');
    if (savedHistory) {
        try {
            state.history = JSON.parse(savedHistory);
        } catch (e) {
            console.error('Error parsing history:', e);
            state.history = [];
        }
    }
    
    // Load courses if any
    const savedCourses = localStorage.getItem('gpaCourses');
    if (savedCourses) {
        try {
            state.courses = JSON.parse(savedCourses);
        } catch (e) {
            console.error('Error parsing courses:', e);
            state.courses = [];
        }
    }
}

// Initialize views and navigation
function initViews() {
    const navLinks = document.querySelectorAll('.nav-link');
    const views = document.querySelectorAll('.view');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get the view to show
            const viewId = this.getAttribute('data-view');
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Show the selected view
            views.forEach(view => {
                view.classList.remove('active');
                if (view.id === `${viewId}-view`) {
                    view.classList.add('active');
                }
            });
            
            // Update history view if needed
            if (viewId === 'history') {
                updateHistoryView();
            }
        });
    });
}

// Initialize grade scale table
function initGradeScaleTable() {
    const tbody = document.getElementById('grade-scale-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    GRADE_SCALE.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${item.grade}</strong></td>
            <td><span class="grade-point">${item.points.toFixed(1)}</span></td>
            <td>${item.percentage}</td>
            <td>${item.description}</td>
        `;
        tbody.appendChild(row);
    });
}

// Initialize all event listeners
function initEventListeners() {
    // Add course button
    const addCourseBtn = document.getElementById('add-course');
    if (addCourseBtn) {
        addCourseBtn.addEventListener('click', addCourseRow);
    }
    
    // Calculate GPA button
    const calculateBtn = document.getElementById('calculate-gpa');
    if (calculateBtn) {
        calculateBtn.addEventListener('click', calculateGPA);
    }
    
    // Reset courses button
    const resetBtn = document.getElementById('reset-courses');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetCourses);
    }
    
    // Save calculation button
    const saveBtn = document.getElementById('save-calculation');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveCalculation);
    }
    
    // Clear history button
    const clearHistoryBtn = document.getElementById('clear-history');
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', clearHistory);
    }
    
    // Export history button
    const exportHistoryBtn = document.getElementById('export-history');
    if (exportHistoryBtn) {
        exportHistoryBtn.addEventListener('click', exportHistory);
    }
    
    // Add sample data button
    const addSampleBtn = document.getElementById('add-sample');
    if (addSampleBtn) {
        addSampleBtn.addEventListener('click', addSampleData);
    }
    
    // Export JSON button
    const exportJsonBtn = document.getElementById('export-json');
    if (exportJsonBtn) {
        exportJsonBtn.addEventListener('click', exportToJSON);
    }
    
    // Print results button
    const printBtn = document.getElementById('print-results');
    if (printBtn) {
        printBtn.addEventListener('click', printResults);
    }
    
    // Theme toggle
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Real-time GPA calculation on input changes
    document.addEventListener('input', function(e) {
        if (e.target.matches('.course-credits, .course-grade')) {
            // Update the specific course in state
            const row = e.target.closest('tr');
            if (row) {
                updateCourseFromRow(row);
                // Calculate and update GPA in real-time
                calculateGPA(true);
            }
        }
    });
    
    // Real-time calculation on course name input (just to update state)
    document.addEventListener('input', function(e) {
        if (e.target.matches('.course-name')) {
            const row = e.target.closest('tr');
            if (row) {
                updateCourseFromRow(row);
            }
        }
    });
}

// Add a new course row to the table
function addCourseRow() {
    const tableBody = document.getElementById('course-table-body');
    if (!tableBody) return;
    
    const courseId = Date.now() + Math.random();
    const newCourse = {
        id: courseId,
        name: '',
        credits: 3,
        grade: 'B'
    };
    
    state.courses.push(newCourse);
    
    const row = document.createElement('tr');
    row.dataset.id = courseId;
    row.innerHTML = `
        <td>${state.courses.length}</td>
        <td>
            <input type="text" class="course-name" 
                   placeholder="e.g., Introduction to Programming" 
                   value="${newCourse.name}">
        </td>
        <td>
            <input type="number" class="course-credits" min="0.5" max="10" step="0.5" 
                   value="${newCourse.credits}">
        </td>
        <td>
            <select class="course-grade">
                ${Object.keys(GRADE_POINTS).map(grade => 
                    `<option value="${grade}" ${grade === newCourse.grade ? 'selected' : ''}>
                        ${grade} (${GRADE_POINTS[grade].toFixed(1)})
                    </option>`
                ).join('')}
            </select>
        </td>
        <td>
            <button class="remove-course" onclick="removeCourseRow(${courseId})">
                <i class="fas fa-trash"></i> Remove
            </button>
        </td>
    `;
    
    tableBody.appendChild(row);
    updateRowNumbers();
    saveCoursesToStorage();
}

// Load saved courses into the table
function loadCoursesToTable() {
    const tableBody = document.getElementById('course-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    state.courses.forEach((course, index) => {
        const row = document.createElement('tr');
        row.dataset.id = course.id;
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>
                <input type="text" class="course-name" 
                       placeholder="e.g., Introduction to Programming" 
                       value="${course.name || ''}">
            </td>
            <td>
                <input type="number" class="course-credits" min="0.5" max="10" step="0.5" 
                       value="${course.credits || 3}">
            </td>
            <td>
                <select class="course-grade">
                    ${Object.keys(GRADE_POINTS).map(grade => 
                        `<option value="${grade}" ${grade === (course.grade || 'B') ? 'selected' : ''}>
                            ${grade} (${GRADE_POINTS[grade].toFixed(1)})
                        </option>`
                    ).join('')}
                </select>
            </td>
            <td>
                <button class="remove-course" onclick="removeCourseRow(${course.id})">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    if (state.courses.length === 0) {
        addCourseRow();
    }
}

// Remove a course row
function removeCourseRow(courseId) {
    // Remove from state
    state.courses = state.courses.filter(course => course.id !== courseId);
    
    // Remove from DOM
    const row = document.querySelector(`tr[data-id="${courseId}"]`);
    if (row) {
        row.remove();
    }
    
    // Update row numbers
    updateRowNumbers();
    
    // Update GPA calculation
    calculateGPA(true);
    
    // Save to storage
    saveCoursesToStorage();
    
    // Show notification
    showToast('Course removed successfully');
}

// Update course from table row
function updateCourseFromRow(row) {
    const courseId = parseInt(row.dataset.id);
    const courseIndex = state.courses.findIndex(c => c.id === courseId);
    
    if (courseIndex !== -1) {
        const nameInput = row.querySelector('.course-name');
        const creditsInput = row.querySelector('.course-credits');
        const gradeSelect = row.querySelector('.course-grade');
        
        state.courses[courseIndex] = {
            ...state.courses[courseIndex],
            name: nameInput ? nameInput.value : '',
            credits: creditsInput ? parseFloat(creditsInput.value) || 0 : 0,
            grade: gradeSelect ? gradeSelect.value : 'B'
        };
        
        saveCoursesToStorage();
    }
}

// Update row numbers in the table
function updateRowNumbers() {
    const rows = document.querySelectorAll('#course-table-body tr');
    rows.forEach((row, index) => {
        const numberCell = row.querySelector('td:first-child');
        if (numberCell) {
            numberCell.textContent = index + 1;
        }
    });
}

// Calculate GPA
function calculateGPA(silent = false) {
    // Update all courses from table rows first
    document.querySelectorAll('#course-table-body tr').forEach(row => {
        updateCourseFromRow(row);
    });
    
    let totalCredits = 0;
    let totalPoints = 0;
    let validCourses = 0;
    
    state.courses.forEach(course => {
        const credits = parseFloat(course.credits) || 0;
        const grade = course.grade || 'F';
        const points = GRADE_POINTS[grade] || 0;
        
        if (credits > 0 && course.name.trim() !== '') {
            totalCredits += credits;
            totalPoints += credits * points;
            validCourses++;
        }
    });
    
    state.totalCredits = totalCredits;
    state.totalPoints = totalPoints;
    state.currentGPA = totalCredits > 0 ? totalPoints / totalCredits : 0;
    
    updateUI();
    
    if (!silent && validCourses > 0) {
        showToast(`GPA calculated: ${state.currentGPA.toFixed(2)}`);
    }
    
    return state.currentGPA;
}

// Update the UI with current data
function updateUI() {
    // Update GPA display
    const gpaValue = document.getElementById('gpa-value');
    if (gpaValue) {
        gpaValue.textContent = state.currentGPA.toFixed(2);
        
        // Add color based on GPA
        gpaValue.style.color = getGPAColor(state.currentGPA);
    }
    
    // Update GPA classification
    const gpaClassification = document.getElementById('gpa-classification');
    if (gpaClassification) {
        gpaClassification.textContent = getGPAClassification(state.currentGPA);
        gpaClassification.style.color = getGPAColor(state.currentGPA);
    }
    
    // Update totals
    const totalCreditsEl = document.getElementById('total-credits');
    if (totalCreditsEl) {
        totalCreditsEl.textContent = state.totalCredits.toFixed(1);
    }
    
    const totalPointsEl = document.getElementById('total-points');
    if (totalPointsEl) {
        totalPointsEl.textContent = state.totalPoints.toFixed(2);
    }
    
    const totalCoursesEl = document.getElementById('total-courses');
    if (totalCoursesEl) {
        const validCourses = state.courses.filter(c => c.name.trim() !== '' && c.credits > 0).length;
        totalCoursesEl.textContent = validCourses;
    }
}

// Get GPA color based on value
function getGPAColor(gpa) {
    if (gpa >= 3.7) return '#2ecc71'; // Green
    if (gpa >= 3.0) return '#3498db'; // Blue
    if (gpa >= 2.0) return '#f39c12'; // Orange
    return '#e74c3c'; // Red
}

// Get GPA classification text
function getGPAClassification(gpa) {
    if (gpa >= 3.7) return 'Excellent';
    if (gpa >= 3.0) return 'Good';
    if (gpa >= 2.0) return 'Satisfactory';
    if (gpa > 0) return 'Needs Improvement';
    return 'Enter course data';
}

// Reset all courses
function resetCourses() {
    if (confirm('Are you sure you want to reset all courses? This cannot be undone.')) {
        state.courses = [];
        saveCoursesToStorage();
        
        const tableBody = document.getElementById('course-table-body');
        if (tableBody) {
            tableBody.innerHTML = '';
        }
        
        addCourseRow();
        calculateGPA(true);
        
        showToast('All courses have been reset');
    }
}

// Save current calculation to history
function saveCalculation() {
    const semesterNameInput = document.getElementById('semester-name');
    const semesterName = semesterNameInput ? semesterNameInput.value.trim() : '';
    
    // Calculate GPA first
    const gpa = calculateGPA(true);
    
    // Validate courses
    const validCourses = state.courses.filter(c => c.name.trim() !== '' && c.credits > 0);
    if (validCourses.length === 0) {
        showToast('Please add at least one valid course before saving', 'error');
        return;
    }
    
    if (gpa === 0) {
        showToast('Please calculate GPA before saving', 'error');
        return;
    }
    
    const calculation = {
        id: Date.now(),
        name: semesterName || `Calculation ${new Date().toLocaleDateString()}`,
        date: new Date().toISOString(),
        gpa: gpa,
        totalCredits: state.totalCredits,
        totalPoints: state.totalPoints,
        courses: [...state.courses]
    };
    
    // Add to history (most recent first)
    state.history.unshift(calculation);
    
    // Keep only last 50 calculations
    if (state.history.length > 50) {
        state.history = state.history.slice(0, 50);
    }
    
    // Save to localStorage
    saveHistoryToStorage();
    
    // Clear semester name input
    if (semesterNameInput) {
        semesterNameInput.value = '';
    }
    
    // Update history view if visible
    updateHistoryView();
    
    showToast('Calculation saved to history');
}

// Update history view
function updateHistoryView() {
    const historyList = document.getElementById('history-list');
    if (!historyList) return;
    
    if (state.history.length === 0) {
        historyList.innerHTML = `
            <div class="empty-history">
                <i class="fas fa-history fa-3x"></i>
                <h3>No Calculation History</h3>
                <p>Your saved calculations will appear here.</p>
                <p>Try calculating a GPA and saving it!</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = '';
    
    state.history.forEach(calc => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const date = new Date(calc.date);
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Count valid courses
        const validCourses = calc.courses.filter(c => c.name.trim() !== '' && c.credits > 0).length;
        
        // Create course badges
        const courseBadges = calc.courses.slice(0, 3).map(course => 
            `<div class="course-badge">${course.name || 'Unnamed'} - ${course.credits} credits</div>`
        ).join('');
        
        const moreCourses = calc.courses.length > 3 ? 
            `<div class="course-badge">+${calc.courses.length - 3} more courses</div>` : '';
        
        historyItem.innerHTML = `
            <div class="history-header">
                <div class="history-name">${calc.name}</div>
                <div class="history-date">${formattedDate}</div>
            </div>
            <div class="history-gpa" style="color: ${getGPAColor(calc.gpa)}">
                ${calc.gpa.toFixed(2)}
            </div>
            <div class="history-details">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>Credits: <strong>${calc.totalCredits.toFixed(1)}</strong></span>
                    <span>Points: <strong>${calc.totalPoints.toFixed(2)}</strong></span>
                    <span>Courses: <strong>${validCourses}</strong></span>
                </div>
                <div class="history-courses">
                    ${courseBadges}
                    ${moreCourses}
                </div>
            </div>
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button class="btn btn-secondary" onclick="loadCalculation(${calc.id})" style="font-size: 0.9rem; padding: 5px 10px;">
                    <i class="fas fa-undo"></i> Load
                </button>
                <button class="btn btn-danger" onclick="deleteCalculation(${calc.id})" style="font-size: 0.9rem; padding: 5px 10px;">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        
        historyList.appendChild(historyItem);
    });
}

// Load a calculation from history
function loadCalculation(calcId) {
    const calculation = state.history.find(c => c.id === calcId);
    if (!calculation) return;
    
    // Load courses
    state.courses = [...calculation.courses];
    saveCoursesToStorage();
    
    // Load to table
    loadCoursesToTable();
    
    // Calculate GPA
    calculateGPA(true);
    
    // Switch to calculator view
    switchToView('calculator');
    
    showToast('Calculation loaded successfully');
}

// Delete a calculation from history
function deleteCalculation(calcId) {
    if (confirm('Are you sure you want to delete this calculation?')) {
        state.history = state.history.filter(c => c.id !== calcId);
        saveHistoryToStorage();
        updateHistoryView();
        showToast('Calculation deleted');
    }
}

// Clear all history
function clearHistory() {
    if (state.history.length === 0) {
        showToast('History is already empty', 'info');
        return;
    }
    
    if (confirm('Are you sure you want to clear all history? This cannot be undone.')) {
        state.history = [];
        saveHistoryToStorage();
        updateHistoryView();
        showToast('All history cleared');
    }
}

// Export history as JSON file
function exportHistory() {
    if (state.history.length === 0) {
        showToast('No history to export', 'info');
        return;
    }
    
    const dataStr = JSON.stringify(state.history, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `gpa-history-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('History exported successfully');
}

// Export current data as JSON
function exportToJSON() {
    const data = {
        courses: state.courses,
        currentGPA: state.currentGPA,
        totalCredits: state.totalCredits,
        totalPoints: state.totalPoints,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `gpa-data-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('Data exported successfully');
}

// Add sample data for demonstration
function addSampleData() {
    if (!confirm('This will replace your current courses with sample data. Continue?')) {
        return;
    }
    
    const sampleCourses = [
        { id: Date.now() + 1, name: 'Introduction to Programming', credits: 3, grade: 'A' },
        { id: Date.now() + 2, name: 'Calculus I', credits: 4, grade: 'B+' },
        { id: Date.now() + 3, name: 'English Composition', credits: 3, grade: 'A-' },
        { id: Date.now() + 4, name: 'General Physics', credits: 4, grade: 'B' },
        { id: Date.now() + 5, name: 'Introduction to Psychology', credits: 3, grade: 'A' }
    ];
    
    state.courses = sampleCourses;
    saveCoursesToStorage();
    loadCoursesToTable();
    calculateGPA();
    
    // Set semester name
    const semesterNameInput = document.getElementById('semester-name');
    if (semesterNameInput) {
        semesterNameInput.value = 'Sample Semester - Fall 2023';
    }
    
    showToast('Sample data loaded');
}

// Print results
function printResults() {
    window.print();
}

// Toggle dark/light theme
function toggleTheme() {
    const themeIcon = document.getElementById('theme-icon');
    const isDark = document.body.classList.contains('dark-theme');
    
    if (isDark) {
        // Switch to light theme
        document.body.classList.remove('dark-theme');
        themeIcon.classList.replace('fa-sun', 'fa-moon');
        state.currentTheme = 'light';
    } else {
        // Switch to dark theme
        document.body.classList.add('dark-theme');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
        state.currentTheme = 'dark';
    }
    
    // Save theme preference
    localStorage.setItem('gpaCalculatorTheme', state.currentTheme);
    
    showToast(`Switched to ${state.currentTheme} theme`);
}

// Switch to a specific view
function switchToView(viewName) {
    const navLinks = document.querySelectorAll('.nav-link');
    const views = document.querySelectorAll('.view');
    
    // Update active nav link
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-view') === viewName) {
            link.classList.add('active');
        }
    });
    
    // Show the selected view
    views.forEach(view => {
        view.classList.remove('active');
        if (view.id === `${viewName}-view`) {
            view.classList.add('active');
        }
    });
    
    // Update view-specific data if needed
    if (viewName === 'history') {
        updateHistoryView();
    }
}

// Save courses to localStorage
function saveCoursesToStorage() {
    try {
        localStorage.setItem('gpaCourses', JSON.stringify(state.courses));
    } catch (e) {
        console.error('Error saving courses to storage:', e);
    }
}

// Save history to localStorage
function saveHistoryToStorage() {
    try {
        localStorage.setItem('gpaHistory', JSON.stringify(state.history));
    } catch (e) {
        console.error('Error saving history to storage:', e);
    }
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = toast.querySelector('.toast-message');
    const toastIcon = toast.querySelector('i');
    
    if (!toast || !toastMessage || !toastIcon) return;
    
    // Set message
    toastMessage.textContent = message;
    
    // Set icon and color based on type
    let iconClass, backgroundColor;
    switch (type) {
        case 'error':
            iconClass = 'fas fa-exclamation-circle';
            backgroundColor = '#e74c3c';
            break;
        case 'warning':
            iconClass = 'fas fa-exclamation-triangle';
            backgroundColor = '#f39c12';
            break;
        case 'info':
            iconClass = 'fas fa-info-circle';
            backgroundColor = '#3498db';
            break;
        default: // success
            iconClass = 'fas fa-check-circle';
            backgroundColor = '#2ecc71';
    }
    
    toastIcon.className = iconClass;
    toast.style.backgroundColor = backgroundColor;
    
    // Show toast
    toast.classList.add('show');
    
    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Make functions available globally for onclick attributes
window.removeCourseRow = removeCourseRow;
window.loadCalculation = loadCalculation;
window.deleteCalculation = deleteCalculation;
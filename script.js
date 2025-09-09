// Personal Dashboard Pro - Advanced JavaScript Implementation

class PersonalDashboard {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.notes = localStorage.getItem('notes') || '';
        this.theme = localStorage.getItem('theme') || 'light';
        this.pomodoroSessions = parseInt(localStorage.getItem('pomodoroSessions')) || 0;
        
        this.timers = {
            pomodoro: null,
            stopwatch: null,
            pomodoroTime: 25 * 60,
            stopwatchTime: 0,
            pomodoroRunning: false,
            stopwatchRunning: false
        };
        
        this.init();
    }

    init() {
        this.showLoadingScreen();
        setTimeout(() => {
            this.hideLoadingScreen();
            this.setupEventListeners();
            this.loadSavedData();
            this.updateDateTime();
            this.updateStats();
            setInterval(() => this.updateDateTime(), 1000);
        }, 2000);
    }

    showLoadingScreen() {
        document.getElementById('loadingScreen').classList.remove('hidden');
    }

    hideLoadingScreen() {
        document.getElementById('loadingScreen').classList.add('hidden');
    }

    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        
        // Fullscreen toggle
        document.getElementById('fullscreenBtn').addEventListener('click', () => this.toggleFullscreen());
        
        // Weather
        document.getElementById('getWeatherBtn').addEventListener('click', () => this.getWeather());
        document.getElementById('cityInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.getWeather();
        });
        
        // Todo functionality
        document.getElementById('addTodoBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        
        // Todo filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterTodos(e.target.dataset.filter));
        });
        
        // Notes functionality
        const notesArea = document.getElementById('notesArea');
        notesArea.addEventListener('input', () => this.updateNotesInfo());
        notesArea.addEventListener('input', () => this.autoSaveNotes());
        
        // Notes toolbar
        document.getElementById('boldBtn').addEventListener('click', () => this.formatText('bold'));
        document.getElementById('italicBtn').addEventListener('click', () => this.formatText('italic'));
        document.getElementById('underlineBtn').addEventListener('click', () => this.formatText('underline'));
        document.getElementById('clearNotesBtn').addEventListener('click', () => this.clearNotes());
        
        // Timer tabs
        document.querySelectorAll('.timer-tab').forEach(tab => {
            tab.addEventListener('click', (e) => this.switchTimerTab(e.target.dataset.tab));
        });
        
        // Pomodoro controls
        document.getElementById('pomodoroStart').addEventListener('click', () => this.togglePomodoro());
        document.getElementById('pomodoroReset').addEventListener('click', () => this.resetPomodoro());
        
        // Stopwatch controls
        document.getElementById('stopwatchStart').addEventListener('click', () => this.toggleStopwatch());
        document.getElementById('stopwatchStop').addEventListener('click', () => this.stopStopwatch());
        document.getElementById('stopwatchReset').addEventListener('click', () => this.resetStopwatch());
        
        // Widget controls
        document.querySelectorAll('.widget-refresh').forEach(btn => {
            btn.addEventListener('click', (e) => this.refreshWidget(e.target.dataset.refresh));
        });
        
        document.querySelectorAll('.widget-clear').forEach(btn => {
            btn.addEventListener('click', (e) => this.clearWidget(e.target.dataset.clear));
        });
        
        document.querySelectorAll('.widget-save').forEach(btn => {
            btn.addEventListener('click', (e) => this.saveWidget(e.target.dataset.save));
        });
    }

    updateDateTime() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        document.getElementById('currentDateTime').textContent = now.toLocaleDateString('en-US', options);
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', this.theme);
        localStorage.setItem('theme', this.theme);
        
        const icon = document.querySelector('#themeToggle i');
        icon.className = this.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            document.querySelector('#fullscreenBtn i').className = 'fas fa-compress';
        } else {
            document.exitFullscreen();
            document.querySelector('#fullscreenBtn i').className = 'fas fa-expand';
        }
    }

    // Weather functionality
    async getWeather() {
        const city = document.getElementById('cityInput').value.trim();
        if (!city) return;

        const display = document.getElementById('weatherDisplay');
        display.innerHTML = '<div class="weather-placeholder"><i class="fas fa-spinner fa-spin"></i><p>Loading weather data...</p></div>';

        // Simulate API call (replace with real weather API)
        setTimeout(() => {
            const temp = Math.floor(Math.random() * 30 + 10);
            const conditions = ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy', 'Stormy'];
            const condition = conditions[Math.floor(Math.random() * conditions.length)];
            const humidity = Math.floor(Math.random() * 50 + 30);
            const windSpeed = Math.floor(Math.random() * 20 + 5);

            display.innerHTML = `
                <div class="weather-info">
                    <div class="weather-temp">${temp}°C</div>
                    <div class="weather-condition">${condition}</div>
                    <div class="weather-location">${city}</div>
                    <div class="weather-details">
                        <div class="weather-detail">
                            <div class="weather-detail-label">Humidity</div>
                            <div class="weather-detail-value">${humidity}%</div>
                        </div>
                        <div class="weather-detail">
                            <div class="weather-detail-label">Wind</div>
                            <div class="weather-detail-value">${windSpeed} km/h</div>
                        </div>
                    </div>
                </div>
            `;
        }, 1500);
    }

    // Todo functionality
    addTodo() {
        const input = document.getElementById('todoInput');
        const priority = document.getElementById('prioritySelect').value;
        const text = input.value.trim();
        
        if (!text) return;

        const todo = {
            id: Date.now(),
            text: text,
            priority: priority,
            completed: false,
            created: new Date()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderTodos();
        this.updateStats();
        
        input.value = '';
        
        // Add animation
        this.showNotification('Task added successfully!', 'success');
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveTodos();
        this.renderTodos();
        this.updateStats();
        this.showNotification('Task deleted!', 'info');
    }

    toggleTodo(id) {
        this.todos = this.todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        this.saveTodos();
        this.renderTodos();
        this.updateStats();
    }

    filterTodos(filter) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.currentFilter = filter;
        this.renderTodos();
    }

    renderTodos() {
        const todoList = document.getElementById('todoList');
        let filteredTodos = this.todos;

        switch (this.currentFilter) {
            case 'active':
                filteredTodos = this.todos.filter(todo => !todo.completed);
                break;
            case 'completed':
                filteredTodos = this.todos.filter(todo => todo.completed);
                break;
            case 'high':
                filteredTodos = this.todos.filter(todo => todo.priority === 'high');
                break;
        }

        todoList.innerHTML = filteredTodos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''} ${todo.priority}">
                <input type="checkbox" class="todo-checkbox" 
                       ${todo.completed ? 'checked' : ''} 
                       onchange="dashboard.toggleTodo(${todo.id})">
                <span class="todo-text">${todo.text}</span>
                <span class="todo-priority ${todo.priority}">${todo.priority.toUpperCase()}</span>
                <button class="todo-delete" onclick="dashboard.deleteTodo(${todo.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </li>
        `).join('');

        this.updateTodoStats();
    }

    updateTodoStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        
        document.getElementById('todoCount').textContent = `${total} task${total !== 1 ? 's' : ''}`;
        document.getElementById('completedCount').textContent = `${completed} completed`;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    // Calculator functionality
    calculate() {
        const display = document.getElementById('calcDisplay');
        const history = document.getElementById('calcHistory');
        
        try {
            const expression = display.value;
            const result = eval(expression);
            
            history.textContent = `${expression} =`;
            display.value = result;
        } catch (error) {
            display.value = 'Error';
            setTimeout(() => {
                display.value = '';
                history.textContent = '';
            }, 2000);
        }
    }

    // Notes functionality
    updateNotesInfo() {
        const notesArea = document.getElementById('notesArea');
        const text = notesArea.value;
        const charCount = text.length;
        const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

        document.getElementById('charCount').textContent = `${charCount} characters`;
        document.getElementById('wordCount').textContent = `${wordCount} words`;
    }

    autoSaveNotes() {
        clearTimeout(this.saveTimeout);
        this.saveTimeout = setTimeout(() => {
            const notes = document.getElementById('notesArea').value;
            localStorage.setItem('notes', notes);
            this.showNotification('Notes auto-saved!', 'success');
        }, 2000);
    }

    formatText(command) {
        const notesArea = document.getElementById('notesArea');
        notesArea.focus();
        document.execCommand(command, false, null);
    }

    clearNotes() {
        if (confirm('Are you sure you want to clear all notes?')) {
            document.getElementById('notesArea').value = '';
            this.updateNotesInfo();
            localStorage.removeItem('notes');
            this.showNotification('Notes cleared!', 'info');
        }
    }

    // Timer functionality
    switchTimerTab(tab) {
        document.querySelectorAll('.timer-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === tab);
        });
        document.querySelectorAll('.timer-content').forEach(content => {
            content.classList.toggle('active', content.id === tab + 'Tab');
        });
    }

    togglePomodoro() {
        if (this.timers.pomodoroRunning) {
            this.pausePomodoro();
        } else {
            this.startPomodoro();
        }
    }

    startPomodoro() {
        this.timers.pomodoroRunning = true;
        document.getElementById('pomodoroStart').innerHTML = '<i class="fas fa-pause"></i> Pause';
        
        this.timers.pomodoro = setInterval(() => {
            this.timers.pomodoroTime--;
            this.updatePomodoroDisplay();
            
            if (this.timers.pomodoroTime <= 0) {
                this.completePomodoroSession();
            }
        }, 1000);
    }

    pausePomodoro() {
        this.timers.pomodoroRunning = false;
        clearInterval(this.timers.pomodoro);
        document.getElementById('pomodoroStart').innerHTML = '<i class="fas fa-play"></i> Start';
    }

    resetPomodoro() {
        this.pausePomodoro();
        this.timers.pomodoroTime = 25 * 60;
        this.updatePomodoroDisplay();
    }

    completePomodoroSession() {
        this.pausePomodoro();
        this.pomodoroSessions++;
        localStorage.setItem('pomodoroSessions', this.pomodoroSessions.toString());
        document.getElementById('pomodoroSessions').textContent = this.pomodoroSessions;
        this.updateStats();
        this.showNotification('Pomodoro session completed! Take a break.', 'success');
        this.resetPomodoro();
    }

    updatePomodoroDisplay() {
        const minutes = Math.floor(this.timers.pomodoroTime / 60);
        const seconds = this.timers.pomodoroTime % 60;
        document.getElementById('pomodoroDisplay').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    // Stopwatch functionality
    toggleStopwatch() {
        if (this.timers.stopwatchRunning) {
            this.pauseStopwatch();
        } else {
            this.startStopwatch();
        }
    }

    startStopwatch() {
        this.timers.stopwatchRunning = true;
        document.getElementById('stopwatchStart').innerHTML = '<i class="fas fa-pause"></i> Pause';
        
        this.timers.stopwatch = setInterval(() => {
            this.timers.stopwatchTime++;
            this.updateStopwatchDisplay();
        }, 1000);
    }

    pauseStopwatch() {
        this.timers.stopwatchRunning = false;
        clearInterval(this.timers.stopwatch);
        document.getElementById('stopwatchStart').innerHTML = '<i class="fas fa-play"></i> Start';
    }

    stopStopwatch() {
        this.pauseStopwatch();
    }

    resetStopwatch() {
        this.pauseStopwatch();
        this.timers.stopwatchTime = 0;
        this.updateStopwatchDisplay();
    }

    updateStopwatchDisplay() {
        const hours = Math.floor(this.timers.stopwatchTime / 3600);
        const minutes = Math.floor((this.timers.stopwatchTime % 3600) / 60);
        const seconds = this.timers.stopwatchTime % 60;
        
        document.getElementById('stopwatchDisplay').textContent = 
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    // Widget controls
    refreshWidget(widget) {
        switch (widget) {
            case 'weather':
                this.getWeather();
                break;
            // Add more widget refresh logic
        }
    }

    clearWidget(widget) {
        switch (widget) {
            case 'todo':
                if (confirm('Clear all todos?')) {
                    this.todos = [];
                    this.saveTodos();
                    this.renderTodos();
                    this.updateStats();
                }
                break;
        }
    }

    saveWidget(widget) {
        switch (widget) {
            case 'notes':
                const notes = document.getElementById('notesArea').value;
                localStorage.setItem('notes', notes);
                this.showNotification('Notes saved!', 'success');
                break;
        }
    }

    // Stats functionality
    updateStats() {
        document.getElementById('totalTasks').textContent = this.todos.length;
        document.getElementById('completedTasks').textContent = 
            this.todos.filter(todo => todo.completed).length;
        document.getElementById('focusTime').textContent = this.pomodoroSessions;
        document.getElementById('notesCount').textContent = 
            localStorage.getItem('notes') ? 1 : 0;
    }

    // Load saved data
    loadSavedData() {
        // Apply saved theme
        document.body.setAttribute('data-theme', this.theme);
        const themeIcon = document.querySelector('#themeToggle i');
        themeIcon.className = this.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        
        // Load todos
        this.renderTodos();
        
        // Load notes
        document.getElementById('notesArea').value = this.notes;
        this.updateNotesInfo();
        
        // Load pomodoro sessions
        document.getElementById('pomodoroSessions').textContent = this.pomodoroSessions;
        
        // Set initial filter
        this.currentFilter = 'all';
    }

    // Notification system
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }
}

// Calculator global functions (for onclick handlers)
let currentInput = '';
let operator = null;
let previousInput = '';

window.appendNumber = function(number) {
    const display = document.getElementById('calcDisplay');
    display.value += number;
};

window.appendOperator = function(op) {
    const display = document.getElementById('calcDisplay');
    display.value += op;
};

window.clearCalculator = function() {
    document.getElementById('calcDisplay').value = '';
    document.getElementById('calcHistory').textContent = '';
};

window.clearEntry = function() {
    document.getElementById('calcDisplay').value = '';
};

window.backspace = function() {
    const display = document.getElementById('calcDisplay');
    display.value = display.value.slice(0, -1);
};

window.percentage = function() {
    const display = document.getElementById('calcDisplay');
    if (display.value) {
        display.value = (parseFloat(display.value) / 100).toString();
    }
};

window.calculate = function() {
    dashboard.calculate();
};

// Initialize dashboard
const dashboard = new PersonalDashboard();

// Add notification styles
const notificationStyles = `
<style>
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--card-background);
    color: var(--text-primary);
    padding: 15px 20px;
    border-radius: 8px;
    box-shadow: var(--shadow);
    border-left: 4px solid var(--primary-color);
    display: flex;
    align-items: center;
    gap: 10px;
    transform: translateX(100%);
    opacity: 0;
    transition: all 0.3s ease;
    z-index: 10000;
    max-width: 300px;
}

.notification.show {
    transform: translateX(0);
    opacity: 1;
}

.notification-success {
    border-left-color: var(--accent-color);
}

.notification-error {
    border-left-color: var(--danger-color);
}

.notification-info {
    border-left-color: var(--primary-color);
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', notificationStyles);
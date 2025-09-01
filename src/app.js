/**
 * Daily Discipline Tracker - Main Application
 * Orchestrates all components and services
 */

// Import services
import { getDisciplineService } from './services/discipline.service.js';
import { getProgressService } from './services/progress.service.js';
import { getSettingsService } from './services/settings.service.js';
import { autoMigrate } from './utils/migration.util.js';

// Import components
import './components/discipline-card.js';
import './components/stats-dashboard.js';
import './components/month-calendar.js';
import './components/settings-panel.js';

class DisciplineTrackerApp {
    constructor() {
        // Services
        this.disciplineService = null;
        this.progressService = null;
        this.settingsService = null;
        
        // Component references
        this.components = {
            cards: [],
            stats: null,
            calendar: null,
            settings: null
        };
        
        // Current state
        this.currentView = 'tracker';
        this.selectedDate = new Date().toISOString().split('T')[0];
        
        // Bind methods
        this.init = this.init.bind(this);
        this.render = this.render.bind(this);
        this.updateUI = this.updateUI.bind(this);
        this.handleDisciplineClick = this.handleDisciplineClick.bind(this);
        this.handleQuickAdd = this.handleQuickAdd.bind(this);
        this.handleDaySelected = this.handleDaySelected.bind(this);
        this.handleSettingsSave = this.handleSettingsSave.bind(this);
        this.handleDataExport = this.handleDataExport.bind(this);
        this.handleDataImport = this.handleDataImport.bind(this);
        this.handleDataReset = this.handleDataReset.bind(this);
        this.handleThemeChange = this.handleThemeChange.bind(this);
    }

    async init() {
        try {
            console.log('Starting app initialization...');
            
            // Show loading state
            this.showLoading(true);
            
            // Run migration if needed
            console.log('Step 1: Checking for data migration...');
            try {
                const migrationResult = await autoMigrate();
                if (migrationResult) {
                    console.log('✅ Migration successful');
                }
            } catch (migError) {
                console.error('Migration error:', migError);
                // Continue anyway - migration might not be needed
            }
            
            // Initialize services
            console.log('Step 2: Initializing services...');
            this.disciplineService = getDisciplineService();
            this.progressService = getProgressService();
            this.settingsService = getSettingsService();
            
            console.log('Step 3: Calling service init methods...');
            await Promise.all([
                this.disciplineService.init().catch(e => console.error('Discipline service init error:', e)),
                this.progressService.init().catch(e => console.error('Progress service init error:', e)),
                this.settingsService.init().catch(e => console.error('Settings service init error:', e))
            ]);
            
            console.log('Step 4: Applying theme...');
            // Apply saved theme
            const settings = this.settingsService.getSettings();
            if (settings && settings.theme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'dark');
            }
            
            console.log('Step 5: Rendering UI...');
            // Render initial UI
            this.render();
            
            console.log('Step 6: Setting up event listeners...');
            // Setup event listeners
            this.setupEventListeners();
            
            console.log('Step 7: Waiting for components...');
            // Wait a bit for components to be ready
            await new Promise(resolve => setTimeout(resolve, 100));
            
            console.log('Step 8: Getting component references...');
            // Store component references
            this.components.stats = document.getElementById('stats-dashboard');
            this.components.calendar = document.getElementById('month-calendar');
            this.components.settings = document.getElementById('settings-panel');
            
            console.log('Component refs:', {
                stats: !!this.components.stats,
                calendar: !!this.components.calendar,
                settings: !!this.components.settings
            });
            
            console.log('Step 9: Updating UI...');
            // Update UI with data
            await this.updateUI();
            
            console.log('Step 10: Hiding loading state...');
            // Hide loading state
            this.showLoading(false);
            
            console.log('✅ App initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            console.error('Error name:', error.name);
            console.error('Error message:', error.message);
            console.error('Stack trace:', error.stack);
            
            this.showLoading(false);
            this.showError(`Failed to initialize application: ${error.message}`);
        }
    }

    render() {
        const app = document.getElementById('app');
        if (!app) return;
        
        app.innerHTML = `
            <div class="app-container">
                <!-- Header -->
                <header class="app-header">
                    <div class="header-content">
                        <h1 class="app-title">💪 Daily Discipline Tracker</h1>
                        <nav class="app-nav">
                            <button class="nav-btn active" data-view="tracker">
                                📊 Tracker
                            </button>
                            <button class="nav-btn" data-view="calendar">
                                📅 Calendar
                            </button>
                            <button class="nav-btn" data-view="settings">
                                ⚙️ Settings
                            </button>
                        </nav>
                    </div>
                </header>

                <!-- Main Content -->
                <main class="app-main">
                    <!-- Tracker View -->
                    <div class="view-container" id="tracker-view">
                        <div class="tracker-layout">
                            <!-- Quick Actions Sidebar -->
                            <aside class="quick-actions">
                                <h2 class="section-title">Quick Add</h2>
                                <div class="quick-buttons" id="quick-buttons">
                                    <!-- Quick add buttons will be inserted here -->
                                </div>
                            </aside>

                            <!-- Discipline Cards -->
                            <section class="disciplines-section">
                                <h2 class="section-title">Today's Progress</h2>
                                <div class="disciplines-grid" id="disciplines-grid">
                                    <!-- Discipline cards will be inserted here -->
                                </div>
                            </section>

                            <!-- Stats Dashboard -->
                            <aside class="stats-section">
                                <stats-dashboard id="stats-dashboard"></stats-dashboard>
                            </aside>
                        </div>
                    </div>

                    <!-- Calendar View -->
                    <div class="view-container hidden" id="calendar-view">
                        <div class="calendar-layout">
                            <month-calendar id="month-calendar"></month-calendar>
                            <div class="day-details" id="day-details">
                                <!-- Day details will be shown here -->
                            </div>
                        </div>
                    </div>

                    <!-- Settings View -->
                    <div class="view-container hidden" id="settings-view">
                        <settings-panel id="settings-panel"></settings-panel>
                    </div>
                </main>

                <!-- Loading Overlay -->
                <div class="loading-overlay hidden" id="loading-overlay">
                    <div class="spinner"></div>
                    <p>Loading...</p>
                </div>

                <!-- Toast Container -->
                <div class="toast-container" id="toast-container"></div>
            </div>
        `;
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.dataset.view;
                this.switchView(view);
            });
        });
        
        // Component events
        document.addEventListener('discipline-click', this.handleDisciplineClick);
        document.addEventListener('day-selected', this.handleDaySelected);
        document.addEventListener('settings-save', this.handleSettingsSave);
        document.addEventListener('data-export', this.handleDataExport);
        document.addEventListener('data-import', this.handleDataImport);
        document.addEventListener('data-reset', this.handleDataReset);
        document.addEventListener('theme-change', this.handleThemeChange);
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + S to save
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                this.saveProgress();
            }
            
            // Number keys for quick add
            if (e.key >= '1' && e.key <= '9' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const index = parseInt(e.key) - 1;
                const disciplines = this.disciplineService.getAll();
                if (disciplines[index]) {
                    this.quickAddReps(disciplines[index].id, 10);
                }
            }
        });
    }

    async updateUI() {
        // Get data
        const disciplines = this.disciplineService.getAll();
        const todayProgress = this.progressService.getToday();
        const settings = this.settingsService.getSettings();
        
        // Calculate streaks
        await this.progressService.calculateAllStreaks(disciplines);
        
        // Update discipline cards
        this.updateDisciplineCards(disciplines, todayProgress);
        
        // Update quick buttons
        this.updateQuickButtons(disciplines);
        
        // Update stats
        this.updateStats(disciplines, todayProgress);
        
        // Update calendar
        await this.updateCalendar();
        
        // Update settings panel
        if (this.components.settings) {
            this.components.settings.setDisciplines(disciplines);
            this.components.settings.setSettings(settings);
        }
    }

    updateDisciplineCards(disciplines, todayProgress) {
        const grid = document.getElementById('disciplines-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        this.components.cards = [];
        
        disciplines.forEach(discipline => {
            const card = document.createElement('discipline-card');
            const current = todayProgress.getProgress(discipline.id);
            
            card.setDiscipline(discipline);
            card.updateProgress(current, discipline.target);
            
            grid.appendChild(card);
            this.components.cards.push(card);
        });
    }

    updateQuickButtons(disciplines) {
        const container = document.getElementById('quick-buttons');
        if (!container) return;
        
        container.innerHTML = disciplines.map((d, index) => `
            <button class="quick-btn" data-discipline-id="${d.id}" title="${d.name} (+10)">
                <span class="quick-icon">${d.icon}</span>
                <span class="quick-label">+10</span>
                <span class="quick-key">${index + 1}</span>
            </button>
        `).join('');
        
        // Add click handlers
        container.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.disciplineId;
                this.quickAddReps(id, 10);
            });
        });
    }

    updateStats(disciplines, todayProgress) {
        if (!this.components.stats) {
            console.warn('Stats component not yet initialized');
            return;
        }
        
        let totalCompleted = 0;
        let totalTarget = 0;
        let totalReps = 0;
        
        disciplines.forEach(d => {
            const current = todayProgress.getProgress(d.id);
            totalReps += current;
            totalTarget += d.target;
            if (current >= d.target) totalCompleted++;
        });
        
        const completion = totalTarget > 0 ? Math.round((totalReps / totalTarget) * 100) : 0;
        const overallStreak = this.progressService.getOverallStreak();
        
        if (this.components.stats && typeof this.components.stats.updateStats === 'function') {
            this.components.stats.updateStats({
                completion,
                streak: overallStreak,
                totalReps,
                disciplinesCompleted: totalCompleted,
                totalDisciplines: disciplines.length
            });
        } else {
            console.error('Stats component updateStats method not available');
        }
    }

    async updateCalendar() {
        if (!this.components.calendar) return;
        
        const progressData = new Map();
        const last30Days = await this.progressService.getLastNDays(30);
        const disciplines = this.disciplineService.getAll();
        
        last30Days.forEach(day => {
            let completed = 0;
            let total = 0;
            
            disciplines.forEach(d => {
                const progress = day.getProgress(d.id);
                if (progress >= d.target) completed++;
                total++;
            });
            
            const percent = total > 0 ? (completed / total) * 100 : 0;
            progressData.set(day.date, percent);
        });
        
        this.components.calendar.setProgressData(progressData);
    }

    async handleDisciplineClick(event) {
        const { disciplineId, currentValue } = event.detail;
        
        // Show input dialog
        const increment = await this.showInputDialog(
            'Add Progress',
            `Enter the number of reps to add:`,
            '10'
        );
        
        if (increment && !isNaN(increment)) {
            const value = parseInt(increment);
            await this.addProgress(disciplineId, value);
        }
    }

    handleQuickAdd(disciplineId, value) {
        this.quickAddReps(disciplineId, value);
    }

    async quickAddReps(disciplineId, value) {
        try {
            await this.progressService.updateTodayProgress(disciplineId, value, 'add');
            
            // Play sound if enabled
            const settings = this.settingsService.getSettings();
            if (settings.sound) {
                this.playSound('success');
            }
            
            // Update UI
            await this.updateUI();
            
            // Show toast
            const discipline = this.disciplineService.getById(disciplineId);
            this.showToast(`Added ${value} ${discipline.unit || 'reps'} to ${discipline.name}`, 'success');
            
        } catch (error) {
            console.error('Failed to add progress:', error);
            this.showToast('Failed to update progress', 'error');
        }
    }

    async addProgress(disciplineId, value) {
        await this.quickAddReps(disciplineId, value);
    }

    async handleDaySelected(event) {
        const { date } = event.detail;
        this.selectedDate = date;
        
        // Show day details
        const dayProgress = await this.progressService.getByDate(date);
        const disciplines = this.disciplineService.getAll();
        
        const details = document.getElementById('day-details');
        if (details) {
            details.innerHTML = `
                <h3>Progress for ${new Date(date).toLocaleDateString()}</h3>
                <div class="day-progress-list">
                    ${disciplines.map(d => {
                        const progress = dayProgress.getProgress(d.id);
                        const percent = d.target > 0 ? Math.round((progress / d.target) * 100) : 0;
                        return `
                            <div class="day-progress-item">
                                <span class="progress-icon">${d.icon}</span>
                                <span class="progress-name">${d.name}</span>
                                <span class="progress-value">${progress}/${d.target}</span>
                                <span class="progress-percent">${percent}%</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }
    }

    async handleSettingsSave(event) {
        const { disciplines, settings } = event.detail;
        
        try {
            // Update discipline targets
            for (const update of disciplines) {
                await this.disciplineService.update(update.id, { target: update.target });
            }
            
            // Update app settings
            await this.settingsService.updateSettings(settings);
            
            // Apply theme
            if (settings.theme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'dark');
            } else {
                document.documentElement.removeAttribute('data-theme');
            }
            
            // Update UI
            await this.updateUI();
            
            this.showToast('Settings saved successfully', 'success');
            
        } catch (error) {
            console.error('Failed to save settings:', error);
            this.showToast('Failed to save settings', 'error');
        }
    }

    async handleDataExport() {
        try {
            const data = await this.disciplineService.exportData();
            
            const blob = new Blob([JSON.stringify(data, null, 2)], {
                type: 'application/json'
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `discipline-tracker-${Date.now()}.json`;
            a.click();
            URL.revokeObjectURL(url);
            
            this.showToast('Data exported successfully', 'success');
            
        } catch (error) {
            console.error('Failed to export data:', error);
            this.showToast('Failed to export data', 'error');
        }
    }

    async handleDataImport(event) {
        const { data } = event.detail;
        
        try {
            await this.disciplineService.importData(data);
            await this.updateUI();
            
            this.showToast('Data imported successfully', 'success');
            
        } catch (error) {
            console.error('Failed to import data:', error);
            this.showToast('Failed to import data', 'error');
        }
    }

    async handleDataReset() {
        try {
            // Clear all data
            localStorage.clear();
            
            // Reinitialize services
            await this.init();
            
            this.showToast('All data has been reset', 'success');
            
        } catch (error) {
            console.error('Failed to reset data:', error);
            this.showToast('Failed to reset data', 'error');
        }
    }

    handleThemeChange(event) {
        const { theme } = event.detail;
        
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        
        // Update all components
        const allComponents = document.querySelectorAll('discipline-card, stats-dashboard, month-calendar, settings-panel');
        allComponents.forEach(component => {
            component.setAttribute('theme', theme);
        });
    }

    switchView(view) {
        this.currentView = view;
        
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });
        
        // Show/hide views
        document.querySelectorAll('.view-container').forEach(container => {
            container.classList.add('hidden');
        });
        
        const viewElement = document.getElementById(`${view}-view`);
        if (viewElement) {
            viewElement.classList.remove('hidden');
        }
        
        // Update components if needed
        if (view === 'calendar') {
            this.updateCalendar();
        } else if (view === 'settings') {
            const disciplines = this.disciplineService.getAll();
            const settings = this.settingsService.getSettings();
            this.components.settings.setDisciplines(disciplines);
            this.components.settings.setSettings(settings);
        }
    }

    async saveProgress() {
        try {
            await this.progressService.save();
            this.showToast('Progress saved', 'success');
        } catch (error) {
            console.error('Failed to save progress:', error);
            this.showToast('Failed to save progress', 'error');
        }
    }

    // UI Helper Methods
    showLoading(show) {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.classList.toggle('hidden', !show);
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    async showInputDialog(title, message, defaultValue = '') {
        return new Promise((resolve) => {
            const value = prompt(`${title}\n\n${message}`, defaultValue);
            resolve(value);
        });
    }

    playSound(type) {
        // Could implement actual sound playback here
        // For now, just a placeholder
        console.log(`Playing ${type} sound`);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new DisciplineTrackerApp();
    app.init();
});

// Export for testing/debugging
window.DisciplineTrackerApp = DisciplineTrackerApp;
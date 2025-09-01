/**
 * Progress Service
 * Manages daily progress tracking for disciplines
 */

import { DailyProgress, Streak } from '../models/progress.model.js';

export class ProgressService {
    constructor(storagePrefix = 'day_') {
        this.storagePrefix = storagePrefix;
        this.cache = new Map();
        this.streaks = new Map();
        this.listeners = new Set();
    }

    /**
     * Initialize the service
     */
    async init() {
        try {
            // Load today's progress
            await this.loadToday();
            
            // Load streaks
            await this.loadStreaks();
            
            return true;
        } catch (error) {
            console.error('Failed to initialize ProgressService:', error);
            throw error;
        }
    }

    /**
     * Get date key in YYYY-MM-DD format
     */
    getDateKey(date = new Date()) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * Get storage key for a date
     */
    getStorageKey(date) {
        return `${this.storagePrefix}${this.getDateKey(date)}`;
    }

    /**
     * Load progress for a specific date
     */
    async loadProgress(date) {
        try {
            const dateKey = this.getDateKey(date);
            const storageKey = this.getStorageKey(date);
            
            // Check cache first
            if (this.cache.has(dateKey)) {
                return this.cache.get(dateKey);
            }
            
            const stored = localStorage.getItem(storageKey);
            
            if (stored) {
                const data = JSON.parse(stored);
                const progress = DailyProgress.fromJSON({
                    date: dateKey,
                    disciplines: data,
                    ...data // Support both old and new format
                });
                
                this.cache.set(dateKey, progress);
                return progress;
            }
            
            // Create new progress for this date
            const progress = new DailyProgress({ date: dateKey });
            this.cache.set(dateKey, progress);
            return progress;
        } catch (error) {
            console.error('Error loading progress:', error);
            return new DailyProgress({ date: this.getDateKey(date) });
        }
    }

    /**
     * Save progress for a specific date
     */
    async saveProgress(progress) {
        try {
            const storageKey = this.getStorageKey(progress.date);
            const data = progress.toJSON();
            
            // For backward compatibility, save in both formats
            localStorage.setItem(storageKey, JSON.stringify(data.disciplines));
            
            // Also save full data in new format
            localStorage.setItem(`${storageKey}_v2`, JSON.stringify(data));
            
            this.cache.set(progress.date, progress);
            this.notifyListeners('save', progress);
            
            return true;
        } catch (error) {
            console.error('Error saving progress:', error);
            return false;
        }
    }

    /**
     * Save current progress (convenience method)
     */
    async save() {
        const today = this.getToday();
        return this.saveProgress(today);
    }

    /**
     * Load today's progress
     */
    async loadToday() {
        return this.loadProgress(new Date());
    }

    /**
     * Get today's progress
     */
    getToday() {
        const todayKey = this.getDateKey();
        return this.cache.get(todayKey) || new DailyProgress({ date: todayKey });
    }

    /**
     * Get progress for a specific date
     */
    async getByDate(date) {
        return this.loadProgress(date);
    }

    /**
     * Update progress for a discipline today
     */
    async updateTodayProgress(disciplineId, value, operation = 'add') {
        try {
            const today = await this.loadToday();
            today.updateProgress(disciplineId, value, operation);
            await this.saveProgress(today);
            
            // Update streak
            await this.updateStreak(disciplineId, today.date);
            
            return today;
        } catch (error) {
            console.error('Error updating today\'s progress:', error);
            throw error;
        }
    }

    /**
     * Get progress for a date range
     */
    async getProgressRange(startDate, endDate) {
        try {
            const progressData = [];
            const start = new Date(startDate);
            const end = new Date(endDate);
            
            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                const progress = await this.loadProgress(d);
                progressData.push(progress);
            }
            
            return progressData;
        } catch (error) {
            console.error('Error getting progress range:', error);
            return [];
        }
    }

    /**
     * Get progress for the last N days
     */
    async getLastNDays(days) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - (days - 1));
        
        return this.getProgressRange(startDate, endDate);
    }

    /**
     * Copy progress from one date to another
     */
    async copyProgress(fromDate, toDate) {
        try {
            const fromProgress = await this.loadProgress(fromDate);
            const toProgress = await this.loadProgress(toDate);
            
            toProgress.copyFrom(fromProgress);
            await this.saveProgress(toProgress);
            
            return toProgress;
        } catch (error) {
            console.error('Error copying progress:', error);
            throw error;
        }
    }

    /**
     * Copy yesterday's progress to today
     */
    async copyFromYesterday() {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        return this.copyProgress(yesterday, new Date());
    }

    /**
     * Clear progress for a specific date
     */
    async clearProgress(date) {
        try {
            const dateKey = this.getDateKey(date);
            const storageKey = this.getStorageKey(date);
            
            localStorage.removeItem(storageKey);
            localStorage.removeItem(`${storageKey}_v2`);
            this.cache.delete(dateKey);
            
            this.notifyListeners('clear', { date: dateKey });
            
            return true;
        } catch (error) {
            console.error('Error clearing progress:', error);
            return false;
        }
    }

    /**
     * Load streaks data
     */
    async loadStreaks() {
        try {
            const stored = localStorage.getItem('streaks');
            
            if (stored) {
                const data = JSON.parse(stored);
                
                Object.keys(data).forEach(disciplineId => {
                    this.streaks.set(disciplineId, Streak.fromJSON(data[disciplineId]));
                });
            }
            
            return this.streaks;
        } catch (error) {
            console.error('Error loading streaks:', error);
            return this.streaks;
        }
    }

    /**
     * Save streaks data
     */
    async saveStreaks() {
        try {
            const data = {};
            
            this.streaks.forEach((streak, disciplineId) => {
                data[disciplineId] = streak.toJSON();
            });
            
            localStorage.setItem('streaks', JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving streaks:', error);
            return false;
        }
    }

    /**
     * Update streak for a discipline
     */
    async updateStreak(disciplineId, date, disciplines = null) {
        try {
            const progress = await this.loadProgress(date);
            let streak = this.streaks.get(disciplineId) || new Streak({ disciplineId });
            
            // Check if discipline is completed
            let isCompleted = false;
            
            if (disciplines) {
                const discipline = disciplines.find(d => d.id === disciplineId);
                if (discipline) {
                    isCompleted = progress.getProgress(disciplineId) >= discipline.target;
                }
            }
            
            streak.updateStreak(date, isCompleted);
            this.streaks.set(disciplineId, streak);
            
            await this.saveStreaks();
            this.notifyListeners('streak', { disciplineId, streak });
            
            return streak;
        } catch (error) {
            console.error('Error updating streak:', error);
            return null;
        }
    }

    /**
     * Get streak for a discipline
     */
    getStreak(disciplineId) {
        return this.streaks.get(disciplineId) || new Streak({ disciplineId });
    }

    /**
     * Get overall streak (days with all disciplines completed)
     */
    getOverallStreak() {
        // Return the highest individual streak from all disciplines
        let maxStreak = 0;
        this.streaks.forEach(streak => {
            if (streak.currentStreak > maxStreak) {
                maxStreak = streak.currentStreak;
            }
        });
        return maxStreak;
    }

    /**
     * Calculate all streaks for given disciplines
     */
    async calculateAllStreaks(disciplines) {
        try {
            // Get last 365 days of progress
            const progressData = await this.getLastNDays(365);
            
            // Reset streaks
            this.streaks.clear();
            
            // Calculate streaks for each discipline
            for (const discipline of disciplines) {
                const streak = new Streak({ disciplineId: discipline.id });
                
                // Process each day's progress
                for (const progress of progressData) {
                    const isCompleted = progress.getProgress(discipline.id) >= discipline.target;
                    streak.updateStreak(progress.date, isCompleted);
                }
                
                this.streaks.set(discipline.id, streak);
            }
            
            await this.saveStreaks();
            return this.streaks;
        } catch (error) {
            console.error('Error calculating streaks:', error);
            return this.streaks;
        }
    }

    /**
     * Get statistics for a date range
     */
    async getStatistics(startDate, endDate, disciplines) {
        try {
            const progressData = await this.getProgressRange(startDate, endDate);
            
            const stats = {
                totalDays: progressData.length,
                daysWithProgress: 0,
                completedDays: 0,
                totalCompletion: 0,
                byDiscipline: {}
            };
            
            // Initialize discipline stats
            disciplines.forEach(d => {
                stats.byDiscipline[d.id] = {
                    name: d.name,
                    totalProgress: 0,
                    daysCompleted: 0,
                    averageProgress: 0,
                    completionRate: 0
                };
            });
            
            // Calculate statistics
            progressData.forEach(progress => {
                const hasProgress = Object.keys(progress.disciplines).length > 0;
                const completion = progress.calculateCompletion(disciplines);
                
                if (hasProgress) {
                    stats.daysWithProgress++;
                }
                
                if (completion === 100) {
                    stats.completedDays++;
                }
                
                stats.totalCompletion += completion;
                
                // Calculate per-discipline stats
                disciplines.forEach(d => {
                    const value = progress.getProgress(d.id);
                    stats.byDiscipline[d.id].totalProgress += value;
                    
                    if (value >= d.target) {
                        stats.byDiscipline[d.id].daysCompleted++;
                    }
                });
            });
            
            // Calculate averages
            stats.averageCompletion = stats.totalDays > 0 
                ? Math.round(stats.totalCompletion / stats.totalDays) 
                : 0;
            
            disciplines.forEach(d => {
                const disciplineStats = stats.byDiscipline[d.id];
                disciplineStats.averageProgress = stats.totalDays > 0
                    ? Math.round(disciplineStats.totalProgress / stats.totalDays)
                    : 0;
                disciplineStats.completionRate = stats.totalDays > 0
                    ? Math.round((disciplineStats.daysCompleted / stats.totalDays) * 100)
                    : 0;
            });
            
            return stats;
        } catch (error) {
            console.error('Error calculating statistics:', error);
            return null;
        }
    }

    /**
     * Export progress data
     */
    async export() {
        try {
            const data = {
                progress: {},
                streaks: {}
            };
            
            // Export all progress data from localStorage
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(this.storagePrefix)) {
                    data.progress[key] = JSON.parse(localStorage.getItem(key));
                }
            }
            
            // Export streaks
            this.streaks.forEach((streak, disciplineId) => {
                data.streaks[disciplineId] = streak.toJSON();
            });
            
            return data;
        } catch (error) {
            console.error('Error exporting progress:', error);
            return null;
        }
    }

    /**
     * Import progress data
     */
    async import(data, overwrite = false) {
        try {
            // Import progress data
            if (data.progress) {
                Object.keys(data.progress).forEach(key => {
                    if (overwrite || !localStorage.getItem(key)) {
                        localStorage.setItem(key, JSON.stringify(data.progress[key]));
                    }
                });
            }
            
            // Import streaks
            if (data.streaks) {
                if (overwrite) {
                    this.streaks.clear();
                }
                
                Object.keys(data.streaks).forEach(disciplineId => {
                    if (overwrite || !this.streaks.has(disciplineId)) {
                        this.streaks.set(disciplineId, Streak.fromJSON(data.streaks[disciplineId]));
                    }
                });
                
                await this.saveStreaks();
            }
            
            // Clear cache to force reload
            this.cache.clear();
            
            this.notifyListeners('import');
            
            return true;
        } catch (error) {
            console.error('Error importing progress:', error);
            return false;
        }
    }

    /**
     * Add a change listener
     */
    addListener(callback) {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    /**
     * Notify all listeners of changes
     */
    notifyListeners(action, data = null) {
        this.listeners.forEach(callback => {
            try {
                callback({ action, data });
            } catch (error) {
                console.error('Error in progress listener:', error);
            }
        });
    }

    /**
     * Clear all progress data
     */
    async clearAll() {
        try {
            // Clear all progress from localStorage
            const keysToRemove = [];
            
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(this.storagePrefix)) {
                    keysToRemove.push(key);
                }
            }
            
            keysToRemove.forEach(key => localStorage.removeItem(key));
            
            // Clear streaks
            this.streaks.clear();
            await this.saveStreaks();
            
            // Clear cache
            this.cache.clear();
            
            this.notifyListeners('clearAll');
            
            return true;
        } catch (error) {
            console.error('Error clearing all progress:', error);
            return false;
        }
    }
}

// Singleton instance
let progressServiceInstance = null;

/**
 * Get or create the singleton instance
 */
export function getProgressService() {
    if (!progressServiceInstance) {
        progressServiceInstance = new ProgressService();
    }
    return progressServiceInstance;
}
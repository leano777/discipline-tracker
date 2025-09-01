/**
 * Progress Model
 * Represents daily progress for disciplines
 */

export class DailyProgress {
    constructor(data = {}) {
        this.date = data.date || this.getTodayKey();
        this.disciplines = data.disciplines || {}; // { disciplineId: value }
        this.notes = data.notes || '';
        this.mood = data.mood || null; // 1-5 scale
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
        this.completedAt = data.completedAt || null;
    }

    /**
     * Get today's date key in YYYY-MM-DD format
     */
    getTodayKey() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * Add or update progress for a discipline
     */
    updateProgress(disciplineId, value, operation = 'set') {
        if (operation === 'add') {
            this.disciplines[disciplineId] = (this.disciplines[disciplineId] || 0) + value;
        } else {
            this.disciplines[disciplineId] = value;
        }
        
        this.updatedAt = new Date().toISOString();
        return this;
    }

    /**
     * Get progress for a specific discipline
     */
    getProgress(disciplineId) {
        return this.disciplines[disciplineId] || 0;
    }

    /**
     * Calculate completion percentage for given disciplines
     */
    calculateCompletion(disciplinesList) {
        if (!disciplinesList || disciplinesList.length === 0) return 0;
        
        let totalCompletion = 0;
        
        disciplinesList.forEach(discipline => {
            const progress = this.getProgress(discipline.id);
            const percentage = Math.min((progress / discipline.target) * 100, 100);
            totalCompletion += percentage;
        });
        
        return Math.round(totalCompletion / disciplinesList.length);
    }

    /**
     * Check if all disciplines are completed
     */
    isComplete(disciplinesList) {
        if (!disciplinesList || disciplinesList.length === 0) return false;
        
        return disciplinesList.every(discipline => {
            return this.getProgress(discipline.id) >= discipline.target;
        });
    }

    /**
     * Get list of completed discipline IDs
     */
    getCompletedDisciplines(disciplinesList) {
        return disciplinesList
            .filter(discipline => this.getProgress(discipline.id) >= discipline.target)
            .map(discipline => discipline.id);
    }

    /**
     * Convert to plain object for storage
     */
    toJSON() {
        return {
            date: this.date,
            disciplines: this.disciplines,
            notes: this.notes,
            mood: this.mood,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            completedAt: this.completedAt
        };
    }

    /**
     * Create from plain object
     */
    static fromJSON(json) {
        return new DailyProgress(json);
    }

    /**
     * Clone the progress
     */
    clone() {
        return new DailyProgress({
            ...this.toJSON(),
            disciplines: { ...this.disciplines }
        });
    }

    /**
     * Reset all progress
     */
    reset() {
        this.disciplines = {};
        this.notes = '';
        this.mood = null;
        this.completedAt = null;
        this.updatedAt = new Date().toISOString();
        return this;
    }

    /**
     * Copy progress from another day (excluding notes and mood)
     */
    copyFrom(otherProgress) {
        if (otherProgress && otherProgress.disciplines) {
            this.disciplines = { ...otherProgress.disciplines };
            this.updatedAt = new Date().toISOString();
        }
        return this;
    }
}

/**
 * Streak Model
 * Tracks consecutive days of completion
 */
export class Streak {
    constructor(data = {}) {
        this.disciplineId = data.disciplineId || null;
        this.currentStreak = data.currentStreak || 0;
        this.longestStreak = data.longestStreak || 0;
        this.lastCompletedDate = data.lastCompletedDate || null;
        this.startDate = data.startDate || null;
        this.totalDaysCompleted = data.totalDaysCompleted || 0;
    }

    /**
     * Update streak based on completion
     */
    updateStreak(date, isCompleted) {
        const today = new Date(date);
        const lastCompleted = this.lastCompletedDate ? new Date(this.lastCompletedDate) : null;
        
        if (isCompleted) {
            if (!lastCompleted) {
                // First completion
                this.currentStreak = 1;
                this.startDate = date;
            } else {
                const daysDiff = Math.floor((today - lastCompleted) / (1000 * 60 * 60 * 24));
                
                if (daysDiff === 1) {
                    // Consecutive day
                    this.currentStreak++;
                } else if (daysDiff === 0) {
                    // Same day, no change
                    return this;
                } else {
                    // Streak broken, restart
                    this.currentStreak = 1;
                    this.startDate = date;
                }
            }
            
            this.lastCompletedDate = date;
            this.totalDaysCompleted++;
            
            if (this.currentStreak > this.longestStreak) {
                this.longestStreak = this.currentStreak;
            }
        } else {
            // Check if streak should be broken
            if (lastCompleted) {
                const daysDiff = Math.floor((today - lastCompleted) / (1000 * 60 * 60 * 24));
                if (daysDiff > 1) {
                    this.currentStreak = 0;
                    this.startDate = null;
                }
            }
        }
        
        return this;
    }

    /**
     * Get streak status
     */
    getStatus() {
        if (this.currentStreak === 0) return 'inactive';
        if (this.currentStreak < 7) return 'building';
        if (this.currentStreak < 30) return 'established';
        if (this.currentStreak < 100) return 'strong';
        return 'legendary';
    }

    /**
     * Convert to plain object
     */
    toJSON() {
        return {
            disciplineId: this.disciplineId,
            currentStreak: this.currentStreak,
            longestStreak: this.longestStreak,
            lastCompletedDate: this.lastCompletedDate,
            startDate: this.startDate,
            totalDaysCompleted: this.totalDaysCompleted
        };
    }

    /**
     * Create from plain object
     */
    static fromJSON(json) {
        return new Streak(json);
    }
}
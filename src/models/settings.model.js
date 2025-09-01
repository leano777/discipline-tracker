/**
 * Settings Model
 * Represents application settings and preferences
 */

export class Settings {
    constructor(data = {}) {
        this.theme = data.theme || 'light';
        this.notifications = data.notifications !== undefined ? data.notifications : false;
        this.sound = data.sound !== undefined ? data.sound : true;
        this.reminderTime = data.reminderTime || '09:00';
        this.weekStartsOn = data.weekStartsOn || 'monday';
        this.defaultView = data.defaultView || 'tracker';
        this.quickAddValue = data.quickAddValue || 10;
        this.showStreakNotifications = data.showStreakNotifications !== undefined ? data.showStreakNotifications : true;
        this.autoSave = data.autoSave !== undefined ? data.autoSave : true;
        this.language = data.language || 'en';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    // Validate settings
    validate() {
        const errors = [];

        // Validate theme
        if (!['light', 'dark', 'auto'].includes(this.theme)) {
            errors.push('Invalid theme value');
        }

        // Validate reminder time format (HH:MM)
        if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(this.reminderTime)) {
            errors.push('Invalid reminder time format');
        }

        // Validate week starts on
        if (!['monday', 'sunday', 'saturday'].includes(this.weekStartsOn)) {
            errors.push('Invalid week start day');
        }

        // Validate default view
        if (!['tracker', 'calendar', 'stats'].includes(this.defaultView)) {
            errors.push('Invalid default view');
        }

        // Validate quick add value
        if (this.quickAddValue < 1 || this.quickAddValue > 1000) {
            errors.push('Quick add value must be between 1 and 1000');
        }

        // Validate language
        if (!['en', 'es', 'fr', 'de', 'pt', 'ja', 'zh'].includes(this.language)) {
            errors.push('Unsupported language');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    // Update settings
    update(updates) {
        Object.assign(this, updates);
        this.updatedAt = new Date().toISOString();
        return this;
    }

    // Apply theme to document
    applyTheme() {
        if (this.theme === 'auto') {
            // Check system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        } else {
            document.documentElement.setAttribute('data-theme', this.theme);
        }
    }

    // Get notification permission status
    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            return false;
        }

        if (Notification.permission === 'granted') {
            return true;
        }

        if (Notification.permission !== 'denied') {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }

        return false;
    }

    // Schedule daily reminder
    async scheduleDailyReminder() {
        if (!this.notifications) return false;

        const hasPermission = await this.requestNotificationPermission();
        if (!hasPermission) return false;

        // Calculate next reminder time
        const [hours, minutes] = this.reminderTime.split(':').map(Number);
        const now = new Date();
        const reminderTime = new Date();
        reminderTime.setHours(hours, minutes, 0, 0);

        // If time has passed today, schedule for tomorrow
        if (reminderTime <= now) {
            reminderTime.setDate(reminderTime.getDate() + 1);
        }

        const timeUntilReminder = reminderTime - now;

        // Schedule notification
        setTimeout(() => {
            this.showReminder();
            // Reschedule for next day
            setInterval(() => this.showReminder(), 24 * 60 * 60 * 1000);
        }, timeUntilReminder);

        return true;
    }

    // Show reminder notification
    showReminder() {
        if (!this.notifications || Notification.permission !== 'granted') return;

        const notification = new Notification('Daily Discipline Reminder', {
            body: 'Time to track your daily disciplines!',
            icon: '/icons/icon-192x192.png',
            badge: '/icons/badge-72x72.png',
            tag: 'daily-reminder',
            requireInteraction: true,
            actions: [
                { action: 'track', title: 'Track Now' },
                { action: 'dismiss', title: 'Dismiss' }
            ]
        });

        notification.onclick = () => {
            window.focus();
            notification.close();
        };
    }

    // Export settings
    toJSON() {
        return {
            theme: this.theme,
            notifications: this.notifications,
            sound: this.sound,
            reminderTime: this.reminderTime,
            weekStartsOn: this.weekStartsOn,
            defaultView: this.defaultView,
            quickAddValue: this.quickAddValue,
            showStreakNotifications: this.showStreakNotifications,
            autoSave: this.autoSave,
            language: this.language,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    // Create from JSON
    static fromJSON(json) {
        return new Settings(json);
    }

    // Get default settings
    static getDefaults() {
        return new Settings();
    }
}

// Export default settings
export const defaultSettings = new Settings();
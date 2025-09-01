/**
 * Settings Service
 * Manages application settings and preferences
 */

import { Settings } from '../models/settings.model.js';

class SettingsService {
    constructor() {
        this.settings = null;
        this.storageKey = 'app_settings';
        this.listeners = new Set();
    }

    // Initialize service
    async init() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const data = JSON.parse(stored);
                this.settings = Settings.fromJSON(data);
            } else {
                this.settings = Settings.getDefaults();
                await this.save();
            }

            // Apply theme on init
            this.settings.applyTheme();

            // Schedule reminder if enabled
            if (this.settings.notifications) {
                this.settings.scheduleDailyReminder();
            }

            return true;
        } catch (error) {
            console.error('Failed to initialize settings:', error);
            this.settings = Settings.getDefaults();
            return false;
        }
    }

    // Get current settings
    getSettings() {
        if (!this.settings) {
            this.settings = Settings.getDefaults();
        }
        return this.settings;
    }

    // Update settings
    async updateSettings(updates) {
        try {
            const oldTheme = this.settings.theme;
            const oldNotifications = this.settings.notifications;

            this.settings.update(updates);

            // Validate settings
            const validation = this.settings.validate();
            if (!validation.valid) {
                throw new Error(`Invalid settings: ${validation.errors.join(', ')}`);
            }

            // Apply theme if changed
            if (updates.theme && updates.theme !== oldTheme) {
                this.settings.applyTheme();
            }

            // Handle notification changes
            if (updates.notifications !== undefined && updates.notifications !== oldNotifications) {
                if (updates.notifications) {
                    await this.settings.scheduleDailyReminder();
                }
            }

            await this.save();
            this.notifyListeners('update', this.settings);

            return this.settings;
        } catch (error) {
            console.error('Failed to update settings:', error);
            throw error;
        }
    }

    // Reset to default settings
    async resetToDefaults() {
        try {
            this.settings = Settings.getDefaults();
            await this.save();
            this.settings.applyTheme();
            this.notifyListeners('reset', this.settings);
            return this.settings;
        } catch (error) {
            console.error('Failed to reset settings:', error);
            throw error;
        }
    }

    // Save settings to storage
    async save() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.settings.toJSON()));
            return true;
        } catch (error) {
            console.error('Failed to save settings:', error);
            return false;
        }
    }

    // Export settings
    exportSettings() {
        return {
            settings: this.settings.toJSON(),
            exportedAt: new Date().toISOString(),
            version: '2.0.0'
        };
    }

    // Import settings
    async importSettings(data) {
        try {
            if (!data || !data.settings) {
                throw new Error('Invalid settings data');
            }

            const imported = Settings.fromJSON(data.settings);
            
            // Validate imported settings
            const validation = imported.validate();
            if (!validation.valid) {
                throw new Error(`Invalid settings: ${validation.errors.join(', ')}`);
            }

            this.settings = imported;
            await this.save();
            this.settings.applyTheme();
            
            if (this.settings.notifications) {
                await this.settings.scheduleDailyReminder();
            }

            this.notifyListeners('import', this.settings);
            return this.settings;
        } catch (error) {
            console.error('Failed to import settings:', error);
            throw error;
        }
    }

    // Get theme
    getTheme() {
        return this.settings ? this.settings.theme : 'light';
    }

    // Toggle theme
    async toggleTheme() {
        const newTheme = this.settings.theme === 'light' ? 'dark' : 'light';
        return await this.updateSettings({ theme: newTheme });
    }

    // Check if sound is enabled
    isSoundEnabled() {
        return this.settings ? this.settings.sound : true;
    }

    // Check if notifications are enabled
    areNotificationsEnabled() {
        return this.settings ? this.settings.notifications : false;
    }

    // Get quick add value
    getQuickAddValue() {
        return this.settings ? this.settings.quickAddValue : 10;
    }

    // Check if auto-save is enabled
    isAutoSaveEnabled() {
        return this.settings ? this.settings.autoSave : true;
    }

    // Add event listener
    addEventListener(callback) {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    // Notify listeners
    notifyListeners(event, data) {
        this.listeners.forEach(callback => {
            try {
                callback({ event, data });
            } catch (error) {
                console.error('Error in settings listener:', error);
            }
        });
    }

    // Get statistics about settings usage
    getStatistics() {
        if (!this.settings) return null;

        const createdDate = new Date(this.settings.createdAt);
        const updatedDate = new Date(this.settings.updatedAt);
        const now = new Date();
        const daysSinceCreated = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));
        const daysSinceUpdated = Math.floor((now - updatedDate) / (1000 * 60 * 60 * 24));

        return {
            daysSinceCreated,
            daysSinceUpdated,
            currentTheme: this.settings.theme,
            notificationsEnabled: this.settings.notifications,
            soundEnabled: this.settings.sound,
            autoSaveEnabled: this.settings.autoSave
        };
    }
}

// Singleton instance
let instance = null;

export function getSettingsService() {
    if (!instance) {
        instance = new SettingsService();
    }
    return instance;
}
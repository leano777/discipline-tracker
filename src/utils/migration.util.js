/**
 * Data Migration Utility
 * Handles migration from v1/v2 to the new modular structure
 * Ensures backward compatibility with existing localStorage data
 */

import { Discipline } from '../models/discipline.model.js';
import { DailyProgress } from '../models/progress.model.js';
import { getDisciplineService } from '../services/discipline.service.js';
import { getProgressService } from '../services/progress.service.js';

export class DataMigration {
    constructor() {
        this.version = '2.0.0';
        this.migrationKey = 'migration_version';
    }

    /**
     * Check if migration is needed
     */
    async needsMigration() {
        const currentVersion = localStorage.getItem(this.migrationKey);
        
        // Check if old data exists
        const hasOldDisciplines = localStorage.getItem('disciplines') !== null;
        const hasOldProgress = this.hasOldProgressData();
        
        return !currentVersion || currentVersion < this.version || hasOldDisciplines || hasOldProgress;
    }

    /**
     * Check if old progress data exists
     */
    hasOldProgressData() {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('day_') && !key.endsWith('_v2')) {
                const data = localStorage.getItem(key);
                try {
                    const parsed = JSON.parse(data);
                    // Check if it's old format (direct discipline data)
                    if (!parsed.date && !parsed.disciplines) {
                        return true;
                    }
                } catch {
                    return false;
                }
            }
        }
        return false;
    }

    /**
     * Run the migration
     */
    async migrate() {
        console.log('🔄 Starting data migration...');
        
        try {
            // Backup existing data first
            await this.backupData();
            
            // Migrate disciplines
            await this.migrateDisciplines();
            
            // Migrate progress data
            await this.migrateProgress();
            
            // Migrate settings
            await this.migrateSettings();
            
            // Mark migration as complete
            localStorage.setItem(this.migrationKey, this.version);
            
            console.log('✅ Data migration completed successfully');
            
            return {
                success: true,
                version: this.version
            };
        } catch (error) {
            console.error('❌ Migration failed:', error);
            
            // Attempt to restore from backup
            await this.restoreFromBackup();
            
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Backup all existing data
     */
    async backupData() {
        const backup = {
            timestamp: new Date().toISOString(),
            version: this.version,
            data: {}
        };
        
        // Backup all localStorage data
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && !key.startsWith('backup_')) {
                backup.data[key] = localStorage.getItem(key);
            }
        }
        
        // Store backup
        localStorage.setItem(`backup_${Date.now()}`, JSON.stringify(backup));
        
        // Keep only last 3 backups
        this.cleanupOldBackups();
        
        console.log('📦 Data backed up successfully');
    }

    /**
     * Clean up old backups, keeping only the last 3
     */
    cleanupOldBackups() {
        const backupKeys = [];
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('backup_')) {
                backupKeys.push(key);
            }
        }
        
        // Sort by timestamp (newer first)
        backupKeys.sort().reverse();
        
        // Remove old backups
        if (backupKeys.length > 3) {
            backupKeys.slice(3).forEach(key => {
                localStorage.removeItem(key);
            });
        }
    }

    /**
     * Restore from the latest backup
     */
    async restoreFromBackup() {
        const backupKeys = [];
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('backup_')) {
                backupKeys.push(key);
            }
        }
        
        if (backupKeys.length === 0) {
            console.error('No backup found to restore');
            return false;
        }
        
        // Get the latest backup
        backupKeys.sort().reverse();
        const latestBackup = localStorage.getItem(backupKeys[0]);
        
        if (latestBackup) {
            try {
                const backup = JSON.parse(latestBackup);
                
                // Clear current data
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && !key.startsWith('backup_')) {
                        keysToRemove.push(key);
                    }
                }
                keysToRemove.forEach(key => localStorage.removeItem(key));
                
                // Restore backup data
                Object.keys(backup.data).forEach(key => {
                    localStorage.setItem(key, backup.data[key]);
                });
                
                console.log('✅ Data restored from backup');
                return true;
            } catch (error) {
                console.error('Failed to restore backup:', error);
                return false;
            }
        }
        
        return false;
    }

    /**
     * Migrate disciplines from v1/v2 format
     */
    async migrateDisciplines() {
        const disciplineService = getDisciplineService();
        
        // Check for existing disciplines
        const oldDisciplines = localStorage.getItem('disciplines');
        
        if (oldDisciplines) {
            try {
                const data = JSON.parse(oldDisciplines);
                
                if (Array.isArray(data)) {
                    const migratedDisciplines = data.map(d => {
                        // Handle old format
                        if (typeof d === 'object' && d.name) {
                            return new Discipline({
                                id: d.id || d.name.toLowerCase().replace(/\s+/g, ''),
                                name: d.name,
                                target: d.target || 50,
                                icon: d.icon || '💪',
                                category: d.category || 'exercise',
                                isActive: d.isActive !== undefined ? d.isActive : true
                            });
                        }
                        return Discipline.fromJSON(d);
                    });
                    
                    // Import migrated disciplines
                    await disciplineService.import(
                        migratedDisciplines.map(d => d.toJSON()),
                        true // Overwrite
                    );
                    
                    console.log(`✅ Migrated ${migratedDisciplines.length} disciplines`);
                }
            } catch (error) {
                console.error('Error migrating disciplines:', error);
                throw error;
            }
        }
    }

    /**
     * Migrate progress data from v1/v2 format
     */
    async migrateProgress() {
        const progressService = getProgressService();
        let migratedCount = 0;
        
        // Find all day_ keys
        const dayKeys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('day_') && !key.endsWith('_v2')) {
                dayKeys.push(key);
            }
        }
        
        for (const key of dayKeys) {
            try {
                const data = localStorage.getItem(key);
                const dateKey = key.replace('day_', '');
                
                if (data) {
                    const parsed = JSON.parse(data);
                    
                    // Check if it's old format or new format
                    let progressData;
                    
                    if (parsed.date && parsed.disciplines) {
                        // Already in new format
                        progressData = parsed;
                    } else {
                        // Old format - direct discipline data
                        progressData = {
                            date: dateKey,
                            disciplines: parsed,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };
                    }
                    
                    // Create progress instance
                    const progress = DailyProgress.fromJSON(progressData);
                    
                    // Save in new format
                    localStorage.setItem(`${key}_v2`, JSON.stringify(progress.toJSON()));
                    
                    migratedCount++;
                }
            } catch (error) {
                console.error(`Error migrating ${key}:`, error);
            }
        }
        
        if (migratedCount > 0) {
            console.log(`✅ Migrated ${migratedCount} days of progress data`);
        }
    }

    /**
     * Migrate settings and preferences
     */
    async migrateSettings() {
        // Migrate theme preference
        const theme = localStorage.getItem('theme');
        if (theme) {
            localStorage.setItem('settings_theme', theme);
        }
        
        // Migrate sync ID if exists
        const syncId = localStorage.getItem('syncId');
        if (syncId) {
            localStorage.setItem('settings_syncId', syncId);
        }
        
        console.log('✅ Settings migrated');
    }

    /**
     * Validate migrated data
     */
    async validateMigration() {
        const disciplineService = getDisciplineService();
        const progressService = getProgressService();
        
        try {
            // Initialize services
            await disciplineService.init();
            await progressService.init();
            
            // Check disciplines
            const disciplines = disciplineService.getAll();
            console.log(`✓ ${disciplines.length} disciplines loaded`);
            
            // Check today's progress
            const today = progressService.getToday();
            console.log(`✓ Today's progress loaded: ${today.date}`);
            
            // Check streaks
            const streaks = await progressService.loadStreaks();
            console.log(`✓ ${streaks.size} streaks loaded`);
            
            return {
                valid: true,
                disciplines: disciplines.length,
                streaks: streaks.size
            };
        } catch (error) {
            console.error('Validation failed:', error);
            return {
                valid: false,
                error: error.message
            };
        }
    }

    /**
     * Export all data for debugging
     */
    async exportDebugData() {
        const data = {
            version: this.version,
            timestamp: new Date().toISOString(),
            localStorage: {},
            services: {}
        };
        
        // Export localStorage
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key) {
                data.localStorage[key] = localStorage.getItem(key);
            }
        }
        
        // Export service data
        try {
            const disciplineService = getDisciplineService();
            const progressService = getProgressService();
            
            await disciplineService.init();
            await progressService.init();
            
            data.services.disciplines = disciplineService.export();
            data.services.progress = await progressService.export();
        } catch (error) {
            data.services.error = error.message;
        }
        
        return data;
    }
}

// Singleton instance
let migrationInstance = null;

/**
 * Get or create the migration instance
 */
export function getDataMigration() {
    if (!migrationInstance) {
        migrationInstance = new DataMigration();
    }
    return migrationInstance;
}

/**
 * Auto-run migration on import
 */
export async function autoMigrate() {
    const migration = getDataMigration();
    
    if (await migration.needsMigration()) {
        console.log('📋 Migration needed, starting automatic migration...');
        const result = await migration.migrate();
        
        if (result.success) {
            const validation = await migration.validateMigration();
            if (validation.valid) {
                console.log('✅ Migration and validation successful');
                return true;
            } else {
                console.error('❌ Migration validation failed:', validation.error);
                return false;
            }
        } else {
            console.error('❌ Migration failed:', result.error);
            return false;
        }
    }
    
    console.log('✅ No migration needed');
    return true;
}
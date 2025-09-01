/**
 * Discipline Service
 * Manages CRUD operations for disciplines
 */

import { Discipline, DEFAULT_DISCIPLINES } from '../models/discipline.model.js';

export class DisciplineService {
    constructor(storageKey = 'disciplines') {
        this.storageKey = storageKey;
        this.disciplines = [];
        this.listeners = new Set();
    }

    /**
     * Initialize the service and load disciplines
     */
    async init() {
        try {
            await this.loadDisciplines();
            
            // If no disciplines exist, initialize with defaults
            if (this.disciplines.length === 0) {
                await this.initializeDefaults();
            }
            
            return true;
        } catch (error) {
            console.error('Failed to initialize DisciplineService:', error);
            throw error;
        }
    }

    /**
     * Load disciplines from storage
     */
    async loadDisciplines() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            
            if (stored) {
                const data = JSON.parse(stored);
                
                // Handle both old and new format
                if (Array.isArray(data)) {
                    this.disciplines = data.map(d => {
                        // Check if it's old format or new format
                        if (d instanceof Discipline) {
                            return d;
                        }
                        return Discipline.fromJSON(d);
                    });
                } else {
                    this.disciplines = [];
                }
            }
            
            return this.disciplines;
        } catch (error) {
            console.error('Error loading disciplines:', error);
            this.disciplines = [];
            return this.disciplines;
        }
    }

    /**
     * Save disciplines to storage
     */
    async saveDisciplines() {
        try {
            const data = this.disciplines.map(d => d.toJSON());
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            this.notifyListeners('save');
            return true;
        } catch (error) {
            console.error('Error saving disciplines:', error);
            return false;
        }
    }

    /**
     * Initialize with default disciplines
     */
    async initializeDefaults() {
        this.disciplines = DEFAULT_DISCIPLINES.map(d => d.clone());
        await this.saveDisciplines();
        this.notifyListeners('init');
    }

    /**
     * Get all disciplines
     */
    getAll(includeInactive = false) {
        if (includeInactive) {
            return [...this.disciplines];
        }
        return this.disciplines.filter(d => d.isActive);
    }

    /**
     * Get discipline by ID
     */
    getById(id) {
        return this.disciplines.find(d => d.id === id);
    }

    /**
     * Get disciplines by category
     */
    getByCategory(category) {
        return this.disciplines.filter(d => d.category === category && d.isActive);
    }

    /**
     * Add a new discipline
     */
    async add(disciplineData) {
        try {
            const discipline = new Discipline(disciplineData);
            
            // Validate
            const validation = discipline.validate();
            if (!validation.isValid) {
                throw new Error(validation.errors.join(', '));
            }
            
            // Check for duplicate ID
            if (this.getById(discipline.id)) {
                throw new Error(`Discipline with ID ${discipline.id} already exists`);
            }
            
            this.disciplines.push(discipline);
            await this.saveDisciplines();
            this.notifyListeners('add', discipline);
            
            return discipline;
        } catch (error) {
            console.error('Error adding discipline:', error);
            throw error;
        }
    }

    /**
     * Update an existing discipline
     */
    async update(id, updates) {
        try {
            const discipline = this.getById(id);
            
            if (!discipline) {
                throw new Error(`Discipline with ID ${id} not found`);
            }
            
            discipline.update(updates);
            
            // Validate
            const validation = discipline.validate();
            if (!validation.isValid) {
                throw new Error(validation.errors.join(', '));
            }
            
            await this.saveDisciplines();
            this.notifyListeners('update', discipline);
            
            return discipline;
        } catch (error) {
            console.error('Error updating discipline:', error);
            throw error;
        }
    }

    /**
     * Delete a discipline
     */
    async delete(id) {
        try {
            const index = this.disciplines.findIndex(d => d.id === id);
            
            if (index === -1) {
                throw new Error(`Discipline with ID ${id} not found`);
            }
            
            const deleted = this.disciplines.splice(index, 1)[0];
            await this.saveDisciplines();
            this.notifyListeners('delete', deleted);
            
            return true;
        } catch (error) {
            console.error('Error deleting discipline:', error);
            throw error;
        }
    }

    /**
     * Soft delete (deactivate) a discipline
     */
    async deactivate(id) {
        return this.update(id, { isActive: false });
    }

    /**
     * Reactivate a discipline
     */
    async activate(id) {
        return this.update(id, { isActive: true });
    }

    /**
     * Reorder disciplines
     */
    async reorder(orderedIds) {
        try {
            const reordered = [];
            
            for (const id of orderedIds) {
                const discipline = this.getById(id);
                if (discipline) {
                    reordered.push(discipline);
                }
            }
            
            // Add any disciplines not in the ordered list at the end
            this.disciplines.forEach(d => {
                if (!orderedIds.includes(d.id)) {
                    reordered.push(d);
                }
            });
            
            this.disciplines = reordered;
            await this.saveDisciplines();
            this.notifyListeners('reorder');
            
            return this.disciplines;
        } catch (error) {
            console.error('Error reordering disciplines:', error);
            throw error;
        }
    }

    /**
     * Get categories
     */
    getCategories() {
        const categories = new Set();
        this.disciplines.forEach(d => {
            if (d.category) {
                categories.add(d.category);
            }
        });
        return Array.from(categories);
    }

    /**
     * Import disciplines
     */
    async import(disciplinesData, overwrite = false) {
        try {
            if (overwrite) {
                this.disciplines = [];
            }
            
            for (const data of disciplinesData) {
                const discipline = Discipline.fromJSON(data);
                
                // Skip if already exists and not overwriting
                if (!overwrite && this.getById(discipline.id)) {
                    continue;
                }
                
                // Validate
                const validation = discipline.validate();
                if (validation.isValid) {
                    if (overwrite) {
                        // Remove existing if overwriting
                        const existingIndex = this.disciplines.findIndex(d => d.id === discipline.id);
                        if (existingIndex !== -1) {
                            this.disciplines.splice(existingIndex, 1);
                        }
                    }
                    this.disciplines.push(discipline);
                }
            }
            
            await this.saveDisciplines();
            this.notifyListeners('import');
            
            return this.disciplines;
        } catch (error) {
            console.error('Error importing disciplines:', error);
            throw error;
        }
    }

    /**
     * Export disciplines
     */
    export() {
        return this.disciplines.map(d => d.toJSON());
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
                callback({ action, data, disciplines: this.getAll() });
            } catch (error) {
                console.error('Error in discipline listener:', error);
            }
        });
    }

    /**
     * Clear all disciplines
     */
    async clear() {
        this.disciplines = [];
        await this.saveDisciplines();
        this.notifyListeners('clear');
    }

    /**
     * Get statistics about disciplines
     */
    getStatistics() {
        return {
            total: this.disciplines.length,
            active: this.disciplines.filter(d => d.isActive).length,
            inactive: this.disciplines.filter(d => !d.isActive).length,
            categories: this.getCategories().length,
            byCategory: this.getCategories().reduce((acc, cat) => {
                acc[cat] = this.disciplines.filter(d => d.category === cat).length;
                return acc;
            }, {})
        };
    }
}

// Singleton instance
let disciplineServiceInstance = null;

/**
 * Get or create the singleton instance
 */
export function getDisciplineService() {
    if (!disciplineServiceInstance) {
        disciplineServiceInstance = new DisciplineService();
    }
    return disciplineServiceInstance;
}
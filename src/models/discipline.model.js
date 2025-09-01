/**
 * Discipline Model
 * Represents a discipline/habit that the user wants to track
 */

export class Discipline {
    constructor(data = {}) {
        this.id = data.id || this.generateId(data.name);
        this.name = data.name || '';
        this.target = data.target || 50;
        this.icon = data.icon || '💪';
        this.category = data.category || 'general';
        this.color = data.color || '#00ff88';
        this.isActive = data.isActive !== undefined ? data.isActive : true;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
        this.unit = data.unit || 'reps'; // reps, minutes, times, etc.
        this.description = data.description || '';
    }

    /**
     * Generate a unique ID from the discipline name
     */
    generateId(name) {
        if (!name) return `discipline_${Date.now()}`;
        return name.toLowerCase().replace(/\s+/g, '');
    }

    /**
     * Validate the discipline data
     */
    validate() {
        const errors = [];
        
        if (!this.name || this.name.trim() === '') {
            errors.push('Discipline name is required');
        }
        
        if (this.target <= 0) {
            errors.push('Target must be greater than 0');
        }
        
        if (!this.icon || this.icon.trim() === '') {
            errors.push('Icon is required');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Convert to plain object for storage
     */
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            target: this.target,
            icon: this.icon,
            category: this.category,
            color: this.color,
            isActive: this.isActive,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            unit: this.unit,
            description: this.description
        };
    }

    /**
     * Create a Discipline instance from plain object
     */
    static fromJSON(json) {
        return new Discipline(json);
    }

    /**
     * Clone the discipline
     */
    clone() {
        return new Discipline(this.toJSON());
    }

    /**
     * Update discipline properties
     */
    update(updates) {
        const allowedUpdates = ['name', 'target', 'icon', 'category', 'color', 'isActive', 'unit', 'description'];
        
        Object.keys(updates).forEach(key => {
            if (allowedUpdates.includes(key)) {
                this[key] = updates[key];
            }
        });
        
        this.updatedAt = new Date().toISOString();
        return this;
    }
}

/**
 * Default disciplines for new users
 */
export const DEFAULT_DISCIPLINES = [
    new Discipline({
        id: 'pushups',
        name: 'Push-ups',
        target: 50,
        icon: '💪',
        category: 'exercise',
        unit: 'reps'
    }),
    new Discipline({
        id: 'situps',
        name: 'Sit-ups',
        target: 50,
        icon: '🏋️',
        category: 'exercise',
        unit: 'reps'
    }),
    new Discipline({
        id: 'pullups',
        name: 'Pull-ups',
        target: 10,
        icon: '🤸',
        category: 'exercise',
        unit: 'reps'
    }),
    new Discipline({
        id: 'squats',
        name: 'Squats',
        target: 50,
        icon: '🦵',
        category: 'exercise',
        unit: 'reps'
    })
];
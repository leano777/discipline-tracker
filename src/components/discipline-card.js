/**
 * Discipline Card Component
 * A reusable Web Component for displaying and interacting with a single discipline
 */

export class DisciplineCard extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        
        // Component state
        this.discipline = null;
        this.currentValue = 0;
        this.targetValue = 0;
        
        // Bind methods
        this.handleClick = this.handleClick.bind(this);
        this.render = this.render.bind(this);
    }

    // Observed attributes
    static get observedAttributes() {
        return ['discipline-id', 'current', 'target', 'completed'];
    }

    // Component styles
    get styles() {
        return `
            <style>
                :host {
                    display: block;
                    height: 100%;
                }

                .card {
                    background: var(--card-bg, #fff);
                    border-radius: 12px;
                    padding: 1.25rem;
                    border: 2px solid var(--border-color, #e9ecef);
                    cursor: pointer;
                    transition: all 0.3s ease;
                    text-align: center;
                    position: relative;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                }

                .card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                    border-color: var(--primary-color, #007bff);
                }

                .card:active {
                    transform: scale(0.98);
                }

                .card.completed {
                    background: linear-gradient(135deg, 
                        var(--success-bg-start, #28a74510), 
                        var(--success-bg-end, #20c99710));
                    border-color: var(--success-color, #28a745);
                }

                .icon {
                    font-size: 2rem;
                    margin-bottom: 0.75rem;
                    line-height: 1;
                }

                .name {
                    font-size: 0.875rem;
                    color: var(--text-secondary, #6c757d);
                    margin-bottom: 0.5rem;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    font-weight: 600;
                }

                .count {
                    font-size: 2rem;
                    font-weight: 700;
                    color: var(--text-primary, #212529);
                    line-height: 1;
                }

                .target {
                    font-size: 0.875rem;
                    color: var(--text-secondary, #6c757d);
                    margin-top: 0.25rem;
                }

                .progress {
                    width: 100%;
                    height: 6px;
                    background: var(--progress-bg, #e9ecef);
                    border-radius: 3px;
                    margin-top: 0.75rem;
                    overflow: hidden;
                }

                .progress-bar {
                    height: 100%;
                    background: linear-gradient(90deg, 
                        var(--primary-color, #007bff), 
                        var(--primary-dark, #0056b3));
                    transition: width 0.5s ease;
                }

                .card.completed .progress-bar {
                    background: linear-gradient(90deg, 
                        var(--success-color, #28a745), 
                        var(--success-dark, #20c997));
                }

                .badge {
                    position: absolute;
                    top: 0.5rem;
                    right: 0.5rem;
                    background: var(--success-color, #28a745);
                    color: white;
                    border-radius: 50%;
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    opacity: 0;
                    transform: scale(0);
                    transition: all 0.3s ease;
                }

                .card.completed .badge {
                    opacity: 1;
                    transform: scale(1);
                }

                /* Dark theme support */
                :host([theme="dark"]) .card {
                    background: var(--card-bg-dark, #2d2d2d);
                    border-color: var(--border-color-dark, #444);
                }

                :host([theme="dark"]) .count {
                    color: var(--text-primary-dark, #fff);
                }

                :host([theme="dark"]) .card.completed {
                    background: linear-gradient(135deg, #51cf6610, #339af010);
                    border-color: #51cf66;
                }

                /* Loading state */
                :host([loading]) .card {
                    opacity: 0.6;
                    pointer-events: none;
                }

                @keyframes pulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                    100% { transform: scale(1); }
                }

                .card.pulse {
                    animation: pulse 0.3s ease;
                }
            </style>
        `;
    }

    // Component template
    get template() {
        const percent = this.targetValue > 0 
            ? Math.min((this.currentValue / this.targetValue) * 100, 100) 
            : 0;
        const isCompleted = this.currentValue >= this.targetValue;

        return `
            ${this.styles}
            <div class="card ${isCompleted ? 'completed' : ''}">
                <div class="badge">✓</div>
                <div class="icon">${this.discipline?.icon || '💪'}</div>
                <div class="name">${this.discipline?.name || 'Discipline'}</div>
                <div class="count">${this.currentValue}</div>
                <div class="target">of ${this.targetValue}</div>
                <div class="progress">
                    <div class="progress-bar" style="width: ${percent}%"></div>
                </div>
            </div>
        `;
    }

    // Lifecycle callbacks
    connectedCallback() {
        this.render();
        this.addEventListener('click', this.handleClick);
        
        // Apply theme if set
        const theme = document.documentElement.getAttribute('data-theme');
        if (theme) {
            this.setAttribute('theme', theme);
        }
    }

    disconnectedCallback() {
        this.removeEventListener('click', this.handleClick);
    }

    attributeChangedCallback(name, oldValue, newValue) {
        switch(name) {
            case 'current':
                this.currentValue = parseInt(newValue) || 0;
                break;
            case 'target':
                this.targetValue = parseInt(newValue) || 0;
                break;
        }
        
        if (oldValue !== newValue && this.shadowRoot) {
            this.render();
        }
    }

    // Set discipline data
    setDiscipline(discipline) {
        this.discipline = discipline;
        this.render();
    }

    // Update progress
    updateProgress(current, target) {
        this.currentValue = current;
        this.targetValue = target || this.targetValue;
        this.setAttribute('current', current);
        this.setAttribute('target', target || this.targetValue);
        
        // Add pulse animation
        const card = this.shadowRoot.querySelector('.card');
        if (card) {
            card.classList.add('pulse');
            setTimeout(() => card.classList.remove('pulse'), 300);
        }
    }

    // Handle click event
    handleClick(event) {
        event.preventDefault();
        
        // Dispatch custom event
        const customEvent = new CustomEvent('discipline-click', {
            detail: {
                disciplineId: this.discipline?.id,
                disciplineName: this.discipline?.name,
                currentValue: this.currentValue,
                targetValue: this.targetValue
            },
            bubbles: true,
            composed: true
        });
        
        this.dispatchEvent(customEvent);
    }

    // Render component
    render() {
        if (this.shadowRoot) {
            this.shadowRoot.innerHTML = this.template;
        }
    }

    // Public methods
    setLoading(loading) {
        if (loading) {
            this.setAttribute('loading', '');
        } else {
            this.removeAttribute('loading');
        }
    }

    isCompleted() {
        return this.currentValue >= this.targetValue;
    }

    getProgress() {
        return {
            current: this.currentValue,
            target: this.targetValue,
            percent: this.targetValue > 0 
                ? Math.min((this.currentValue / this.targetValue) * 100, 100) 
                : 0,
            completed: this.isCompleted()
        };
    }
}

// Register the custom element
customElements.define('discipline-card', DisciplineCard);
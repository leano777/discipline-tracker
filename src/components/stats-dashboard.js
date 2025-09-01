/**
 * Stats Dashboard Component
 * Displays statistics and progress metrics
 */

export class StatsDashboard extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        
        // Component state
        this.stats = {
            completion: 0,
            streak: 0,
            totalReps: 0,
            disciplinesCompleted: 0,
            totalDisciplines: 0
        };
        
        this.render = this.render.bind(this);
    }

    // Component styles
    get styles() {
        return `
            <style>
                :host {
                    display: block;
                }

                .dashboard {
                    background: var(--card-bg, #fff);
                    border-radius: 12px;
                    padding: 1.5rem;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
                }

                .title {
                    font-size: 1.25rem;
                    font-weight: 600;
                    margin-bottom: 1rem;
                    color: var(--text-primary, #212529);
                }

                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 1rem;
                }

                .stat-card {
                    padding: 1rem;
                    background: var(--stat-bg, #f8f9fa);
                    border-radius: 8px;
                    text-align: center;
                    transition: transform 0.2s ease;
                }

                .stat-card:hover {
                    transform: translateY(-2px);
                }

                .stat-value {
                    font-size: 2rem;
                    font-weight: 700;
                    color: var(--primary-color, #007bff);
                    line-height: 1;
                    margin-bottom: 0.5rem;
                }

                .stat-label {
                    font-size: 0.75rem;
                    color: var(--text-secondary, #6c757d);
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    font-weight: 600;
                }

                .stat-card.success .stat-value {
                    color: var(--success-color, #28a745);
                }

                .stat-card.warning .stat-value {
                    color: var(--warning-color, #ffc107);
                }

                .stat-card.danger .stat-value {
                    color: var(--danger-color, #dc3545);
                }

                /* Progress Ring */
                .progress-ring {
                    position: relative;
                    width: 120px;
                    height: 120px;
                    margin: 0 auto 1rem;
                }

                .progress-ring svg {
                    transform: rotate(-90deg);
                }

                .progress-ring-bg {
                    fill: none;
                    stroke: var(--progress-bg, #e9ecef);
                    stroke-width: 8;
                }

                .progress-ring-fill {
                    fill: none;
                    stroke: var(--primary-color, #007bff);
                    stroke-width: 8;
                    stroke-linecap: round;
                    transition: stroke-dashoffset 0.5s ease;
                }

                .progress-text {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: var(--text-primary, #212529);
                }

                /* Trend indicators */
                .trend {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.25rem;
                    font-size: 0.75rem;
                    margin-top: 0.25rem;
                }

                .trend.up {
                    color: var(--success-color, #28a745);
                }

                .trend.down {
                    color: var(--danger-color, #dc3545);
                }

                .trend-icon {
                    font-size: 0.875rem;
                }

                /* Dark theme support */
                :host([theme="dark"]) .dashboard {
                    background: var(--card-bg-dark, #2d2d2d);
                }

                :host([theme="dark"]) .title,
                :host([theme="dark"]) .progress-text {
                    color: var(--text-primary-dark, #fff);
                }

                :host([theme="dark"]) .stat-card {
                    background: var(--stat-bg-dark, #333);
                }

                /* Animations */
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .stat-card {
                    animation: fadeIn 0.3s ease;
                }

                .stat-card:nth-child(1) { animation-delay: 0.1s; }
                .stat-card:nth-child(2) { animation-delay: 0.2s; }
                .stat-card:nth-child(3) { animation-delay: 0.3s; }
                .stat-card:nth-child(4) { animation-delay: 0.4s; }

                /* Loading state */
                :host([loading]) .stat-value {
                    opacity: 0.5;
                }

                .skeleton {
                    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                    background-size: 200% 100%;
                    animation: loading 1.5s infinite;
                }

                @keyframes loading {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }

                /* Responsive */
                @media (max-width: 480px) {
                    .stats-grid {
                        grid-template-columns: 1fr;
                    }
                }
            </style>
        `;
    }

    // Component template
    get template() {
        const circumference = 2 * Math.PI * 50;
        const offset = circumference - (this.stats.completion / 100) * circumference;

        return `
            ${this.styles}
            <div class="dashboard">
                <h2 class="title">Today's Statistics</h2>
                
                <div class="progress-ring">
                    <svg width="120" height="120">
                        <circle class="progress-ring-bg" cx="60" cy="60" r="50"></circle>
                        <circle class="progress-ring-fill" 
                                cx="60" cy="60" r="50"
                                stroke-dasharray="${circumference}"
                                stroke-dashoffset="${offset}">
                        </circle>
                    </svg>
                    <div class="progress-text">${this.stats.completion}%</div>
                </div>

                <div class="stats-grid">
                    <div class="stat-card ${this.getStreakClass()}">
                        <div class="stat-value">${this.stats.streak}</div>
                        <div class="stat-label">Day Streak</div>
                        ${this.getTrendIndicator('streak')}
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-value">${this.stats.totalReps}</div>
                        <div class="stat-label">Total Reps</div>
                        ${this.getTrendIndicator('reps')}
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-value">
                            ${this.stats.disciplinesCompleted}/${this.stats.totalDisciplines}
                        </div>
                        <div class="stat-label">Completed</div>
                    </div>
                    
                    <div class="stat-card ${this.getTimeClass()}">
                        <div class="stat-value">${this.getTimeOfDay()}</div>
                        <div class="stat-label">Best Time</div>
                    </div>
                </div>
            </div>
        `;
    }

    // Lifecycle callbacks
    connectedCallback() {
        this.render();
        
        // Apply theme if set
        const theme = document.documentElement.getAttribute('data-theme');
        if (theme) {
            this.setAttribute('theme', theme);
        }

        // Listen for theme changes
        this.themeObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'data-theme') {
                    const newTheme = document.documentElement.getAttribute('data-theme');
                    this.setAttribute('theme', newTheme || '');
                }
            });
        });

        this.themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme']
        });
    }

    disconnectedCallback() {
        if (this.themeObserver) {
            this.themeObserver.disconnect();
        }
    }

    // Update statistics
    updateStats(stats) {
        this.stats = { ...this.stats, ...stats };
        this.render();
        
        // Animate the update
        this.animateValues();
    }

    // Animate value changes
    animateValues() {
        const cards = this.shadowRoot.querySelectorAll('.stat-card');
        cards.forEach((card, index) => {
            card.style.animation = 'none';
            setTimeout(() => {
                card.style.animation = `fadeIn 0.3s ease ${index * 0.1}s`;
            }, 10);
        });
    }

    // Get streak class based on value
    getStreakClass() {
        if (this.stats.streak >= 30) return 'success';
        if (this.stats.streak >= 7) return 'warning';
        return '';
    }

    // Get time class
    getTimeClass() {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return 'success'; // Morning
        if (hour >= 12 && hour < 17) return 'warning'; // Afternoon
        return ''; // Evening
    }

    // Get time of day
    getTimeOfDay() {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return '🌅';
        if (hour >= 12 && hour < 17) return '☀️';
        if (hour >= 17 && hour < 21) return '🌆';
        return '🌙';
    }

    // Get trend indicator
    getTrendIndicator(type) {
        // This would compare with previous data
        // For now, return empty
        return '';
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

    getStats() {
        return this.stats;
    }
}

// Register the custom element
customElements.define('stats-dashboard', StatsDashboard);
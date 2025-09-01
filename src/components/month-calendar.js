/**
 * Month Calendar Component
 * Displays a monthly view with completion status for each day
 */

export class MonthCalendar extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        
        // Component state
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        this.progressData = new Map();
        
        // Bind methods
        this.render = this.render.bind(this);
        this.handleDayClick = this.handleDayClick.bind(this);
    }

    // Component styles
    get styles() {
        return `
            <style>
                :host {
                    display: block;
                }

                .calendar {
                    background: var(--card-bg, #fff);
                    border-radius: 12px;
                    padding: 1.5rem;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
                }

                .calendar-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1rem;
                }

                .month-title {
                    font-size: 1.125rem;
                    font-weight: 600;
                    color: var(--text-primary, #212529);
                }

                .nav-buttons {
                    display: flex;
                    gap: 0.5rem;
                }

                .nav-btn {
                    width: 32px;
                    height: 32px;
                    border: none;
                    background: var(--btn-bg, #f8f9fa);
                    color: var(--text-primary, #212529);
                    border-radius: 6px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s ease;
                    font-size: 1rem;
                }

                .nav-btn:hover {
                    background: var(--primary-color, #007bff);
                    color: white;
                    transform: scale(1.1);
                }

                .nav-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .calendar-grid {
                    display: grid;
                    grid-template-columns: repeat(7, 1fr);
                    gap: 0.5rem;
                }

                .day-header {
                    text-align: center;
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: var(--text-secondary, #6c757d);
                    text-transform: uppercase;
                    padding: 0.5rem 0;
                }

                .day {
                    aspect-ratio: 1;
                    background: var(--day-bg, #f8f9fa);
                    border-radius: 8px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.875rem;
                    position: relative;
                    border: 2px solid transparent;
                    transition: all 0.2s ease;
                    cursor: pointer;
                }

                .day:hover {
                    transform: scale(1.05);
                    border-color: var(--primary-color, #007bff);
                    z-index: 1;
                }

                .day.empty {
                    background: transparent;
                    cursor: default;
                }

                .day.empty:hover {
                    transform: none;
                    border-color: transparent;
                }

                .day.today {
                    border-color: var(--primary-color, #007bff);
                    font-weight: 700;
                }

                .day.completed {
                    background: linear-gradient(135deg, 
                        var(--success-color, #28a745), 
                        var(--success-dark, #20c997));
                    color: white;
                }

                .day.partial {
                    background: linear-gradient(135deg, 
                        var(--warning-color, #ffc107), 
                        var(--warning-dark, #fd7e14));
                    color: white;
                }

                .day.future {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .day.future:hover {
                    transform: none;
                    border-color: transparent;
                }

                .day-number {
                    font-size: 0.875rem;
                    font-weight: 600;
                    line-height: 1;
                }

                .day-percent {
                    font-size: 0.625rem;
                    margin-top: 0.25rem;
                    opacity: 0.9;
                }

                .tooltip {
                    position: absolute;
                    bottom: 100%;
                    left: 50%;
                    transform: translateX(-50%);
                    background: var(--tooltip-bg, rgba(0, 0, 0, 0.9));
                    color: white;
                    padding: 0.5rem;
                    border-radius: 6px;
                    font-size: 0.75rem;
                    white-space: nowrap;
                    pointer-events: none;
                    opacity: 0;
                    transition: opacity 0.2s ease;
                    z-index: 10;
                    margin-bottom: 0.5rem;
                }

                .day:hover .tooltip {
                    opacity: 1;
                }

                .legend {
                    display: flex;
                    gap: 1rem;
                    margin-top: 1rem;
                    padding-top: 1rem;
                    border-top: 1px solid var(--border-color, #e9ecef);
                    font-size: 0.75rem;
                }

                .legend-item {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .legend-color {
                    width: 16px;
                    height: 16px;
                    border-radius: 4px;
                }

                .legend-color.completed {
                    background: linear-gradient(135deg, #28a745, #20c997);
                }

                .legend-color.partial {
                    background: linear-gradient(135deg, #ffc107, #fd7e14);
                }

                .legend-color.none {
                    background: #f8f9fa;
                }

                /* Dark theme support */
                :host([theme="dark"]) .calendar {
                    background: var(--card-bg-dark, #2d2d2d);
                }

                :host([theme="dark"]) .month-title,
                :host([theme="dark"]) .day-number {
                    color: var(--text-primary-dark, #fff);
                }

                :host([theme="dark"]) .nav-btn {
                    background: var(--btn-bg-dark, #333);
                    color: var(--text-primary-dark, #fff);
                }

                :host([theme="dark"]) .day {
                    background: var(--day-bg-dark, #333);
                }

                :host([theme="dark"]) .day.empty {
                    background: transparent;
                }

                /* Animations */
                @keyframes slideIn {
                    from { 
                        opacity: 0; 
                        transform: translateY(10px); 
                    }
                    to { 
                        opacity: 1; 
                        transform: translateY(0); 
                    }
                }

                .day {
                    animation: slideIn 0.3s ease;
                }

                /* Loading state */
                :host([loading]) .calendar-grid {
                    opacity: 0.5;
                    pointer-events: none;
                }

                /* Responsive */
                @media (max-width: 480px) {
                    .calendar {
                        padding: 1rem;
                    }

                    .calendar-grid {
                        gap: 0.25rem;
                    }

                    .day {
                        font-size: 0.75rem;
                    }
                }
            </style>
        `;
    }

    // Component template
    get template() {
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                           'July', 'August', 'September', 'October', 'November', 'December'];
        const monthName = monthNames[this.currentMonth];

        return `
            ${this.styles}
            <div class="calendar">
                <div class="calendar-header">
                    <h3 class="month-title">${monthName} ${this.currentYear}</h3>
                    <div class="nav-buttons">
                        <button class="nav-btn" onclick="this.getRootNode().host.previousMonth()">
                            ◀
                        </button>
                        <button class="nav-btn" onclick="this.getRootNode().host.nextMonth()">
                            ▶
                        </button>
                    </div>
                </div>
                
                <div class="calendar-grid">
                    ${this.renderDayHeaders()}
                    ${this.renderDays()}
                </div>
                
                <div class="legend">
                    <div class="legend-item">
                        <div class="legend-color completed"></div>
                        <span>Completed (100%)</span>
                    </div>
                    <div class="legend-item">
                        <div class="legend-color partial"></div>
                        <span>Partial (1-99%)</span>
                    </div>
                    <div class="legend-item">
                        <div class="legend-color none"></div>
                        <span>No Progress</span>
                    </div>
                </div>
            </div>
        `;
    }

    // Render day headers
    renderDayHeaders() {
        const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        return days.map(day => `
            <div class="day-header">${day}</div>
        `).join('');
    }

    // Render calendar days
    renderDays() {
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const today = new Date();
        const todayDate = today.getDate();
        const isCurrentMonth = today.getMonth() === this.currentMonth && 
                              today.getFullYear() === this.currentYear;
        
        let html = '';
        
        // Add empty cells for padding
        for (let i = 0; i < firstDay.getDay(); i++) {
            html += '<div class="day empty"></div>';
        }
        
        // Add days
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const dateKey = this.getDateKey(day);
            const progress = this.progressData.get(dateKey) || 0;
            const isToday = isCurrentMonth && day === todayDate;
            const isFuture = this.isFutureDate(day);
            
            let dayClass = 'day';
            if (isToday) dayClass += ' today';
            if (isFuture) dayClass += ' future';
            if (progress >= 100) dayClass += ' completed';
            else if (progress > 0) dayClass += ' partial';
            
            html += `
                <div class="${dayClass}" data-date="${dateKey}">
                    <div class="day-number">${day}</div>
                    ${progress > 0 ? `<div class="day-percent">${Math.round(progress)}%</div>` : ''}
                    <div class="tooltip">${this.getTooltipText(day, progress)}</div>
                </div>
            `;
        }
        
        return html;
    }

    // Get date key
    getDateKey(day) {
        return `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    // Check if date is in future
    isFutureDate(day) {
        const today = new Date();
        const date = new Date(this.currentYear, this.currentMonth, day);
        return date > today;
    }

    // Get tooltip text
    getTooltipText(day, progress) {
        const date = new Date(this.currentYear, this.currentMonth, day);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        return `${dayName}, ${date.toLocaleDateString()} - ${Math.round(progress)}%`;
    }

    // Lifecycle callbacks
    connectedCallback() {
        this.render();
        
        // Apply theme if set
        const theme = document.documentElement.getAttribute('data-theme');
        if (theme) {
            this.setAttribute('theme', theme);
        }

        // Add event delegation for day clicks
        this.shadowRoot.addEventListener('click', this.handleDayClick);
    }

    disconnectedCallback() {
        this.shadowRoot.removeEventListener('click', this.handleDayClick);
    }

    // Handle day click
    handleDayClick(event) {
        const day = event.target.closest('.day');
        if (day && !day.classList.contains('empty') && !day.classList.contains('future')) {
            const date = day.dataset.date;
            
            const customEvent = new CustomEvent('day-selected', {
                detail: { date },
                bubbles: true,
                composed: true
            });
            
            this.dispatchEvent(customEvent);
        }
    }

    // Navigation methods
    previousMonth() {
        if (this.currentMonth === 0) {
            this.currentMonth = 11;
            this.currentYear--;
        } else {
            this.currentMonth--;
        }
        this.render();
    }

    nextMonth() {
        if (this.currentMonth === 11) {
            this.currentMonth = 0;
            this.currentYear++;
        } else {
            this.currentMonth++;
        }
        this.render();
    }

    // Update progress data
    setProgressData(progressMap) {
        this.progressData = progressMap;
        this.render();
    }

    // Add single day progress
    updateDayProgress(date, progress) {
        this.progressData.set(date, progress);
        this.render();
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

    getCurrentMonth() {
        return {
            month: this.currentMonth,
            year: this.currentYear
        };
    }

    setMonth(month, year) {
        this.currentMonth = month;
        this.currentYear = year;
        this.render();
    }
}

// Register the custom element
customElements.define('month-calendar', MonthCalendar);
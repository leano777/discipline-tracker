/**
 * Settings Panel Component
 * Manages discipline settings and application preferences
 */

export class SettingsPanel extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        
        // Component state
        this.disciplines = [];
        this.settings = {
            theme: 'light',
            notifications: false,
            sound: true
        };
        
        // Bind methods
        this.render = this.render.bind(this);
        this.handleSave = this.handleSave.bind(this);
        this.handleReset = this.handleReset.bind(this);
        this.handleImport = this.handleImport.bind(this);
        this.handleExport = this.handleExport.bind(this);
    }

    // Component styles
    get styles() {
        return `
            <style>
                :host {
                    display: block;
                }

                .settings-panel {
                    background: var(--card-bg, #fff);
                    border-radius: 12px;
                    padding: 1.5rem;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
                }

                .title {
                    font-size: 1.25rem;
                    font-weight: 600;
                    margin-bottom: 1.5rem;
                    color: var(--text-primary, #212529);
                }

                .section {
                    margin-bottom: 2rem;
                }

                .section-title {
                    font-size: 1rem;
                    font-weight: 600;
                    color: var(--text-primary, #212529);
                    margin-bottom: 1rem;
                    padding-bottom: 0.5rem;
                    border-bottom: 1px solid var(--border-color, #e9ecef);
                }

                .discipline-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .discipline-item {
                    display: grid;
                    grid-template-columns: 40px 1fr auto auto;
                    gap: 1rem;
                    align-items: center;
                    padding: 0.75rem;
                    background: var(--item-bg, #f8f9fa);
                    border-radius: 8px;
                    transition: background 0.2s ease;
                }

                .discipline-item:hover {
                    background: var(--item-hover-bg, #e9ecef);
                }

                .discipline-icon {
                    font-size: 1.5rem;
                    text-align: center;
                }

                .discipline-name {
                    font-weight: 500;
                    color: var(--text-primary, #212529);
                }

                .target-input {
                    width: 80px;
                    padding: 0.5rem;
                    border: 1px solid var(--border-color, #dee2e6);
                    border-radius: 6px;
                    font-size: 0.875rem;
                    text-align: center;
                    background: var(--input-bg, #fff);
                    color: var(--text-primary, #212529);
                }

                .target-input:focus {
                    outline: none;
                    border-color: var(--primary-color, #007bff);
                    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
                }

                .unit-label {
                    font-size: 0.875rem;
                    color: var(--text-secondary, #6c757d);
                }

                .toggle-switch {
                    position: relative;
                    width: 48px;
                    height: 24px;
                }

                .toggle-switch input {
                    opacity: 0;
                    width: 0;
                    height: 0;
                }

                .toggle-slider {
                    position: absolute;
                    cursor: pointer;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: var(--toggle-bg, #ccc);
                    transition: 0.3s;
                    border-radius: 24px;
                }

                .toggle-slider:before {
                    position: absolute;
                    content: "";
                    height: 18px;
                    width: 18px;
                    left: 3px;
                    bottom: 3px;
                    background: white;
                    transition: 0.3s;
                    border-radius: 50%;
                }

                input:checked + .toggle-slider {
                    background: var(--primary-color, #007bff);
                }

                input:checked + .toggle-slider:before {
                    transform: translateX(24px);
                }

                .app-settings {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .setting-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 0.75rem;
                    background: var(--item-bg, #f8f9fa);
                    border-radius: 8px;
                }

                .setting-label {
                    font-weight: 500;
                    color: var(--text-primary, #212529);
                }

                .button-group {
                    display: flex;
                    gap: 0.75rem;
                    margin-top: 1.5rem;
                }

                .btn {
                    padding: 0.75rem 1.5rem;
                    border: none;
                    border-radius: 8px;
                    font-size: 0.875rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .btn-primary {
                    background: var(--primary-color, #007bff);
                    color: white;
                }

                .btn-primary:hover {
                    background: var(--primary-dark, #0056b3);
                    transform: translateY(-1px);
                }

                .btn-secondary {
                    background: var(--secondary-bg, #6c757d);
                    color: white;
                }

                .btn-secondary:hover {
                    background: var(--secondary-dark, #5a6268);
                    transform: translateY(-1px);
                }

                .btn-danger {
                    background: var(--danger-color, #dc3545);
                    color: white;
                }

                .btn-danger:hover {
                    background: var(--danger-dark, #c82333);
                    transform: translateY(-1px);
                }

                .import-export {
                    display: flex;
                    gap: 0.75rem;
                }

                .file-input {
                    display: none;
                }

                /* Dark theme support */
                :host([theme="dark"]) .settings-panel {
                    background: var(--card-bg-dark, #2d2d2d);
                }

                :host([theme="dark"]) .title,
                :host([theme="dark"]) .section-title,
                :host([theme="dark"]) .discipline-name,
                :host([theme="dark"]) .setting-label {
                    color: var(--text-primary-dark, #fff);
                }

                :host([theme="dark"]) .discipline-item,
                :host([theme="dark"]) .setting-row {
                    background: var(--item-bg-dark, #333);
                }

                :host([theme="dark"]) .discipline-item:hover,
                :host([theme="dark"]) .setting-row:hover {
                    background: var(--item-hover-bg-dark, #404040);
                }

                :host([theme="dark"]) .target-input {
                    background: var(--input-bg-dark, #404040);
                    color: var(--text-primary-dark, #fff);
                    border-color: var(--border-color-dark, #555);
                }

                /* Animations */
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .discipline-item {
                    animation: fadeIn 0.3s ease;
                }

                /* Loading state */
                :host([loading]) .settings-panel {
                    opacity: 0.6;
                    pointer-events: none;
                }

                /* Success/Error messages */
                .message {
                    padding: 0.75rem;
                    border-radius: 6px;
                    margin-bottom: 1rem;
                    font-size: 0.875rem;
                    display: none;
                }

                .message.show {
                    display: block;
                    animation: fadeIn 0.3s ease;
                }

                .message.success {
                    background: var(--success-bg, #d4edda);
                    color: var(--success-text, #155724);
                    border: 1px solid var(--success-border, #c3e6cb);
                }

                .message.error {
                    background: var(--error-bg, #f8d7da);
                    color: var(--error-text, #721c24);
                    border: 1px solid var(--error-border, #f5c6cb);
                }

                /* Responsive */
                @media (max-width: 480px) {
                    .settings-panel {
                        padding: 1rem;
                    }

                    .discipline-item {
                        grid-template-columns: 32px 1fr;
                        grid-template-rows: auto auto;
                    }

                    .target-input,
                    .unit-label {
                        grid-column: 2;
                    }

                    .button-group {
                        flex-direction: column;
                    }

                    .btn {
                        width: 100%;
                    }
                }
            </style>
        `;
    }

    // Component template
    get template() {
        return `
            ${this.styles}
            <div class="settings-panel">
                <h2 class="title">⚙️ Settings</h2>
                
                <div class="message" id="message"></div>

                <div class="section">
                    <h3 class="section-title">Discipline Targets</h3>
                    <div class="discipline-list">
                        ${this.renderDisciplines()}
                    </div>
                </div>

                <div class="section">
                    <h3 class="section-title">App Settings</h3>
                    <div class="app-settings">
                        <div class="setting-row">
                            <span class="setting-label">Dark Theme</span>
                            <label class="toggle-switch">
                                <input type="checkbox" id="theme-toggle" 
                                       ${this.settings.theme === 'dark' ? 'checked' : ''}>
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                        <div class="setting-row">
                            <span class="setting-label">Notifications</span>
                            <label class="toggle-switch">
                                <input type="checkbox" id="notifications-toggle"
                                       ${this.settings.notifications ? 'checked' : ''}>
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                        <div class="setting-row">
                            <span class="setting-label">Sound Effects</span>
                            <label class="toggle-switch">
                                <input type="checkbox" id="sound-toggle"
                                       ${this.settings.sound ? 'checked' : ''}>
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="section">
                    <h3 class="section-title">Data Management</h3>
                    <div class="import-export">
                        <input type="file" id="import-file" class="file-input" accept=".json">
                        <button class="btn btn-secondary" onclick="this.getRootNode().getElementById('import-file').click()">
                            📥 Import Data
                        </button>
                        <button class="btn btn-secondary" id="export-btn">
                            📤 Export Data
                        </button>
                        <button class="btn btn-danger" id="reset-btn">
                            🔄 Reset All
                        </button>
                    </div>
                </div>

                <div class="button-group">
                    <button class="btn btn-primary" id="save-btn">
                        💾 Save Changes
                    </button>
                </div>
            </div>
        `;
    }

    // Render disciplines
    renderDisciplines() {
        return this.disciplines.map(d => `
            <div class="discipline-item" data-id="${d.id}">
                <div class="discipline-icon">${d.icon}</div>
                <div class="discipline-name">${d.name}</div>
                <input type="number" 
                       class="target-input" 
                       value="${d.target}" 
                       min="1" 
                       data-discipline-id="${d.id}">
                <span class="unit-label">${d.unit || 'reps'}</span>
            </div>
        `).join('');
    }

    // Lifecycle callbacks
    connectedCallback() {
        this.render();
        
        // Apply theme if set
        const theme = document.documentElement.getAttribute('data-theme');
        if (theme) {
            this.setAttribute('theme', theme);
        }

        // Add event listeners
        this.setupEventListeners();
    }

    // Setup event listeners
    setupEventListeners() {
        const root = this.shadowRoot;
        
        // Save button
        root.getElementById('save-btn').addEventListener('click', this.handleSave);
        
        // Reset button
        root.getElementById('reset-btn').addEventListener('click', this.handleReset);
        
        // Export button
        root.getElementById('export-btn').addEventListener('click', this.handleExport);
        
        // Import file
        root.getElementById('import-file').addEventListener('change', this.handleImport);
        
        // Theme toggle
        root.getElementById('theme-toggle').addEventListener('change', (e) => {
            this.settings.theme = e.target.checked ? 'dark' : 'light';
            this.dispatchEvent(new CustomEvent('theme-change', {
                detail: { theme: this.settings.theme },
                bubbles: true,
                composed: true
            }));
        });
        
        // Notifications toggle
        root.getElementById('notifications-toggle').addEventListener('change', (e) => {
            this.settings.notifications = e.target.checked;
        });
        
        // Sound toggle
        root.getElementById('sound-toggle').addEventListener('change', (e) => {
            this.settings.sound = e.target.checked;
        });
    }

    // Handle save
    handleSave() {
        const root = this.shadowRoot;
        const updates = [];
        
        // Collect target updates
        root.querySelectorAll('.target-input').forEach(input => {
            const id = input.dataset.disciplineId;
            const value = parseInt(input.value) || 0;
            
            if (value > 0) {
                updates.push({ id, target: value });
            }
        });
        
        // Dispatch save event
        this.dispatchEvent(new CustomEvent('settings-save', {
            detail: {
                disciplines: updates,
                settings: this.settings
            },
            bubbles: true,
            composed: true
        }));
        
        // Show success message
        this.showMessage('Settings saved successfully!', 'success');
    }

    // Handle reset
    handleReset() {
        if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
            this.dispatchEvent(new CustomEvent('data-reset', {
                bubbles: true,
                composed: true
            }));
            
            this.showMessage('All data has been reset.', 'success');
        }
    }

    // Handle export
    handleExport() {
        this.dispatchEvent(new CustomEvent('data-export', {
            bubbles: true,
            composed: true
        }));
    }

    // Handle import
    handleImport(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                this.dispatchEvent(new CustomEvent('data-import', {
                    detail: { data },
                    bubbles: true,
                    composed: true
                }));
                
                this.showMessage('Data imported successfully!', 'success');
            } catch (error) {
                this.showMessage('Failed to import data. Invalid file format.', 'error');
            }
        };
        
        reader.readAsText(file);
    }

    // Show message
    showMessage(text, type) {
        const message = this.shadowRoot.getElementById('message');
        message.textContent = text;
        message.className = `message ${type} show`;
        
        setTimeout(() => {
            message.classList.remove('show');
        }, 3000);
    }

    // Update disciplines
    setDisciplines(disciplines) {
        this.disciplines = disciplines;
        this.render();
        this.setupEventListeners();
    }

    // Update settings
    setSettings(settings) {
        this.settings = { ...this.settings, ...settings };
        this.render();
        this.setupEventListeners();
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
}

// Register the custom element
customElements.define('settings-panel', SettingsPanel);
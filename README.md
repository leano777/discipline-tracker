# Daily Discipline Tracker

A modern, Progressive Web App (PWA) for tracking daily disciplines and building lasting habits. Built with Web Components, ES6 modules, and a focus on offline-first functionality.

## 🚀 Features

- **📱 Progressive Web App**: Install on any device, works offline
- **🎯 Discipline Tracking**: Track multiple daily disciplines with customizable targets
- **📊 Statistics Dashboard**: Visual progress tracking with streaks and completion rates
- **📅 Calendar View**: Monthly overview of your progress
- **🌓 Dark/Light Theme**: Automatic theme switching with manual override
- **💾 Data Persistence**: Local storage with automatic backups
- **📤 Import/Export**: Backup and restore your data
- **⚡ Offline First**: Full functionality without internet connection
- **🔄 Data Migration**: Automatic migration from older versions

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript with Web Components
- **Architecture**: Component-based with Shadow DOM
- **Styling**: CSS-in-JS within Web Components
- **Data Layer**: Service-oriented architecture with models
- **Storage**: LocalStorage with migration utilities
- **PWA**: Service Worker with advanced caching strategies
- **Build Tool**: Vite (optional for development)

## 📁 Project Structure

```
discipline-tracker/
├── src/
│   ├── components/          # Web Components
│   │   ├── discipline-card.js
│   │   ├── stats-dashboard.js
│   │   ├── month-calendar.js
│   │   └── settings-panel.js
│   ├── models/              # Data models
│   │   ├── discipline.model.js
│   │   ├── progress.model.js
│   │   └── settings.model.js
│   ├── services/            # Business logic
│   │   ├── discipline.service.js
│   │   ├── progress.service.js
│   │   └── settings.service.js
│   ├── utils/               # Utilities
│   │   └── migration.util.js
│   └── app.js              # Main application
├── index.html              # Entry point
├── manifest.json           # PWA manifest
├── service-worker.js       # Service worker
├── package.json            # Dependencies
└── README.md              # Documentation
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/discipline-tracker.git
cd discipline-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:8080
```

### Generate PWA Icons

1. Open `generate-icons.html` in your browser
2. Click "Download" for each icon
3. Save all icons in the `icons/` folder

## 📱 Installing as PWA

### Desktop (Chrome/Edge)
1. Visit the app in your browser
2. Click the install icon in the address bar
3. Or click the custom "Install App" button

### Mobile (Android)
1. Visit the app in Chrome
2. Tap the menu (3 dots)
3. Select "Add to Home Screen"

### iOS
1. Visit the app in Safari
2. Tap the share button
3. Select "Add to Home Screen"

## 🎯 Default Disciplines

The app comes with 10 pre-configured disciplines:

1. **Push-ups** (50 reps)
2. **Plank** (60 seconds)
3. **Meditation** (10 minutes)
4. **Reading** (30 minutes)
5. **Water** (8 glasses)
6. **Walk** (30 minutes)
7. **Journal** (10 minutes)
8. **Coding** (60 minutes)
9. **No Social Media** (1 day)
10. **Sleep** (8 hours)

All targets can be customized in the Settings panel.

## 💾 Data Management

### Local Storage
- All data is stored locally in your browser
- Automatic saving after each action
- No external servers or databases required

### Backup & Restore
1. Go to Settings
2. Click "Export Data" to download a backup
3. Click "Import Data" to restore from a backup file

### Data Migration
- Automatic migration from older versions
- Preserves all historical data
- Backward compatible with v1 and v2 formats

## 🔧 Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
```

### Development Mode
```bash
npm run dev
```

## 🎨 Customization

### Adding New Disciplines
1. Go to Settings
2. Modify discipline targets
3. Changes are saved automatically

### Theme Customization
- Light/Dark themes available
- Automatic theme based on system preference
- Manual override in Settings

## 🔒 Privacy

- **100% Private**: All data stored locally
- **No Tracking**: No analytics or telemetry
- **No Accounts**: No sign-up required
- **Offline First**: Works without internet

## 📈 Features Roadmap

- [ ] Cloud sync (optional)
- [ ] Multiple user profiles
- [ ] Advanced analytics
- [ ] Social sharing (optional)
- [ ] Custom discipline categories
- [ ] Reminder notifications
- [ ] Achievement badges
- [ ] Data visualization charts

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with modern web standards
- Inspired by habit tracking methodologies
- Designed for simplicity and effectiveness

## 📧 Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Built with 💪 for daily discipline and continuous improvement**
/**
 * Service Worker for Daily Discipline Tracker
 * Provides offline support and caching strategy
 */

const CACHE_NAME = 'discipline-tracker-v1.0.0';
const RUNTIME_CACHE = 'runtime-cache-v1';

// Assets to cache on install
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/src/app.js',
    '/src/models/discipline.model.js',
    '/src/models/progress.model.js',
    '/src/models/settings.model.js',
    '/src/services/discipline.service.js',
    '/src/services/progress.service.js',
    '/src/services/settings.service.js',
    '/src/components/discipline-card.js',
    '/src/components/stats-dashboard.js',
    '/src/components/month-calendar.js',
    '/src/components/settings-panel.js',
    '/src/utils/migration.util.js'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('[Service Worker] Installation complete');
                // Force the new service worker to activate
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('[Service Worker] Installation failed:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((cacheName) => {
                            // Delete old cache versions
                            return cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE;
                        })
                        .map((cacheName) => {
                            console.log('[Service Worker] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        })
                );
            })
            .then(() => {
                console.log('[Service Worker] Activation complete');
                // Take control of all pages immediately
                return self.clients.claim();
            })
    );
});

// Fetch event - serve from cache with network fallback
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip chrome extension requests
    if (url.protocol === 'chrome-extension:') {
        return;
    }
    
    // Handle navigation requests (HTML pages)
    if (request.mode === 'navigate') {
        event.respondWith(
            caches.match('/index.html')
                .then((response) => {
                    return response || fetch(request);
                })
                .catch(() => {
                    // Return offline page if available
                    return caches.match('/offline.html');
                })
        );
        return;
    }
    
    // For API requests, use network-first strategy
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // Clone the response before caching
                    const responseToCache = response.clone();
                    
                    caches.open(RUNTIME_CACHE)
                        .then((cache) => {
                            cache.put(request, responseToCache);
                        });
                    
                    return response;
                })
                .catch(() => {
                    // Fallback to cache if network fails
                    return caches.match(request);
                })
        );
        return;
    }
    
    // For static assets, use cache-first strategy
    event.respondWith(
        caches.match(request)
            .then((cachedResponse) => {
                if (cachedResponse) {
                    // Return cached version
                    return cachedResponse;
                }
                
                // Fetch from network
                return fetch(request)
                    .then((response) => {
                        // Check if valid response
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        
                        // Clone the response
                        const responseToCache = response.clone();
                        
                        // Cache the fetched response
                        caches.open(RUNTIME_CACHE)
                            .then((cache) => {
                                cache.put(request, responseToCache);
                            });
                        
                        return response;
                    });
            })
            .catch((error) => {
                console.error('[Service Worker] Fetch failed:', error);
                
                // Return a custom offline response for images
                if (request.destination === 'image') {
                    return new Response(
                        '<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#999">Offline</text></svg>',
                        { headers: { 'Content-Type': 'image/svg+xml' } }
                    );
                }
            })
    );
});

// Handle messages from clients
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        console.log('[Service Worker] Skip waiting');
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        console.log('[Service Worker] Clearing cache');
        event.waitUntil(
            caches.keys()
                .then((cacheNames) => {
                    return Promise.all(
                        cacheNames.map((cacheName) => {
                            return caches.delete(cacheName);
                        })
                    );
                })
                .then(() => {
                    return self.clients.matchAll();
                })
                .then((clients) => {
                    clients.forEach((client) => {
                        client.postMessage({
                            type: 'CACHE_CLEARED',
                            message: 'All caches have been cleared'
                        });
                    });
                })
        );
    }
});

// Background sync for offline data
self.addEventListener('sync', (event) => {
    console.log('[Service Worker] Background sync:', event.tag);
    
    if (event.tag === 'sync-progress') {
        event.waitUntil(
            syncProgressData()
                .then(() => {
                    console.log('[Service Worker] Progress synced successfully');
                })
                .catch((error) => {
                    console.error('[Service Worker] Sync failed:', error);
                })
        );
    }
});

// Helper function to sync progress data
async function syncProgressData() {
    // Get all clients
    const clients = await self.clients.matchAll();
    
    // Send sync request to all clients
    clients.forEach((client) => {
        client.postMessage({
            type: 'SYNC_PROGRESS',
            message: 'Syncing progress data...'
        });
    });
    
    // In a real app, this would sync with a backend API
    // For now, just return a resolved promise
    return Promise.resolve();
}

// Push notifications
self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push received');
    
    let notification = {
        title: 'Daily Discipline Reminder',
        body: 'Time to track your progress!',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
        vibrate: [200, 100, 200],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'track',
                title: 'Track Progress',
                icon: '/icons/check.png'
            },
            {
                action: 'dismiss',
                title: 'Dismiss',
                icon: '/icons/close.png'
            }
        ]
    };
    
    if (event.data) {
        try {
            const data = event.data.json();
            notification = Object.assign(notification, data);
        } catch (e) {
            notification.body = event.data.text();
        }
    }
    
    event.waitUntil(
        self.registration.showNotification(notification.title, notification)
    );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
    console.log('[Service Worker] Notification clicked:', event.action);
    
    event.notification.close();
    
    if (event.action === 'track') {
        event.waitUntil(
            clients.openWindow('/?action=track')
        );
    } else {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Periodic background sync (for reminders)
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'daily-reminder') {
        console.log('[Service Worker] Daily reminder triggered');
        
        event.waitUntil(
            self.registration.showNotification('Daily Discipline Reminder', {
                body: "Don't forget to track your disciplines today!",
                icon: '/icons/icon-192x192.png',
                badge: '/icons/badge-72x72.png',
                tag: 'daily-reminder',
                requireInteraction: true
            })
        );
    }
});

console.log('[Service Worker] Loaded');
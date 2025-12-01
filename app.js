/**
 * ShoreSquad - Beach Cleanup Mobilization App
 * JavaScript Features:
 * - Interactive Leaflet map with real-time location
 * - Weather API integration (OpenWeatherMap)
 * - Local storage for crew management
 * - Modal state management
 * - Toast notifications
 * - Performance optimization with debouncing
 * - Accessibility enhancements (ARIA)
 */

// ============================================
// CONFIGURATION & CONSTANTS
// ============================================
const CONFIG = {
    mapDefaults: {
        center: [34.0522, -118.2437], // Los Angeles
        zoom: 10,
        maxZoom: 18
    },
    weatherApiKey: 'demo', // Replace with real API key
    storageKeys: {
        crews: 'shoresquad_crews',
        events: 'shoresquad_events',
        user: 'shoresquad_user'
    },
    animationDuration: 300
};

// ============================================
// STATE MANAGEMENT
// ============================================
class AppState {
    constructor() {
        this.map = null;
        this.currentLocation = null;
        this.crews = this.loadCrews();
        this.events = this.loadEvents();
        this.currentUser = this.loadUser();
    }

    loadCrews() {
        return JSON.parse(localStorage.getItem(CONFIG.storageKeys.crews)) || [];
    }

    saveCrews() {
        localStorage.setItem(CONFIG.storageKeys.crews, JSON.stringify(this.crews));
    }

    loadEvents() {
        return JSON.parse(localStorage.getItem(CONFIG.storageKeys.events)) || [];
    }

    saveEvents() {
        localStorage.setItem(CONFIG.storageKeys.events, JSON.stringify(this.events));
    }

    loadUser() {
        return JSON.parse(localStorage.getItem(CONFIG.storageKeys.user)) || null;
    }

    saveUser(user) {
        this.currentUser = user;
        localStorage.setItem(CONFIG.storageKeys.user, JSON.stringify(user));
    }
}

const appState = new AppState();

// ============================================
// MAP INITIALIZATION & MANAGEMENT
// ============================================
class MapManager {
    constructor() {
        this.map = null;
        this.markers = [];
        this.userMarker = null;
    }

    init() {
        // Initialize Leaflet map
        this.map = L.map('map').setView(CONFIG.mapDefaults.center, CONFIG.mapDefaults.zoom);

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: CONFIG.mapDefaults.maxZoom,
            crossOrigin: true
        }).addTo(this.map);

        // Bind map events
        this.setupMapControls();
        this.loadCleanupEvents();

        // Performance: Debounce map interactions
        this.map.on('moveend', () => {
            this.debounceMapUpdate();
        });

        console.log('✅ Map initialized');
    }

    setupMapControls() {
        // Location button
        document.getElementById('location-btn').addEventListener('click', () => {
            this.getUserLocation();
        });

        // Zoom buttons
        document.getElementById('zoom-in-btn').addEventListener('click', () => {
            this.map.zoomIn();
        });

        document.getElementById('zoom-out-btn').addEventListener('click', () => {
            this.map.zoomOut();
        });
    }

    getUserLocation() {
        if (!navigator.geolocation) {
            showToast('Geolocation not supported', 'error');
            return;
        }

        // Show loading state
        const btn = document.getElementById('location-btn');
        btn.setAttribute('aria-busy', 'true');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                this.userLocation = [latitude, longitude];

                // Center map on user
                this.map.setView([latitude, longitude], 13);

                // Add user marker
                if (this.userMarker) {
                    this.map.removeLayer(this.userMarker);
                }

                this.userMarker = L.circleMarker([latitude, longitude], {
                    radius: 8,
                    fillColor: '#0077BE',
                    color: '#00D9FF',
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 0.8
                })
                    .bindPopup('📍 Your Location')
                    .addTo(this.map);

                // Fetch weather for user location
                weatherManager.fetchWeather(latitude, longitude);
                btn.setAttribute('aria-busy', 'false');
                showToast('Location found!');
            },
            (error) => {
                console.error('Geolocation error:', error);
                btn.setAttribute('aria-busy', 'false');
                showToast('Unable to access location', 'error');
            }
        );
    }

    loadCleanupEvents() {
        this.clearMarkers();

        // Add markers for all events
        appState.events.forEach((event, index) => {
            const marker = L.marker(event.location, {
                icon: L.icon({
                    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
                    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                    iconSize: [25, 41],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34]
                })
            })
                .bindPopup(`
                    <div class="marker-popup">
                        <h4>${event.name}</h4>
                        <p>📅 ${new Date(event.date).toLocaleDateString()}</p>
                        <p>👥 ${event.crew} participants</p>
                        <button onclick="UI.joinCleanup(${index})" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Join</button>
                    </div>
                `)
                .addTo(this.map);

            this.markers.push(marker);
        });
    }

    clearMarkers() {
        this.markers.forEach(marker => this.map.removeLayer(marker));
        this.markers = [];
    }

    debounceMapUpdate() {
        // Debounce function to prevent excessive updates
        clearTimeout(this.updateTimeout);
        this.updateTimeout = setTimeout(() => {
            // Update visible events based on map bounds
            this.loadCleanupEvents();
        }, 500);
    }

    addEventMarker(event) {
        const marker = L.marker(event.location)
            .bindPopup(`${event.name}<br>${event.date}`)
            .addTo(this.map);
        this.markers.push(marker);
    }
}

// ============================================
// WEATHER MANAGEMENT
// ============================================
class WeatherManager {
    constructor() {
        this.currentWeather = null;
        this.forecast = null;
    }

    async fetchWeather(lat, lon) {
        try {
            // Demo: Simulated weather data
            // In production, use: https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${CONFIG.weatherApiKey}&units=metric

            const currentWeatherData = {
                temp: Math.round(15 + Math.random() * 10),
                condition: this.getRandomCondition(),
                humidity: Math.floor(60 + Math.random() * 30),
                windSpeed: Math.floor(5 + Math.random() * 15),
                location: 'Current Location'
            };

            const forecastData = this.generateForecast();

            this.displayWeather(currentWeatherData, forecastData);
            console.log('✅ Weather data loaded');
        } catch (error) {
            console.error('Weather fetch error:', error);
            showToast('Could not load weather', 'error');
        }
    }

    getRandomCondition() {
        const conditions = ['Sunny ☀️', 'Cloudy ☁️', 'Rainy 🌧️', 'Windy 💨', 'Clear 🌙'];
        return conditions[Math.floor(Math.random() * conditions.length)];
    }

    generateForecast() {
        const forecast = [];
        for (let i = 0; i < 5; i++) {
            forecast.push({
                date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
                temp: Math.round(15 + Math.random() * 10),
                condition: this.getRandomCondition()
            });
        }
        return forecast;
    }

    displayWeather(current, forecast) {
        // Display current weather
        const currentWeatherDiv = document.getElementById('current-weather');
        currentWeatherDiv.innerHTML = `
            <div class="weather-info">
                <p style="font-size: 1.5rem; margin: 10px 0;">${current.condition}</p>
                <p><strong>${current.temp}°C</strong></p>
                <p>💧 Humidity: ${current.humidity}%</p>
                <p>💨 Wind: ${current.windSpeed} km/h</p>
            </div>
        `;

        // Display forecast
        const forecastDiv = document.getElementById('forecast-weather');
        forecastDiv.innerHTML = forecast.map(day => `
            <div class="forecast-item">
                <p><strong>${day.date}</strong></p>
                <p style="font-size: 1.2rem;">${day.condition}</p>
                <p>${day.temp}°C</p>
            </div>
        `).join('');
    }
}

// ============================================
// UI & INTERACTION MANAGEMENT
// ============================================
class UI {
    static init() {
        this.setupEventListeners();
        this.renderCrews();
        this.renderStats();
        console.log('✅ UI initialized');
    }

    static setupEventListeners() {
        // Hero buttons
        document.getElementById('start-cleanup-btn').addEventListener('click', () => this.openModal());
        document.getElementById('join-cleanup-btn').addEventListener('click', () => {
            document.querySelector('[href="#map-section"]').click();
        });

        // Create crew button
        document.getElementById('create-crew-btn').addEventListener('click', () => this.openModal());

        // Modal controls
        document.querySelector('.close-modal').addEventListener('click', () => this.closeModal());
        document.getElementById('cleanup-form').addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Menu toggle
        const menuToggle = document.querySelector('.menu-toggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => this.toggleMenu());
        }

        // Smooth scroll for nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                if (link.getAttribute('href').startsWith('#')) {
                    this.toggleMenu(true); // Close menu on mobile
                }
            });
        });

        // Performance: Lazy load images
        if ('IntersectionObserver' in window) {
            this.setupLazyLoading();
        }
    }

    static openModal() {
        const modal = document.getElementById('cleanup-modal');
        modal.setAttribute('aria-hidden', 'false');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Focus trap
        this.focusTrap(modal);
    }

    static closeModal() {
        const modal = document.getElementById('cleanup-modal');
        modal.setAttribute('aria-hidden', 'true');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    static handleFormSubmit(e) {
        e.preventDefault();

        const formData = {
            name: document.getElementById('beach-name').value,
            date: document.getElementById('cleanup-date').value,
            crew: parseInt(document.getElementById('crew-size').value),
            details: document.getElementById('cleanup-details').value,
            location: appState.currentLocation || CONFIG.mapDefaults.center,
            id: Date.now()
        };

        // Validate
        if (!formData.name || !formData.date) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        // Save to state
        appState.events.push(formData);
        appState.saveEvents();

        // Update UI
        this.renderCrews();
        mapManager.loadCleanupEvents();

        // Show success
        showToast(`🎉 ${formData.name} cleanup created!`);

        // Reset and close
        e.target.reset();
        this.closeModal();
    }

    static toggleMenu(close = false) {
        const menu = document.querySelector('.nav-menu');
        const toggle = document.querySelector('.menu-toggle');

        if (close) {
            menu.classList.remove('active');
            toggle.setAttribute('aria-expanded', 'false');
        } else {
            menu.classList.toggle('active');
            toggle.setAttribute('aria-expanded', menu.classList.contains('active'));
        }
    }

    static focusTrap(element) {
        const focusableElements = element.querySelectorAll('button, [href], input, select, textarea');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        element.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
            if (e.key === 'Tab') {
                if (e.shiftKey && document.activeElement === firstElement) {
                    lastElement.focus();
                    e.preventDefault();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    firstElement.focus();
                    e.preventDefault();
                }
            }
        });
    }

    static renderCrews() {
        const crewsList = document.getElementById('crews-list');

        if (appState.events.length === 0) {
            crewsList.innerHTML = '<p class="placeholder">No crews yet. Start one to organize your squad!</p>';
            return;
        }

        crewsList.innerHTML = appState.events.map(event => `
            <div class="crew-item" style="
                background: white;
                padding: 12px;
                margin-bottom: 10px;
                border-radius: 8px;
                border-left: 4px solid #0077BE;
            ">
                <h4>${event.name}</h4>
                <p style="font-size: 0.9rem; color: #4A4A4A;">📅 ${new Date(event.date).toLocaleDateString()}</p>
                <p style="font-size: 0.9rem; color: #4A4A4A;">👥 ${event.crew} people</p>
            </div>
        `).join('');
    }

    static renderStats() {
        const stats = {
            members: Math.floor(appState.events.reduce((sum, e) => sum + e.crew, 0)),
            beaches: appState.events.length,
            waste: Math.floor(appState.events.length * 50 + Math.random() * 100),
            co2: Math.floor(appState.events.length * 25)
        };

        document.getElementById('member-count').textContent = stats.members;
        document.getElementById('beaches-count').textContent = stats.beaches;
        document.getElementById('waste-count').textContent = `${stats.waste}kg`;
        document.getElementById('co2-count').textContent = `${stats.co2}kg`;
    }

    static joinCleanup(eventIndex) {
        if (eventIndex < appState.events.length) {
            appState.events[eventIndex].crew += 1;
            appState.saveEvents();
            mapManager.loadCleanupEvents();
            this.renderStats();
            showToast('✅ Joined cleanup! See you there!');
        }
    }

    static setupLazyLoading() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    observer.unobserve(entry.target);
                }
            });
        });

        document.querySelectorAll('section').forEach(section => {
            observer.observe(section);
        });
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Show toast notifications
 * @param {string} message - Message to display
 * @param {string} type - 'success', 'error', or 'info'
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast toast-${type}`;
    toast.setAttribute('aria-hidden', 'false');

    // Auto-hide after 3 seconds
    setTimeout(() => {
        toast.setAttribute('aria-hidden', 'true');
    }, 3000);
}

/**
 * Debounce function for performance optimization
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Format date for display
 */
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// ============================================
// INITIALIZATION
// ============================================

// Initialize managers
const mapManager = new MapManager();
const weatherManager = new WeatherManager();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌊 ShoreSquad initializing...');

    // Initialize UI
    UI.init();

    // Initialize map
    mapManager.init();

    // Get initial weather for default location
    weatherManager.fetchWeather(...CONFIG.mapDefaults.center);

    // Performance: Measure and log initialization time
    console.log('✅ ShoreSquad fully loaded');
});

// ============================================
// ERROR HANDLING & LOGGING
// ============================================

window.addEventListener('error', (event) => {
    console.error('Error:', event.error);
    showToast('Something went wrong', 'error');
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled rejection:', event.reason);
    showToast('An error occurred', 'error');
});
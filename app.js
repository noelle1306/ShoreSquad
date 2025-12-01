// ShoreSquad - Beach Cleanup App
console.log('🌊 ShoreSquad App Loaded');

// Initialize Map
function initMap() {
    const map = L.map('map').setView([34.0522, -118.2437], 10); // LA coordinates
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    // Sample cleanup events
    const events = [
        { name: 'Santa Monica Cleanup', lat: 34.0195, lng: -118.4912 },
        { name: 'Malibu Beach Clean', lat: 34.0282, lng: -118.6819 },
        { name: 'Venice Beach Sweep', lat: 33.9850, lng: -118.4695 }
    ];

    events.forEach(event => {
        L.marker([event.lat, event.lng])
            .bindPopup(`<strong>${event.name}</strong>`)
            .addTo(map);
    });
}

// Fetch Weather Data
async function fetchWeather() {
    try {
        // Placeholder for weather API integration
        const weatherWidget = document.getElementById('weather-widget');
        weatherWidget.innerHTML = '<p>Sunny ☀️ 72°F - Perfect for cleanup!</p>';
    } catch (error) {
        console.error('Weather fetch error:', error);
    }
}

// Load Events
function loadEvents() {
    const eventsList = [
        { name: 'Santa Monica Cleanup', date: 'Dec 15, 2025', crew: 12 },
        { name: 'Malibu Beach Clean', date: 'Dec 22, 2025', crew: 8 },
        { name: 'Venice Beach Sweep', date: 'Dec 29, 2025', crew: 15 }
    ];

    const eventsGrid = document.getElementById('events-list');
    eventsGrid.innerHTML = eventsList.map(event => `
        <div class="event-card">
            <h3>${event.name}</h3>
            <p>📅 ${event.date}</p>
            <p>👥 ${event.crew} people joined</p>
            <button class="cta-btn">Join Crew</button>
        </div>
    `).join('');
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    fetchWeather();
    loadEvents();
});
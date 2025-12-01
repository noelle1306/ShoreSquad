// ShoreSquad: Interactive Map & Weather
document.addEventListener("DOMContentLoaded", () => {
  // Animate intro section on load
  document.getElementById("intro").style.opacity = 0;
  setTimeout(() => {
    document.getElementById("intro").style.transition = "opacity 1s";
    document.getElementById("intro").style.opacity = 1;
  }, 300);

  // Map: Placeholder, would be replaced by interactive map library (e.g. Leaflet.js)
  const defaultBeaches = [
    { name: "Sunny Beach", lat: 40.71, lng: -74.01 },
    { name: "Wave Point", lat: 34.05, lng: -118.24 },
    { name: "Green Cove", lat: 37.77, lng: -122.41 }
  ];
  const mapDiv = document.getElementById("mapContainer");
  mapDiv.innerHTML = "<p>Loading map...</p>";
  setTimeout(() => {
    mapDiv.innerHTML = "🗺️ <strong>Beach cleanup spots will show here!</strong>";
  }, 800);

  // Fill beach select
  const beachSelect = document.getElementById("beach");
  defaultBeaches.forEach(b => {
    const opt = document.createElement("option");
    opt.value = b.name;
    opt.textContent = b.name;
    beachSelect.appendChild(opt);
  });

  // Simulated weather fetch (would use real API)
  const weatherDiv = document.getElementById("weatherInfo");
  weatherDiv.innerHTML = "<p>Loading weather forecast...</p>";
  setTimeout(() => {
    weatherDiv.innerHTML = `
      <div>
        <strong>Sunny Beach:</strong> 23°C, Clear ☀️<br/>
        <strong>Wave Point:</strong> 20°C, Partly Cloudy 🌤️<br/>
        <strong>Green Cove:</strong> 19°C, Windy 🌬️
      </div>
    `;
  }, 1200);

  // Crew management (simplified)
  const crewBtn = document.getElementById("joinCrewBtn");
  crewBtn.addEventListener("click", () => {
    alert("Crew joining coming soon!");
  });

  // Schedule cleanup form
  document.getElementById("cleanupForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const beach = beachSelect.value;
    const date = document.getElementById("date").value;
    if (beach && date) {
      localStorage.setItem("scheduledCleanup", JSON.stringify({ beach, date }));
      alert(`Cleanup scheduled at ${beach} on ${date}!`);
    }
  });

  // Accessibility: keyboard navigation for map
  mapDiv.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      alert("Map keyboard action!");
    }
  });

  // Crews: load from localStorage
  function renderCrews() {
    const crews = JSON.parse(localStorage.getItem("crews") || "[]");
    const list = document.getElementById("crewList");
    list.innerHTML = crews.length
      ? crews.map(c => `<div>${c.name} (${c.members} members)</div>`).join("")
      : "<p>No crews yet.</p>";
  }
  renderCrews();
});
// ============================================================
// public/js/map.js — Single Listing Map (Show Page)
// ============================================================
// Renders an interactive Mapbox map on the listing detail page.
// Shows a single pin at the listing’s coordinates with a popup
// displaying the title and location.
//
// Depends on global variables set in show.ejs:
//   - mapToken:    Mapbox access token
//   - coordinates: [longitude, latitude] array from listing.geometry
//   - listing:     the full listing object (JSON)
// ============================================================

// Set the Mapbox access token (passed from the server via EJS)
mapboxgl.accessToken = mapToken;

// Create the map instance, centered on the listing’s coordinates
const map = new mapboxgl.Map({
    container: "map",                        // HTML element ID to render the map into
    style: "mapbox://styles/mapbox/streets-v12", // Map style (street view)
    center: coordinates,                     // Center map on [lng, lat]
    zoom: 9                                  // Zoom level (9 = city-level)
});

// Create a custom marker element using Font Awesome
const markerEl = document.createElement("div");
markerEl.innerHTML = '<i class="fa-solid fa-location-dot" style="font-size: 2rem; color: #FF385C;"></i>';

// Add the marker to the map at the listing’s coordinates
// with a popup that shows the listing title and location
new mapboxgl.Marker(markerEl)
    .setLngLat(coordinates)
    .setPopup(
        new mapboxgl.Popup({ offset: 25 })
            .setHTML(`<h6>${listing.title}</h6><p>${listing.location}, ${listing.country}</p>`)
    )
    .addTo(map);

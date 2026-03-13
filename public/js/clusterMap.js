// ============================================================
// public/js/clusterMap.js — Cluster Map (Index Page)
// ============================================================
// Renders an interactive Mapbox map on the listings index page.
// Features:
//   - Converts all listings to GeoJSON format
//   - Clusters nearby listings into circle markers
//   - Click a cluster → zoom in to see individual listings
//   - Click an individual pin → see a popup with image, title,
//     price, and a "View listing" link
//   - Auto-fits the map bounds to show all listings
//   - Toggle button to collapse/expand the map
//
// Depends on global variables set in index.ejs:
//   - mapToken:  Mapbox access token
//   - listings:  array of all listing objects (JSON)
// ============================================================

// --- Convert Listings to GeoJSON FeatureCollection ---
// Mapbox requires GeoJSON format for data-driven layers.
// Filter out any listings that don't have valid coordinates.
const geojson = {
    type: "FeatureCollection",
    features: listings
        .filter(l => l.geometry && l.geometry.coordinates)  // Skip listings without coordinates
        .map(l => ({
            type: "Feature",
            properties: {                   // Properties accessible in popups & map expressions
                id: l._id,
                title: l.title,
                price: l.price,
                location: l.location,
                country: l.country,
                image: l.image.url
            },
            geometry: l.geometry            // GeoJSON Point with [lng, lat]
        }))
};

// --- Initialize the Cluster Map ---
// Centered on India by default; auto-adjusts to fit all listings below.
const clusterMap = new mapboxgl.Map({
    container: "cluster-map",                              // HTML element ID
    style: "mapbox://styles/mapbox/light-v11",             // Light map style
    center: [78.9629, 20.5937],                            // Default center: India
    zoom: 3                                                // Continental zoom level
});

// Add zoom in/out controls to the top-right corner
clusterMap.addControl(new mapboxgl.NavigationControl(), "top-right");

// --- Add Map Layers When Map Finishes Loading ---
clusterMap.on("load", () => {

    // Add the GeoJSON data as a clustered source
    clusterMap.addSource("listings", {
        type: "geojson",
        data: geojson,
        cluster: true,              // Enable clustering
        clusterMaxZoom: 14,         // Stop clustering at zoom 14 (individual pins visible)
        clusterRadius: 50           // Cluster points within 50px of each other
    });

    // --- Layer 1: Cluster Circles ---
    // Colored circles representing groups of nearby listings.
    // Color and size change based on the number of listings in the cluster.
    clusterMap.addLayer({
        id: "clusters",
        type: "circle",
        source: "listings",
        filter: ["has", "point_count"],     // Only show features that are clusters
        paint: {
            "circle-color": [               // Color steps: light → dark as count increases
                "step", ["get", "point_count"],
                "#FF385C", 5,               // < 5 points → Airbnb pink
                "#E31C5F", 10,              // 5–10 points → darker pink
                "#D70466"                   // > 10 points → deep magenta
            ],
            "circle-radius": [              // Size steps: bigger clusters = bigger circles
                "step", ["get", "point_count"],
                18, 5, 24, 10, 30
            ],
            "circle-stroke-width": 3,
            "circle-stroke-color": "#fff"   // White border around clusters
        }
    });

    // --- Layer 2: Cluster Count Labels ---
    // Shows the number of listings inside each cluster circle.
    clusterMap.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "listings",
        filter: ["has", "point_count"],     // Only on cluster features
        layout: {
            "text-field": ["get", "point_count_abbreviated"],  // e.g., "5", "12", "1.2k"
            "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
            "text-size": 13
        },
        paint: { "text-color": "#ffffff" }  // White text on pink background
    });

    // --- Layer 3: Individual (Unclustered) Point Markers ---
    // Small circles for individual listings that aren't part of a cluster.
    clusterMap.addLayer({
        id: "unclustered-point",
        type: "circle",
        source: "listings",
        filter: ["!", ["has", "point_count"]],  // Only non-cluster features
        paint: {
            "circle-color": "#FF385C",          // Airbnb pink
            "circle-radius": 7,
            "circle-stroke-width": 2,
            "circle-stroke-color": "#fff"
        }
    });

    // --- Click Cluster → Zoom into the cluster to see individual listings ---
    clusterMap.on("click", "clusters", (e) => {
        const features = clusterMap.queryRenderedFeatures(e.point, { layers: ["clusters"] });
        const clusterId = features[0].properties.cluster_id;
        clusterMap.getSource("listings").getClusterExpansionZoom(clusterId, (err, zoom) => {
            if (err) return;
            clusterMap.easeTo({ center: features[0].geometry.coordinates, zoom });
        });
    });

    // --- Click Individual Point → Show popup with listing details ---
    clusterMap.on("click", "unclustered-point", (e) => {
        const { title, price, location, country, id, image } = e.features[0].properties;
        const coords = e.features[0].geometry.coordinates.slice();
        new mapboxgl.Popup({ offset: 25, maxWidth: "280px" })
            .setLngLat(coords)
            .setHTML(
                `<div class="cluster-popup">
                    <img src="${image}" alt="${title}" style="width:100%;height:120px;object-fit:cover;border-radius:8px 8px 0 0;">
                    <div style="padding:10px 12px;">
                        <h6 style="margin:0 0 4px;font-weight:600;">${title}</h6>
                        <p style="margin:0 0 4px;color:#767676;font-size:0.8rem;">${location}, ${country}</p>
                        <p style="margin:0;font-weight:600;">₹${Number(price).toLocaleString("en-IN")} <span style="font-weight:400;color:#767676;">night</span></p>
                        <a href="/listings/${id}" style="display:inline-block;margin-top:8px;color:#FF385C;font-weight:600;font-size:0.85rem;text-decoration:none;">View listing →</a>
                    </div>
                </div>`
            )
            .addTo(clusterMap);
    });

    // --- Cursor Styling ---
    // Show pointer cursor when hovering over clickable layers
    clusterMap.on("mouseenter", "clusters", () => { clusterMap.getCanvas().style.cursor = "pointer"; });
    clusterMap.on("mouseleave", "clusters", () => { clusterMap.getCanvas().style.cursor = ""; });
    clusterMap.on("mouseenter", "unclustered-point", () => { clusterMap.getCanvas().style.cursor = "pointer"; });
    clusterMap.on("mouseleave", "unclustered-point", () => { clusterMap.getCanvas().style.cursor = ""; });

    // --- Auto-fit map bounds to show all listing markers ---
    if (geojson.features.length > 0) {
        const bounds = new mapboxgl.LngLatBounds();
        geojson.features.forEach(f => bounds.extend(f.geometry.coordinates));
        clusterMap.fitBounds(bounds, { padding: 50, maxZoom: 12 });
    }
});

// --- Toggle Map Visibility ---
// Collapse/expand the map section when the toggle button is clicked.
// After expanding, resize the map so it renders correctly.
document.getElementById("toggleMap").addEventListener("click", () => {
    const mapEl = document.getElementById("cluster-map");
    const icon = document.getElementById("toggleIcon");
    mapEl.classList.toggle("collapsed");
    icon.classList.toggle("fa-chevron-up");
    icon.classList.toggle("fa-chevron-down");
    if (!mapEl.classList.contains("collapsed")) {
        setTimeout(() => clusterMap.resize(), 300);  // Wait for CSS transition before resizing
    }
});

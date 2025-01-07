mapboxgl.accessToken = mapboxToken;

const map = new mapboxgl.Map({
    container: 'map', // Container ID
    center: coordinates, // Starting position [lng, lat]
    zoom: 9 // Starting zoom level
});

// console.log(coordinates)
const marker = new mapboxgl.Marker({color : "red"})
    .setLngLat(coordinates) // Marker position [lng, lat]
    .addTo(map); // Add marker to the map

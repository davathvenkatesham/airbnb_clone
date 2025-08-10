// mapboxgl.accessToken = mapboxToken;
// {/* <script>
//         let maptoken="<%=process.env.MAPBOX_TOKEN %>";
//         mapboxgl.accessToken = maptoken;
//         const map = new mapboxgl.Map({
//             container: 'map', // container ID
//             center: [-74.5, 40], // starting position [lng, lat]. Note that lat must be set between -90 and 90
//             zoom: 9 // starting zoom
//         });
// </script> */}

// const map = new mapboxgl.Map({
//     container: 'map', // Container ID
//     center: coordinates, // Starting position [lng, lat]
//     // style: 'mapbox://styles/mapbox/streets-v12', // Map style
//     zoom: 9 // Starting zoom level
// });

// // console.log(coordinates)
// const marker = new mapboxgl.Marker({color : "red"})
//     .setLngLat(coordinates) // Marker position [lng, lat]
//     .addTo(map); // Add marker to the map


document.addEventListener('DOMContentLoaded', () => {
    mapboxgl.accessToken = mapboxToken;

    const map = new mapboxgl.Map({
        container: 'map',
        center: listing.geometry.coordinates,
        style: 'mapbox://styles/mapbox/streets-v12',
        zoom: 9
    });

    new mapboxgl.Marker({ color: "red" })
        .setLngLat(listing.geometry.coordinates)
        .setPopup(new mapboxgl.Popup({offset: 25})
        .setHTML(`<h4>${listing.location}</h4><p>exact location</p>`))
        .addTo(map);
});

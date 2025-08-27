const socket = io();

if (navigator.geolocation){
    navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude } = position.coords; 
            socket.emit("send-location", { latitude, longitude });
        }, 
        (error) => {
            console.error(error);
        },
        {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0,
        }
    );
}

const map = L.map("map").setView([0,0], 10);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
    attribution: "VibeVault Tracker"
}).addTo(map);

const markers = {};

socket.on("recieve-location", (data)=>{
    const { id, latitude, longitude } = data;
    map.setView([latitude, longitude], 16); 
    if(markers[id]){
        markers[id].setLatLng([latitude, longitude]);
    }
    else{
        markers[id] = L.marker([latitude, longitude]).addTo(map);
    }
});

// YEH SPELLING THEEK KI HAI: "usre-disconnected" -> "user-disconnected"
socket.on("user-disconnected", (id)=>{
    if(markers[id]){
        map.removeLayer(markers[id]);
        delete markers[id];
    }
});
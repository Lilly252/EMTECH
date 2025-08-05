document.addEventListener('DOMContentLoaded', () => {
    // Coordenadas aproximadas del centro de Tlaxcala para centrar el mapa
    const mapCenter = [19.319, -98.238];

    // Inicializar el mapa de Leaflet en el div con id 'map'
    const map = L.map('map').setView(mapCenter, 10); // El 10 es el nivel de zoom

    // Añadir una capa de teselas (el mapa base) de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Div donde se mostrará la información
    const infoPanel = document.getElementById('info');

    // Función para actualizar el panel de información
    function updateInfoPanel(location) {
        // Limpiar el contenido anterior
        infoPanel.innerHTML = `<h2>${location.name || 'Sin nombre'}</h2>`;

        const details = `
            <p><strong>Dirección:</strong> ${location.address || 'No disponible'}</p>
            <p><strong>Teléfono:</strong> ${location.phone || 'No disponible'}</p>
            <p><strong>Email:</strong> ${location.email ? `<a href="mailto:${location.email}">${location.email}</a>` : 'No disponible'}</p>
            <p><strong>Sitio Web:</strong> ${location.website ? `<a href="http://${location.website}" target="_blank">${location.website}</a>` : 'No disponible'}</p>
        `;
        infoPanel.innerHTML += details;
    }

    // Obtener los datos de la API del backend
    // Usamos la URL completa del backend que creamos
    fetch('http://127.0.0.1:5001/api/locations')
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error en la red: ${response.statusText}`);
            }
            return response.json();
        })
        .then(locations => {
            // Iterar sobre cada ubicación y añadir un marcador al mapa
            locations.forEach(location => {
                // Asegurarse de que la latitud y longitud existen
                if (location.lat && location.lon) {
                    const marker = L.marker([location.lat, location.lon]).addTo(map);

                    // Crear el contenido del popup
                    const popupContent = `<b>${location.name || 'Sin nombre'}</b><br>${location.address || ''}`;
                    marker.bindPopup(popupContent);

                    // Añadir un evento de clic al marcador para actualizar el panel de info
                    marker.on('click', () => {
                        updateInfoPanel(location);
                    });
                }
            });
        })
        .catch(error => {
            console.error('Error al obtener las ubicaciones:', error);
            infoPanel.innerHTML = `<p style="color: red;">No se pudieron cargar los datos de las ubicaciones. Asegúrate de que el servidor backend esté funcionando.</p>`;
        });
});

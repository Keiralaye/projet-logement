// js/map.js

// Déclarations globales pour les instances de carte, une par potentiel conteneur de carte.
let globalMapInstance = null; // Utilisée pour index.html et logements.html
let singleLogementMapInstance = null; // Utilisée spécifiquement pour fiche-logement.html

/**
 * Fonction générique pour initialiser une carte Leaflet et ajouter des marqueurs.
 * Rendre cette fonction globale pour qu'elle puisse être appelée par d'autres scripts.
 *
 * @param {string} containerId L'ID de l'élément DIV où la carte doit être affichée (ex: 'mapid', 'mapid-results', 'logement-mapid').
 * @param {Array<Object>} logementsToDisplay Le tableau des objets logement à afficher sur la carte.
 * @param {boolean} adjustViewToMarkers Si vrai, ajuste la vue de la carte pour s'adapter à tous les marqueurs.
 * @param {Array<number>} [defaultCenter=[9.509, -13.684]] Coordonnées par défaut si pas de marqueurs ou si pas d'ajustement.
 * @param {number} [defaultZoom=12] Niveau de zoom par défaut.
 * @returns {L.Map|null} L'instance de la carte Leaflet créée, ou null si l'élément conteneur n'existe pas.
 */
window.initializeAndDisplayMap = function(containerId, logementsToDisplay, adjustViewToMarkers = true, defaultCenter = [9.509, -13.684], defaultZoom = 12) {
    const mapElement = document.getElementById(containerId);
    if (!mapElement) {
        return null;
    }

    let currentMap = null;
    if (containerId === 'logement-mapid') {
        if (singleLogementMapInstance) {
            singleLogementMapInstance.remove();
        }
        singleLogementMapInstance = L.map(containerId).setView(defaultCenter, defaultZoom);
        currentMap = singleLogementMapInstance;
    } else {
        if (globalMapInstance) {
            globalMapInstance.remove();
        }
        globalMapInstance = L.map(containerId).setView(defaultCenter, defaultZoom);
        currentMap = globalMapInstance;
    }

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(currentMap);

    const markers = L.featureGroup().addTo(currentMap);

    logementsToDisplay.forEach(logement => {
        if (logement.lat && logement.lon) {
            const marker = L.marker([logement.lat, logement.lon]);
            // Utilise logement._id pour la fiche logement
            marker.bindPopup(`<b>${logement.titre}</b><br>${logement.prix.toLocaleString('fr-GN')} GNF/mois<br><a href="fiche-logement.html">Voir détails</a>`);
            
            marker.on('click', function() {
                localStorage.setItem('logementSelectionne', logement._id); // Utilise _id ici aussi
                window.location.href = 'fiche-logement.html';
            });
            
            markers.addLayer(marker);
        }
    });

    if (adjustViewToMarkers && markers.getLayers().length > 0) {
        currentMap.fitBounds(markers.getBounds(), { padding: [50, 50] });
    } else if (markers.getLayers().length === 1) {
        currentMap.setView(markers.getLayers()[0].getLatLng(), 15);
    } else {
        currentMap.setView(defaultCenter, defaultZoom);
    }

    return currentMap;
};

// Suppression de la logique d'appel de carte au chargement du DOM dans map.js
// Cette logique est maintenant déplacée dans main.js et recherche.js pour une meilleure coordination
// document.addEventListener("DOMContentLoaded", function () { ... });
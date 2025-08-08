// js/fiche-logement.js

// Assurez-vous que map.js est chargé avant ce script pour que initializeAndDisplayMap soit disponible
// <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="..." crossorigin=""></script>
// <script src="js/map.js"></script>
// <script src="js/fiche-logement.js"></script>

document.addEventListener("DOMContentLoaded", function() {
    const logementDetailContainer = document.getElementById('logement-detail-container');
    const loadingMessage = document.getElementById('loading-message');
    const errorMessage = document.getElementById('error-message');
    const singleLogementMapSection = document.getElementById('single-logement-map-section');
    const logementMapid = document.getElementById('logement-mapid');
    const postulerSection = document.getElementById('postuler-section');
    const postulerForm = document.getElementById('postuler-form');
    const postulerConfirmationMessage = document.getElementById('postuler-confirmation-message');

    // Récupérer l'ID du logement depuis localStorage
    const logementId = localStorage.getItem('logementSelectionne');

    if (!logementId) {
        loadingMessage.classList.add('hidden');
        errorMessage.classList.remove('hidden');
        errorMessage.textContent = "Aucun logement sélectionné. Veuillez retourner à la liste des annonces.";
        return;
    }

    // URL de base de votre API (peut être définie globalement dans main.js et réutilisée si main.js est chargé ici)
    const API_BASE_URL = 'http://localhost:5000/api'; // Garder ici pour l'indépendance si main.js n'est pas chargé

    async function fetchLogementById(id) {
        try {
            loadingMessage.classList.remove('hidden');
            errorMessage.classList.add('hidden');
            logementDetailContainer.innerHTML = ''; // Nettoyer l'ancien contenu

            const response = await fetch(`${API_BASE_URL}/logements/${id}`);
            if (!response.ok) {
                if (response.status === 404) {
                     throw new Error("Logement non trouvé.");
                }
                throw new Error(`Erreur HTTP! Statut: ${response.status}`);
            }
            const logement = await response.json();
            
            loadingMessage.classList.add('hidden');

            if (logement) {
                // Noter l'utilisation de logement._id partout où l'ID est nécessaire
                logementDetailContainer.innerHTML = `
                    <div class="logement-detail">
                        <img src="${logement.image}" alt="Image de ${logement.titre}" class="logement-detail-img">
                        <h2>${logement.titre}</h2>
                        <p><strong>Type :</strong> ${logement.type}</p>
                        <p><strong>Prix :</strong> ${logement.prix.toLocaleString('fr-GN')} GNF/mois</p>
                        <p><strong>Quartier :</strong> ${logement.quartier}, ${logement.ville}</p>
                        <p><strong>Secteur :</strong> ${logement.secteur}</p>
                        <p><strong>Surface :</strong> ${logement.surface} m²</p>
                        <p><strong>Résumé :</strong> ${logement.resume}</p>
                        <p><strong>Description complète :</strong> ${logement.description}</p>
                        <p><strong>Équipements :</strong> ${logement.equipements.join(', ')}</p>
                        <p><strong>Contact :</strong> ${logement.contact}</p>
                        
                        <div class="detail-actions">
                            <button id="back-to-annonces-btn" class="voir-fiche">Retour aux annonces</button>
                            <button id="show-postuler-form-btn" class="favoris-btn">Postuler pour ce logement</button>
                        </div>
                    </div>
                `;

                // Initialiser la carte Leaflet si les coordonnées existent
                // S'assure que initializeAndDisplayMap est disponible (map.js doit être chargé avant)
                if (logement.lat && logement.lon && typeof window.initializeAndDisplayMap === 'function') {
                    singleLogementMapSection.classList.remove('hidden');
                    // Passer le logement unique dans un tableau pour la fonction initializeAndDisplayMap
                    window.initializeAndDisplayMap('logement-mapid', [logement], false, [logement.lat, logement.lon], 16);
                } else if (!logement.lat || !logement.lon) {
                    singleLogementMapSection.classList.add('hidden');
                    console.warn("Coordonnées GPS manquantes pour ce logement. La carte ne sera pas affichée.");
                } else if (typeof window.initializeAndDisplayMap !== 'function') {
                     singleLogementMapSection.classList.add('hidden');
                     console.error("Le script map.js n'a pas été chargé ou initializeAndDisplayMap n'est pas une fonction.");
                }


                // Gérer le bouton "Retour aux annonces"
                document.getElementById('back-to-annonces-btn').addEventListener('click', function() {
                    window.location.href = 'logements.html';
                });

                // Gérer le bouton "Postuler pour ce logement"
                document.getElementById('show-postuler-form-btn').addEventListener('click', function() {
                    postulerSection.classList.toggle('hidden');
                    if (!postulerSection.classList.contains('hidden')) {
                        postulerSection.scrollIntoView({ behavior: 'smooth' });
                    }
                });

                // Gérer la soumission du formulaire de postulation (front-end seulement pour l'instant)
                postulerForm.addEventListener('submit', async function(event) { // Rendre async pour un futur envoi API
                    event.preventDefault();
                    
                    // Ici, vous pourriez récupérer les valeurs des champs :
                    const nom = document.getElementById('postuler-nom').value;
                    const email = document.getElementById('postuler-email').value;
                    const message = document.getElementById('postuler-message').value;

                    console.log('Candidature soumise pour le logement ID:', logementId);
                    console.log('Nom:', nom);
                    console.log('Email:', email);
                    console.log('Message:', message);

                    // TODO: Envoyer ces données à votre backend si vous avez une API pour les candidatures
                    // Exemple (non implémenté côté serveur encore) :
                    /*
                    try {
                        const response = await fetch(`${API_BASE_URL}/candidatures`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                logementId: logementId,
                                nom: nom,
                                email: email,
                                message: message
                            })
                        });
                        if (!response.ok) {
                            throw new Error('Échec de l\'envoi de la candidature.');
                        }
                        const result = await response.json();
                        console.log('Candidature envoyée avec succès:', result);
                        postulerForm.classList.add('hidden');
                        postulerConfirmationMessage.classList.remove('hidden');
                        postulerConfirmationMessage.textContent = 'Votre candidature a été envoyée avec succès !';
                    } catch (apiError) {
                        console.error('Erreur lors de l\'envoi de la candidature:', apiError);
                        postulerConfirmationMessage.classList.remove('hidden');
                        postulerConfirmationMessage.textContent = 'Erreur lors de l\'envoi de votre candidature. Veuillez réessayer.';
                        postulerConfirmationMessage.style.color = 'red';
                    }
                    */

                    // Pour l'instant, juste afficher un message de confirmation
                    postulerForm.classList.add('hidden');
                    postulerConfirmationMessage.classList.remove('hidden');
                    postulerConfirmationMessage.textContent = 'Votre candidature a été envoyée avec succès ! (Simulation)';
                    
                    // Optionnel: Réinitialiser et masquer le message après un délai
                    setTimeout(() => {
                        postulerForm.reset();
                        postulerForm.classList.remove('hidden');
                        postulerConfirmationMessage.classList.add('hidden');
                        postulerConfirmationMessage.textContent = ''; // Clear message
                        postulerConfirmationMessage.style.color = ''; // Reset color
                    }, 5000);
                });

            } else {
                errorMessage.textContent = "Logement non trouvé. L'ID est peut-être invalide.";
                errorMessage.classList.remove('hidden');
            }

        } catch (error) {
            console.error('Erreur lors de la récupération du logement:', error);
            loadingMessage.classList.add('hidden');
            errorMessage.textContent = `Erreur: ${error.message || 'Impossible de charger les détails du logement.'}`;
            errorMessage.classList.remove('hidden');
        }
    }

    fetchLogementById(logementId);
});
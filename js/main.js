// js/main.js

// URL de base de votre API
const API_BASE_URL = 'http://localhost:5000/api';

// Variable globale pour stocker TOUS les logements après le premier chargement
// Cela évitera de re-fetcher tous les logements à chaque petite action de tri/filtre si l'API ne gère pas de filtres complexes.
let allLogements = [];
let isLogementsLoaded = false; // Drapeau pour savoir si les logements ont été chargés

document.addEventListener("DOMContentLoaded", function () {
    const annoncesListContainer = document.getElementById('annonces-list');

    // --- Fonctions de gestion des favoris dans localStorage (restent inchangées) ---
    /**
     * Récupère la liste des IDs de logements favoris depuis localStorage.
     * @returns {string[]} Un tableau d'IDs de logements favoris.
     */
    function getFavoris() {
        const favoris = localStorage.getItem('favorisLogements');
        return favoris ? JSON.parse(favoris) : [];
    }

    /**
     * Sauvegarde la liste des IDs de logements favoris dans localStorage.
     * @param {string[]} favorisIds Le tableau des IDs de logements favoris à sauvegarder.
     */
    function saveFavoris(favorisIds) {
        localStorage.setItem('favorisLogements', JSON.stringify(favorisIds));
    }

    /**
     * Met à jour l'affichage des boutons "favoris" pour refléter l'état actuel (favori ou non).
     * Doit être appelée après chaque affichage ou réaffichage des annonces.
     */
    function updateFavorisDisplay() {
        const favorisActuels = getFavoris();
        document.querySelectorAll('.favoris-btn').forEach(btn => {
            const logementId = btn.getAttribute('data-id');
            if (favorisActuels.includes(logementId)) {
                btn.classList.add('ajoute');
                btn.innerHTML = '<i class="bi bi-heart-fill me-1"></i> Retirer des favoris';
            } else {
                btn.classList.remove('ajoute');
                btn.innerHTML = '<i class="bi bi-heart me-1"></i> Ajouter aux favoris';
            }
        });
    }

    // --- Fonctions d'affichage des annonces (reste inchangée, mais sera appelée avec des données API) ---
    // Fonction pour générer le HTML d'une annonce
    function generateAnnonceHTML(logement) {
        const isColocation = logement.type === 'colocation';

        return `
            <div class="col">
                <div class="card h-100 shadow-sm annonce" data-id="${logement._id}">
                    <img src="${logement.image}" class="card-img-top" alt="Image logement ${logement.titre}">
                    <div class="card-body">
                        <h3 class="card-title">${logement.titre}</h3>
                        <p class="card-text text-primary fw-bold">${logement.prix.toLocaleString('fr-GN')} GNF/mois</p>
                        <p class="card-text annonce-resume">${logement.resume}</p>
                        ${isColocation ? `<span class="badge bg-info mb-2"><i class="bi bi-people-fill me-1"></i> Colocation</span>` : ''}

                        <div class="d-flex justify-content-between flex-wrap mt-3">
                            <button class="btn btn-warning voir-fiche flex-grow-1 me-2 mb-2" data-id="${logement._id}">
                                <i class="bi bi-info-circle me-1"></i> Voir la fiche complète
                            </button>
                            <button class="btn btn-outline-danger favoris-btn flex-grow-1 mb-2" data-id="${logement._id}">
                                <i class="bi bi-heart me-1"></i> Ajouter aux favoris
                            </button>
                        </div>

                        <button class="btn btn-sm btn-outline-secondary toggle-btn d-flex align-items-center justify-content-center w-100 mb-2">
                            Voir plus <span class="fleche ms-2">▼</span>
                        </button>
                        <div class="details-logement">
                            <p><strong>Type :</strong> ${logement.type}</p>
                            <p><strong>Contact :</strong> ${logement.contact}</p>
                            <p><strong>Quartier :</strong> ${logement.quartier}, ${logement.ville}</p>
                            <p><strong>Surface :</strong> ${logement.surface} m²</p>
                            <p><strong>Équipements :</strong> ${logement.equipements.join(', ')}</p>
                            ${logement.bonus && logement.bonus.length > 0 ? `<p><strong>Bonus :</strong> ${logement.bonus.join(', ')}</p>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Fonction pour afficher les annonces dans le conteneur donné
    // Rendre cette fonction globale pour être appelée par d'autres scripts (recherche.js)
    window.displayAnnonces = function (annoncesToDisplay, container) {
        container.innerHTML = ''; // Nettoie le conteneur
        if (annoncesToDisplay.length === 0) {
            container.innerHTML = '<p class="text-center w-100">Aucun logement trouvé correspondant à vos critères.</p>';
            return;
        }
        annoncesToDisplay.forEach(logement => {
            container.insertAdjacentHTML('beforeend', generateAnnonceHTML(logement));
        });
        // Ré-attacher les écouteurs d'événements après avoir ajouté les nouveaux éléments
        attachAnnonceEventListeners();
        // Mettre à jour l'affichage des favoris après que les annonces soient affichées et les écouteurs attachés
        updateFavorisDisplay();
    }

    // Fonction pour attacher les écouteurs d'événements aux annonces
    // Rendre cette fonction globale pour être appelée par d'autres scripts (recherche.js)
    window.attachAnnonceEventListeners = function () {
        // === 1. Voir plus avec bouton personnalisé .toggle-btn + flèche animée ===
        document.querySelectorAll('.toggle-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const details = this.nextElementSibling;
                details.classList.toggle('afficher');
                btn.classList.toggle('ouvert');

                if (details.classList.contains('afficher')) {
                    btn.innerHTML = 'Voir moins <span class="fleche ms-2">▲</span>';
                    btn.classList.replace('btn-outline-secondary', 'btn-secondary');
                } else {
                    btn.innerHTML = 'Voir plus <span class="fleche ms-2">▼</span>';
                    btn.classList.replace('btn-secondary', 'btn-outline-secondary');
                }
            });
        });

        // === 2. Redirection vers une fiche logement avec data-id ===
        document.querySelectorAll('.voir-fiche').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const logementId = this.getAttribute('data-id');
                localStorage.setItem('logementSelectionne', logementId);
                window.location.href = 'fiche-logement.html';
            });
        });

        // === 3. Gestion des favoris (♥ Ajouter / Retirer) ===
        document.querySelectorAll('.favoris-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const logementId = this.getAttribute('data-id');
                let favorisActuels = getFavoris();

                if (favorisActuels.includes(logementId)) {
                    favorisActuels = favorisActuels.filter(id => id !== logementId);
                    btn.classList.remove('ajoute');
                    btn.innerHTML = '<i class="bi bi-heart me-1"></i> Ajouter aux favoris';
                } else {
                    favorisActuels.push(logementId);
                    btn.classList.add('ajoute');
                    btn.innerHTML = '<i class="bi bi-heart-fill me-1"></i> Retirer des favoris';
                }
                saveFavoris(favorisActuels);
            });
        });
    }

    // --- Nouvelle fonction de filtration des logements (pour le moteur de recherche par mode de vie) ---
    // Cette fonction sera utilisée pour filtrer le tableau 'allLogements' en local.
    // Si votre API supporte des filtres complexes, on pourrait modifier cette partie pour appeler l'API avec les paramètres.
    window.filterLogements = function(logementsData, query, type, criteriaVie) {
        return logementsData.filter(logement => {
            const matchesQuery = !query ||
                                 logement.ville.toLowerCase().includes(query) ||
                                 logement.quartier.toLowerCase().includes(query) ||
                                 logement.secteur.toLowerCase().includes(query) ||
                                 logement.titre.toLowerCase().includes(query);

            const matchesType = !type || logement.type === type;

            const matchesCriteriaVie = criteriaVie.every(criterion => {
                // Assurez-vous que les propriétés correspondantes existent dans vos données de logement de l'API
                switch (criterion) {
                    case 'transport':
                        return logement.proximiteTransport === true;
                    case 'ecoles':
                        return logement.proximiteEcoles === true;
                    case 'parcs':
                        return logement.proximiteParcs === true;
                    case 'anime':
                        return logement.quartierAnime === true;
                    default:
                        return true;
                }
            });

            return matchesQuery && matchesType && matchesCriteriaVie;
        });
    }

    // === 4. Tri des logements ===
    const triSelect = document.getElementById('tri-select');
    if (triSelect) {
        triSelect.addEventListener('change', function () {
            // Le tri s'applique toujours sur les logements qui sont actuellement dans `allLogements`
            // ou qui sont issus d'un filtre précédent.
            let annoncesTriees = [...allLogements]; // Utilise la copie de allLogements

            const currentSearchQuery = localStorage.getItem('lastSearchQuery');
            const currentSearchType = localStorage.getItem('lastSearchType');
            const currentSearchCriteriaVie = JSON.parse(localStorage.getItem('lastSearchCriteriaVie') || '[]');

            // Si une recherche a été faite, refiltrer les logements AVANT de trier
            if (currentSearchQuery || currentSearchType || currentSearchCriteriaVie.length > 0) {
                annoncesTriees = window.filterLogements(
                    allLogements, // On part des logements complets pour refiltrer
                    currentSearchQuery,
                    currentSearchType,
                    currentSearchCriteriaVie
                );
            }

            const valeur = this.value;
            if (valeur === 'prix-croissant') {
                annoncesTriees.sort((a, b) => a.prix - b.prix);
            } else if (valeur === 'prix-decroissant') {
                annoncesTriees.sort((a, b) => b.prix - a.prix);
            } else if (valeur === 'quartier') {
                annoncesTriees.sort((a, b) => (a.quartier || '').localeCompare(b.quartier || '')); // Gérer les quartiers vides
            }
            // 'recent' ne nécessite pas de tri particulier si les données sont déjà chronologiques ou par ID

            window.displayAnnonces(annoncesTriees, annoncesListContainer);
        });
    }

    // === 5. Gestion du formulaire de recherche (sur index.html) ===
    const searchForm = document.getElementById('search-form');
    if (searchForm) {
        searchForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const query = document.getElementById('search-city-district').value.toLowerCase();
            const type = document.getElementById('search-type').value;
            const criteriaVieElements = document.querySelectorAll('#accueil input[type="checkbox"]:checked');
            const criteriaVie = Array.from(criteriaVieElements).map(el => el.value);

            // Filtrer les logements basés sur les critères actuels à partir de `allLogements`
            const filteredLogements = window.filterLogements(allLogements, query, type, criteriaVie);

            // Stocker les résultats filtrés et les critères de recherche pour logements.html
            localStorage.setItem('filteredLogements', JSON.stringify(filteredLogements));
            localStorage.setItem('lastSearchQuery', query);
            localStorage.setItem('lastSearchType', type);
            localStorage.setItem('lastSearchCriteriaVie', JSON.stringify(criteriaVie));

            // Rediriger vers la page des résultats (logements.html)
            window.location.href = 'logements.html';
        });
    }

    // --- Nouvelle Section: Gestion du Profil Colocation (reste inchangée) ---
    const colocProfileForm = document.getElementById('coloc-profile-form');
    if (colocProfileForm) {
        function loadColocProfile() {
            const profile = JSON.parse(localStorage.getItem('colocProfile') || '{}');
            for (const key in profile) {
                const element = document.getElementById(key);
                if (element) {
                    if (element.type === 'checkbox') {
                        element.checked = profile[key];
                    } else {
                        element.value = profile[key];
                    }
                }
            }
        }

        colocProfileForm.addEventListener('submit', function (event) {
            event.preventDefault();
            const profileData = {};
            Array.from(this.elements).forEach(element => {
                if (element.id && element.name) {
                    if (element.type === 'checkbox') {
                        profileData[element.id] = element.checked;
                    } else if (element.value) {
                        profileData[element.id] = element.value;
                    }
                }
            });
            localStorage.setItem('colocProfile', JSON.stringify(profileData));
            alert('Votre profil de colocation a été enregistré avec succès !');
        });

        loadColocProfile();
    }

    // --- Nouvelle Section: Affichage des Services Complémentaires (reste inchangée) ---
    const servicesSection = document.getElementById('services-complementaires');
    if (servicesSection) {
        servicesSection.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', function(event) {
                event.preventDefault();
                const serviceName = this.closest('.card-body').querySelector('.card-title').textContent;
                alert(`Le service "${serviceName}" a été "activé" (action simulée).`);
            });
        });
    }

    // --- Fonction pour charger tous les logements depuis l'API ---
    async function fetchAllLogements() {
        try {
            const response = await fetch(`${API_BASE_URL}/logements`);
            if (!response.ok) {
                throw new Error(`Erreur HTTP! Statut: ${response.status}`);
            }
            const data = await response.json();
            allLogements = data; // Stocke les logements globalement
            isLogementsLoaded = true;
            console.log('Logements chargés depuis l\'API:', allLogements);

            // Si nous sommes sur la page d'accueil, afficher les logements chargés
            if (annoncesListContainer && (window.location.pathname.endsWith('index.html') || window.location.pathname === '/')) {
                window.displayAnnonces(allLogements, annoncesListContainer);
                // Initialiser la carte Leaflet sur index.html avec les données chargées
                if (typeof initializeAndDisplayMap === 'function') {
                    initializeAndDisplayMap('mapid', allLogements);
                } else {
                    console.warn("La fonction initializeAndDisplayMap (map.js) n'est pas disponible.");
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement des logements depuis l\'API:', error);
            // Afficher un message d'erreur à l'utilisateur si nécessaire
            if (annoncesListContainer) {
                annoncesListContainer.innerHTML = '<p class="text-center text-danger w-100">Impossible de charger les annonces. Veuillez réessayer plus tard.</p>';
            }
        }
    }

    // Appeler la fonction de chargement des logements au démarrage
    // Seulement si c'est la page d'accueil, sinon recherche.js ou fiche-logement.js gérera la récupération
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
        fetchAllLogements();
    }
});
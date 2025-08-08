// js/recherche.js

// Assurez-vous que main.js est chargé AVANT ce script
// Par exemple, dans votre HTML pour logements.html :
// <script src="js/main.js"></script>
// <script src="js/recherche.js"></script>
// <script src="js/map.js"></script>

document.addEventListener("DOMContentLoaded", function() {
    const logementsResultsList = document.getElementById('housing-results');
    const triSelectResults = document.getElementById('tri-select-results');

    const filterForm = document.getElementById('filterForm');
    const prixMaxInput = document.getElementById('prixMax');
    const prixMaxDisplay = document.getElementById('prixMaxDisplay');
    const typeLogementSelect = document.getElementById('typeLogement');
    const equipementCheckboxes = document.querySelectorAll('#filterForm input[name="equipement"]');

    // Variable pour stocker les logements après application des filtres de la page logements.html
    let currentFilteredLogements = [];

    // --- Fonction pour afficher les résultats ---
    // Elle appelle la fonction displayAnnonces qui est maintenant globale dans main.js
    function displayResults(annoncesToDisplay) {
        if (typeof window.displayAnnonces === 'function' && logementsResultsList) {
            window.displayAnnonces(annoncesToDisplay, logementsResultsList);
        } else {
            console.error("Erreur: La fonction displayAnnonces de main.js n'est pas disponible.");
            logementsResultsList.innerHTML = '<p class="text-center text-danger w-100">Erreur lors de l\'affichage des résultats.</p>';
        }

        // Mettre à jour la carte des résultats si elle existe
        const mapContainerResults = document.getElementById('mapid-results');
        if (mapContainerResults && typeof window.initializeAndDisplayMap === 'function') {
            if (annoncesToDisplay.length > 0) {
                mapContainerResults.classList.remove('hidden');
                const h2ResultsMap = mapContainerResults.previousElementSibling;
                if (h2ResultsMap && h2ResultsMap.tagName === 'H2') {
                    h2ResultsMap.classList.remove('hidden');
                }
                window.initializeAndDisplayMap('mapid-results', annoncesToDisplay);
            } else {
                mapContainerResults.classList.add('hidden');
                const h2ResultsMap = mapContainerResults.previousElementSibling;
                if (h2ResultsMap && h2ResultsMap.tagName === 'H2') {
                    h2ResultsMap.classList.add('hidden');
                }
            }
        }
    }

    // --- Fonction de filtration des logements pour la page de résultats ---
    // Cette fonction combine les filtres de main.js avec les filtres spécifiques à logements.html
    function applyAllFilters(allLogementsSource, initialQuery, initialType, initialCriteriaVie, maxPrice, equipements) {
        let filteredByInitialCriteria = window.filterLogements(allLogementsSource, initialQuery, initialType, initialCriteriaVie);
        
        return filteredByInitialCriteria.filter(logement => {
            const matchesMaxPrice = !maxPrice || logement.prix <= maxPrice;
            // Vérifier que tous les équipements sélectionnés sont présents dans le logement
            const matchesEquipements = equipements.every(eq => logement.equipements && logement.equipements.includes(eq));

            return matchesMaxPrice && matchesEquipements;
        });
    }

    // === Initialisation de la page de résultats ===
    async function initializeResultsPage() {
        // Afficher un message de chargement si nécessaire
        logementsResultsList.innerHTML = '<p class="text-center w-100"><i class="bi bi-arrow-clockwise fa-spin"></i> Chargement des résultats...</p>';

        let fetchedAllLogements = [];
        try {
            // Récupérer tous les logements de l'API (pour s'assurer d'avoir la base complète pour les filtres)
            const response = await fetch(`${API_BASE_URL}/logements`); // Utilise API_BASE_URL de main.js
            if (!response.ok) {
                throw new Error(`Erreur HTTP! Statut: ${response.status}`);
            }
            fetchedAllLogements = await response.json();
        } catch (error) {
            console.error('Erreur lors du chargement des logements pour les filtres:', error);
            logementsResultsList.innerHTML = '<p class="text-center text-danger w-100">Impossible de charger les logements pour appliquer les filtres. Veuillez réessayer.</p>';
            return; // Arrêter si les données de base ne peuvent pas être chargées
        }


        // Récupérer les critères de recherche de la page d'accueil (stockés dans localStorage par main.js)
        const lastSearchQuery = localStorage.getItem('lastSearchQuery') || '';
        const lastSearchType = localStorage.getItem('lastSearchType') || '';
        const lastSearchCriteriaVie = JSON.parse(localStorage.getItem('lastSearchCriteriaVie') || '[]');
        
        // Récupérer les critères spécifiques à la page de résultats (si déjà filtrés précédemment)
        const lastSearchMaxPrice = localStorage.getItem('lastSearchMaxPrice') ? parseFloat(localStorage.getItem('lastSearchMaxPrice')) : null;
        const lastSearchEquipements = JSON.parse(localStorage.getItem('lastSearchEquipements') || '[]');

        // Pré-remplir le formulaire de filtre
        if (prixMaxInput) {
            prixMaxInput.value = lastSearchMaxPrice !== null ? lastSearchMaxPrice : prixMaxInput.max;
            prixMaxDisplay.textContent = parseFloat(prixMaxInput.value).toLocaleString('fr-GN') + ' GNF';
        }
        if (typeLogementSelect) {
            typeLogementSelect.value = lastSearchType;
        }
        equipementCheckboxes.forEach(checkbox => {
            checkbox.checked = lastSearchEquipements.includes(checkbox.value);
        });

        // Appliquer TOUS les filtres (ceux de l'accueil + ceux de la page de résultats)
        currentFilteredLogements = applyAllFilters(
            fetchedAllLogements, // Source de données
            lastSearchQuery, 
            lastSearchType, 
            lastSearchCriteriaVie,
            lastSearchMaxPrice,
            lastSearchEquipements
        );
        
        // Appliquer le tri initial (si un tri a été sélectionné précédemment ou par défaut)
        const initialSortValue = triSelectResults ? triSelectResults.value : null;
        if (initialSortValue) {
            if (initialSortValue === 'prix-croissant') {
                currentFilteredLogements.sort((a, b) => a.prix - b.prix);
            } else if (initialSortValue === 'prix-decroissant') {
                currentFilteredLogements.sort((a, b) => b.prix - a.prix);
            } else if (initialSortValue === 'quartier') {
                currentFilteredLogements.sort((a, b) => (a.quartier || '').localeCompare(b.quartier || ''));
            }
        }

        displayResults(currentFilteredLogements);
    }

    // === Gestion de la soumission du formulaire de filtre sur la page de résultats ===
    if (filterForm) {
        filterForm.addEventListener('submit', function (event) {
            event.preventDefault();

            // Récupérer les critères initiaux de la page d'accueil
            const initialQuery = localStorage.getItem('lastSearchQuery') || '';
            const initialCriteriaVie = JSON.parse(localStorage.getItem('lastSearchCriteriaVie') || '[]');

            // Récupérer les nouveaux critères depuis les filtres de logements.html
            const newType = typeLogementSelect.value;
            const newMaxPrice = parseFloat(prixMaxInput.value);
            const newEquipements = Array.from(equipementCheckboxes)
                                           .filter(cb => cb.checked)
                                           .map(cb => cb.value);

            // Re-appliquer tous les filtres sur la base complète des logements
            currentFilteredLogements = applyAllFilters(
                // On pourrait réutiliser `allLogements` de `main.js` s'il est garanti qu'il est chargé
                // Pour plus de robustesse, on re-fetch ici ou on s'assure que `main.js` a déjà chargé `allLogements`.
                // Pour l'instant, faisons confiance à `initializeResultsPage` pour l'avoir déjà chargé
                // Sinon, il faudrait refaire un fetch ici ou passer `fetchedAllLogements` en variable globale aussi.
                // Pour l'exemple, supposons que `initializeResultsPage` est toujours exécutée en premier.
                // Si `allLogements` de `main.js` est globalement dispo:
                // window.allLogements || [],
                // Sinon, la solution est plus complexe. Pour l'instant, on suppose que `currentFilteredLogements` de l'initialisation est suffisant comme base pour le re-filtrage.
                // Non, c'est une erreur, il faut repartir de TOUS les logements pour refaire les filtres.
                // On va donc fetch à nouveau si allLogements de main.js n'est pas dispo, ou l'utiliser.
                // La solution la plus propre serait que `main.js` expose `allLogements` globalement.
                // Comme on l'a fait dans main.js avec `let allLogements = [];` et `allLogements = data;`
                // on peut s'y référer via `window.allLogements` si main.js est chargé avant.

                // Pour la robustesse, on va partir du principe que main.js a chargé `allLogements`
                // et le rend disponible via window.allLogements
                // Cependant, si main.js n'est pas chargé (ou mal), il faudrait re-fetch
                // Pour l'instant, on va assumer que `fetchedAllLogements` de `initializeResultsPage` est la bonne base
                // ou que `window.allLogements` est dispo
                window.allLogements || await (async () => {
                    try {
                        const response = await fetch(`${API_BASE_URL}/logements`);
                        if (!response.ok) throw new Error('Failed to fetch logements for filtering');
                        return await response.json();
                    } catch (e) {
                        console.error('Failed to load all logements for filtering:', e);
                        return [];
                    }
                })(), // Fallback si window.allLogements n'est pas défini

                initialQuery,
                newType, // Nouveau type appliqué
                initialCriteriaVie,
                newMaxPrice,
                newEquipements
            );
            
            // Stocker les NOUVEAUX filtres pour persistance
            localStorage.setItem('lastSearchType', newType);
            localStorage.setItem('lastSearchMaxPrice', newMaxPrice.toString());
            localStorage.setItem('lastSearchEquipements', JSON.stringify(newEquipements));

            displayResults(currentFilteredLogements);
        });
    }

    // Événement pour mettre à jour l'affichage du prix maximum en temps réel
    if (prixMaxInput && prixMaxDisplay) {
        prixMaxInput.addEventListener('input', function() {
            prixMaxDisplay.textContent = parseFloat(this.value).toLocaleString('fr-GN') + ' GNF';
        });
    }

    // === Gestion du tri sur la page des résultats ===
    if (triSelectResults) {
        triSelectResults.addEventListener('change', function() {
            const valeur = this.value;
            let annoncesTriees = [...currentFilteredLogements]; // Utilise les logements ACTUELLEMENT filtrés

            if (valeur === 'prix-croissant') {
                annoncesTriees.sort((a, b) => a.prix - b.prix);
            } else if (valeur === 'prix-decroissant') {
                annoncesTriees.sort((a, b) => b.prix - a.prix);
            } else if (valeur === 'quartier') {
                annoncesTriees.sort((a, b) => (a.quartier || '').localeCompare(b.quartier || ''));
            }
            displayResults(annoncesTriees);
        });
    }

    // Appeler la fonction d'initialisation au chargement de la page
    initializeResultsPage();
});
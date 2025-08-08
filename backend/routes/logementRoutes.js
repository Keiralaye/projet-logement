const express = require('express');
const router = express.Router(); // Crée un nouvel objet router d'Express
const logementController = require('../controllers/logementController'); // Importe le contrôleur

// Définir la route pour récupérer tous les logements
// Quand une requête GET est faite à '/api/logements', la fonction getAllLogements du contrôleur est appelée
router.get('/', logementController.getAllLogements);

// NOUVEAU : Route pour récupérer un seul logement par son ID
// Quand une requête GET est faite à '/api/logements/:id', la fonction getLogementById du contrôleur est appelée
router.get('/:id', logementController.getLogementById); // AJOUTEZ CETTE LIGNE

// Vous ajouterez d'autres routes ici plus tard (POST pour créer, PUT pour modifier, DELETE pour supprimer)

module.exports = router; // Exporte le routeur
// controllers/logementController.js
const Logement = require('../models/Logement'); // Assurez-vous d'importer votre modèle de Logement

// Fonction pour récupérer tous les logements
exports.getAllLogements = async (req, res) => {
    try {
        const logements = await Logement.find();
        res.status(200).json(logements);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// NOUVEAU : Fonction pour récupérer un logement par son ID
exports.getLogementById = async (req, res) => {
    try {
        const logement = await Logement.findById(req.params.id); // req.params.id récupère l'ID de l'URL
        if (!logement) {
            return res.status(404).json({ message: 'Logement non trouvé' });
        }
        res.status(200).json(logement);
    } catch (error) {
        console.error("Erreur lors de la récupération du logement par ID:", error);
        // Gérer spécifiquement l'erreur de format d'ID invalide
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'ID de logement invalide.' });
        }
        res.status(500).json({ message: 'Erreur serveur interne' });
    }
};

// Exportez d'autres fonctions du contrôleur ici si vous en avez (créer, modifier, supprimer)
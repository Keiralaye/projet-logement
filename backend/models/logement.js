const mongoose = require('mongoose');

const logementSchema = mongoose.Schema({
    // Les champs de votre annonce, basés sur ce que vous avez dans data.js
    id: { type: String, required: false, unique: true }, // Mongoose génère ses propres _id, mais si vous voulez garder votre 'id' pour la cohérence
    titre: { type: String, required: true },
    resume: { type: String, required: true },
    description: { type: String, required: true },
    prix: { type: Number, required: true },
    contact: { type: String, required: true },
    quartier: { type: String, required: true },
    ville: { type: String, required: true },
    secteur: { type: String, required: true },
    surface: { type: Number, required: true },
    equipements: { type: [String], required: true }, // Tableau de chaînes de caractères
    type: { type: String, required: true }, // Ex: "location", "colocation", "vente", "appartement", "maison"
    image: { type: String, required: true },
    lat: { type: Number, required: false }, // Latitude pour la carte
    lon: { type: Number, required: false }, // Longitude pour la carte
    proximiteTransport: { type: Boolean, required: false },
    proximiteEcoles: { type: Boolean, required: false },
    proximiteParcs: { type: Boolean, required: false },
    quartierAnime: { type: Boolean, required: false },
    bonus: { type: [String], required: false } // Tableau de chaînes de caractères
});

// Exporter le modèle pour pouvoir l'utiliser dans d'autres fichiers (ex: controllers)
module.exports = mongoose.model('Logement', logementSchema);
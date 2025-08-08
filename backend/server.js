require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// ... (vos lignes existantes, ex: require('dotenv').config(); const express = require('express'); etc.)
const logementRoutes = require('./routes/logementRoutes'); // AJOUTEZ CETTE LIGNE

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connecté à MongoDB'))
    .catch(err => console.error('Erreur de connexion à MongoDB :', err));

    // ... (vos middlewares existants)
app.use('/api/logements', logementRoutes); // AJOUTEZ CETTE LIGNE - C'est ici que vous définissez le préfixe de l'URL

// Route de test simple (peut être déplacée ou supprimée plus tard)
app.get('/', (req, res) => {
    res.send('API Gui Immobilier en cours d\'exécution !');
});
// ... (le reste de votre fichier server.js)

// Route de test simple
app.get('/', (req, res) => {
    res.send('API Gui Immobilier en cours d\'exécution !');
});

// Démarrer le serveur
app.listen(port, () => {
    console.log(`Serveur démarré sur le port ${port}`);
});
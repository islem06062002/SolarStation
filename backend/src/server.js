// backend/src/server.js
const express = require('express');
const cors    = require('cors');
const dotenv  = require('dotenv');
const path    = require('path');

dotenv.config();

// Firebase à la place de SQLite
require('./config/firebase');

const capteursRouter = require('./routes/capteurs');
const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: ['http://localhost:5173','http://localhost:3000'], methods: ['GET','POST'] }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString('fr-FR')}] ${req.method} ${req.path}`);
  next();
});

app.get('/', (req, res) => {
  res.json({
    message: '🌞 Solar Station Backend',
    status: 'en ligne',
    routes: [
      'POST /api/capteurs',
      'GET  /api/capteurs/dernier',
      'GET  /api/capteurs/historique?limite=30',
      'GET  /api/capteurs/alertes',
      'POST /api/capteurs/nettoyage',
      'GET  /api/capteurs/nettoyage/dernier',
    ],
  });
});

app.use('/api/capteurs', capteursRouter);

app.use((req, res) => res.status(404).json({ erreur: `Route ${req.path} introuvable` }));
app.use((err, req, res, next) => {
  console.error('❌ Erreur :', err.message);
  res.status(500).json({ erreur: 'Erreur interne' });
});

// Démarrage direct (plus besoin d'attendre la DB)
app.listen(PORT, () => {
  console.log('');
  console.log('🌞 ================================');
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`🔗 http://localhost:${PORT}`);
  console.log('🌞 ================================');
  console.log('');
});
const express = require('express');
const router = express.Router();
const { realtimeDB } = require('../config/firebase');

// Middleware : vérifier la clé API
function verifierCleAPI(req, res, next) {
  const cle = req.headers['x-api-key'];
  if (cle !== process.env.API_KEY) {
    return res.status(401).json({ erreur: 'Clé API invalide' });
  }
  next();
}

// POST /api/capteurs
router.post('/', verifierCleAPI, async (req, res) => {
  try {
    const { temperature_air, temperature_panel, courant, tension, humidite, ldr1, ldr2, pluie } = req.body;
    
    if (
      temperature_air === undefined || temperature_panel === undefined || 
      courant === undefined || tension === undefined ||
      humidite === undefined || ldr1 === undefined || ldr2 === undefined ||
      pluie === undefined
    ) {
      return res.status(400).json({ erreur: 'Données incomplètes' });
    }
    
    const puissance = parseFloat((courant * tension).toFixed(2));
    const timestamp = new Date().toISOString();
    
    // Écrire la dernière mesure (temps réel)
    await realtimeDB.ref('capteurs/dernier').set({
      temperature_air: parseFloat(temperature_air),
      temperature_panel: parseFloat(temperature_panel),
      courant: parseFloat(courant),
      tension: parseFloat(tension),
      puissance,
      humidite: parseFloat(humidite),
      ldr1: parseFloat(ldr1),
      ldr2: parseFloat(ldr2),
      pluie: parseFloat(pluie),
      timestamp,
    });
    
    // Ajouter à l'historique
    await realtimeDB.ref('capteurs/historique').push({
      temperature_air: parseFloat(temperature_air),
      temperature_panel: parseFloat(temperature_panel),
      courant: parseFloat(courant),
      tension: parseFloat(tension),
      puissance,
      humidite: parseFloat(humidite),
      ldr1: parseFloat(ldr1),
      ldr2: parseFloat(ldr2),
      pluie: parseFloat(pluie),
      timestamp,
    });
    
    // Vérifier les alertes
    const alertes = [];
    
    // Alertes température air
    if (temperature_air >= 65) alertes.push({ niveau: 'danger', capteur: 'temperature_air', message: 'Surchauffe critique (air)', valeur: temperature_air });
    else if (temperature_air >= 55) alertes.push({ niveau: 'warning', capteur: 'temperature_air', message: 'Température élevée (air)', valeur: temperature_air });
    
    // Alertes température panneau
    if (temperature_panel >= 85) alertes.push({ niveau: 'danger', capteur: 'temperature_panel', message: 'Surchauffe panneau solaire', valeur: temperature_panel });
    else if (temperature_panel >= 70) alertes.push({ niveau: 'warning', capteur: 'temperature_panel', message: 'Température panneau élevée', valeur: temperature_panel });
    
    // Différence de température (panneau - air)
    const diffTemp = temperature_panel - temperature_air;
    if (diffTemp >= 35) alertes.push({ niveau: 'warning', capteur: 'difference_temp', message: `Grand écart thermique: ${diffTemp.toFixed(1)}°C`, valeur: diffTemp });
    
    // Alertes tension
    if (tension <= 10.5) alertes.push({ niveau: 'danger', capteur: 'tension', message: 'Tension critique', valeur: tension });
    else if (tension <= 11.5) alertes.push({ niveau: 'warning', capteur: 'tension', message: 'Tension faible', valeur: tension });
    
    // Alertes humidité
    if (humidite >= 85) alertes.push({ niveau: 'warning', capteur: 'humidite', message: 'Humidité élevée', valeur: humidite });
    
    // Alertes pluie
    if (pluie >= 50) alertes.push({ niveau: 'danger', capteur: 'pluie', message: 'Pluie torrentielle - risque d\'infiltration', valeur: pluie });
    else if (pluie >= 20) alertes.push({ niveau: 'warning', capteur: 'pluie', message: 'Pluie modérée', valeur: pluie });
    
    // Sauvegarder les alertes
    for (const a of alertes) {
      await realtimeDB.ref('alertes').push({ ...a, timestamp });
    }
    
    res.status(201).json({ ok: true, puissance, alertes: alertes.length });
  } catch (err) {
    console.error('❌', err.message);
    res.status(500).json({ erreur: err.message });
  }
});

// GET /api/capteurs/dernier
router.get('/dernier', async (req, res) => {
  try {
    const snap = await realtimeDB.ref('capteurs/dernier').once('value');
    res.json(snap.val() || null);
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});

// GET /api/capteurs/historique?limite=30
router.get('/historique', async (req, res) => {
  try {
    const limite = Math.min(parseInt(req.query.limite) || 30, 200);
    const snap = await realtimeDB.ref('capteurs/historique').limitToLast(limite).once('value');
    const data = [];
    snap.forEach(child => data.push({ id: child.key, ...child.val() }));
    res.json(data);
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});

// GET /api/capteurs/alertes?limite=20
router.get('/alertes', async (req, res) => {
  try {
    const limite = Math.min(parseInt(req.query.limite) || 20, 100);
    const snap = await realtimeDB.ref('alertes').limitToLast(limite).once('value');
    const data = [];
    snap.forEach(child => data.push({ id: child.key, ...child.val() }));
    res.json(data.reverse());
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});

// POST /api/capteurs/nettoyage
router.post('/nettoyage', async (req, res) => {
  try {
    const timestamp = new Date().toISOString();
    await realtimeDB.ref('nettoyages').push({ timestamp });
    await realtimeDB.ref('nettoyages/dernier').set({ timestamp });
    res.status(201).json({ ok: true, timestamp });
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});

// GET /api/capteurs/nettoyage/dernier
router.get('/nettoyage/dernier', async (req, res) => {
  try {
    const snap = await realtimeDB.ref('nettoyages/dernier').once('value');
    res.json(snap.val() || null);
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});

module.exports = router;
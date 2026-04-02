// backend/src/config/firebase.js
const admin = require('firebase-admin');
const path  = require('path');
require('dotenv').config();

// Clé privée téléchargée depuis Firebase Console
const serviceAccount = require('../../firebase-admin-key.json');

// Initialiser Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DATABASE_URL,
});

// Realtime Database → pour les capteurs
const realtimeDB = admin.database();

// Firestore → pour les utilisateurs/login
const firestore = admin.firestore();

console.log('✅ Firebase Admin connecté !');

module.exports = { admin, realtimeDB, firestore };
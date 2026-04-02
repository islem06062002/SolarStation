// src/config/firebase.js
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, get } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth'; // ← NOUVEAU

const firebaseConfig = {
  apiKey:            "AIzaSyAQIFHxakw9yBi3qP9J3H1Fs3AoiwoM4bM",
  authDomain:        "solar-station-9b476.firebaseapp.com",
  databaseURL:       "https://solar-station-9b476-default-rtdb.firebaseio.com",
  projectId:         "solar-station-9b476",
  storageBucket:     "solar-station-9b476.firebasestorage.app",
  messagingSenderId: "453026426292",
  appId:             "1:453026426292:web:306a54b6c2a78e739416e1"
};

const app      = initializeApp(firebaseConfig);

export const realtimeDB = getDatabase(app);
export const firestore  = getFirestore(app);
export const auth       = getAuth(app); // ← NOUVEAU

export { ref, onValue, get };
export default app;
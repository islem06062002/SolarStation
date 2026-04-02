// src/services/api.js
// Ce fichier gère toutes les communications avec le backend

const BASE_URL = 'http://localhost:3001/api';

// ── Récupérer la dernière mesure ─────────────────────────────
export async function getDerniereMesure() {
  try {
    const res = await fetch(`${BASE_URL}/capteurs/dernier`);
    if (!res.ok) throw new Error('Erreur serveur');
    return await res.json();
  } catch (err) {
    console.error('❌ getDerniereMesure:', err.message);
    return null;
  }
}

// ── Récupérer l'historique ───────────────────────────────────
export async function getHistorique(limite = 30) {
  try {
    const res = await fetch(`${BASE_URL}/capteurs/historique?limite=${limite}`);
    if (!res.ok) throw new Error('Erreur serveur');
    return await res.json();
  } catch (err) {
    console.error('❌ getHistorique:', err.message);
    return [];
  }
}

// ── Récupérer les stats du jour ──────────────────────────────
export async function getStatsAujourdhui() {
  try {
    const res = await fetch(`${BASE_URL}/capteurs/stats/aujourd-hui`);
    if (!res.ok) throw new Error('Erreur serveur');
    return await res.json();
  } catch (err) {
    console.error('❌ getStatsAujourdhui:', err.message);
    return null;
  }
}

// ── Récupérer les alertes ────────────────────────────────────
export async function getAlertes(limite = 20) {
  try {
    const res = await fetch(`${BASE_URL}/capteurs/alertes?limite=${limite}`);
    if (!res.ok) throw new Error('Erreur serveur');
    return await res.json();
  } catch (err) {
    console.error('❌ getAlertes:', err.message);
    return [];
  }
}

// ── Enregistrer un nettoyage ─────────────────────────────────
export async function marquerNettoyage() {
  try {
    const res = await fetch(`${BASE_URL}/capteurs/nettoyage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Erreur serveur');
    return await res.json();
  } catch (err) {
    console.error('❌ marquerNettoyage:', err.message);
    return null;
  }
}

// ── Récupérer le dernier nettoyage ───────────────────────────
export async function getDernierNettoyage() {
  try {
    const res = await fetch(`${BASE_URL}/capteurs/nettoyage/dernier`);
    if (!res.ok) throw new Error('Erreur serveur');
    return await res.json();
  } catch (err) {
    console.error('❌ getDernierNettoyage:', err.message);
    return null;
  }
}

// ── Vérifier si le backend est en ligne ─────────────────────
export async function verifierBackend() {
  try {
    const res = await fetch('http://localhost:3001');
    return res.ok;
  } catch {
    return false;
  }
}
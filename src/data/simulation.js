// src/data/simulation.js

export function varier(valeur, min, max, pas = 0.5) {
  const delta = (Math.random() - 0.48) * pas;
  return parseFloat(Math.min(max, Math.max(min, valeur + delta)).toFixed(2));
}

export const valeursDepart = {
  temperature_air: 28.0,
  temperature_panel: 35.0,
  courant: 1.8,
  tension: 12.6,
  humidite: 55.0,
  ldr1: 650,
  ldr2: 620,
  pluie: 0.0,
};

export function statut(valeur, limiteWarning, limiteDanger, sens = 'haut') {
  if (sens === 'haut') {
    if (valeur >= limiteDanger) return 'danger';
    if (valeur >= limiteWarning) return 'warning';
  } else {
    if (valeur <= limiteDanger) return 'danger';
    if (valeur <= limiteWarning) return 'warning';
  }
  return 'ok';
}

// Fonction spécifique pour la température du panneau (seuils plus élevés)
export function statutPanel(valeur) {
  if (valeur >= 85) return 'danger';
  if (valeur >= 70) return 'warning';
  return 'ok';
}
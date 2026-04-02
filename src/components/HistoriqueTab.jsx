// src/components/HistoriqueTab.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import GlassCard from './ui/GlassCard';
import NeonButton from './ui/NeonButton';
import { realtimeDB, auth } from '../config/firebase';
import { ref, get } from 'firebase/database';
import { onAuthStateChanged } from 'firebase/auth';

const HistoriqueTab = () => {
  const { theme } = useTheme();
  const [mesures, setMesures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(50);
  const [filtre, setFiltre] = useState('tous');
  const [recherche, setRecherche] = useState('');

  const chargerHistorique = async (lim = limit) => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        console.warn("User not authenticated");
        setLoading(false);
        return;
      }
      console.log("✅ Auth OK:", user.email);
      const snap = await get(ref(realtimeDB, "capteurs/historique"));
      if (!snap.exists()) {
        console.log("📭 No history found");
        setMesures([]);
        setLoading(false);
        return;
      }
      const val = snap.val();
      const data = Object.entries(val).map(([id, v]) => ({ id, ...v }));
      console.log(`📊 ${data.length} readings loaded from Firebase`);
      const triees = data
        .filter(m => m.timestamp)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, lim);
      setMesures(triees);
    } catch (err) {
      console.error("❌ History:", err.message, err.code);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log("🔐 Auth detected, loading history...");
        chargerHistorique();
      }
    });
    return () => unsub();
  }, []);

  // Filtering
  const mesuresFiltrees = mesures.filter(m => {
    const date = new Date(m.timestamp).toLocaleString('fr-FR');
    const matchRecherche = recherche === '' || date.includes(recherche);
    if (!matchRecherche) return false;
    if (filtre === 'alertes_temp_air') return m.temperature_air >= 55;
    if (filtre === 'alertes_temp_panel') return m.temperature_panel >= 70;
    if (filtre === 'alertes_tension') return m.tension <= 11.5;
    if (filtre === 'alertes_pluie') return m.pluie >= 20;
    return true;
  });

  // Export CSV
  const exportCSV = () => {
    const entetes = ['Date', 'Time', 'Temp Air (°C)', 'Temp Panel (°C)', 'Current (A)', 'Voltage (V)', 'Power (W)', 'Humidity (%)', 'LDR1 (lx)', 'LDR2 (lx)', 'Rainfall (mm/h)'];
    const lignes = mesuresFiltrees.map(m => {
      const dt = new Date(m.timestamp);
      const pu = ((m.courant || 0) * (m.tension || 0)).toFixed(2);
      return [
        dt.toLocaleDateString('fr-FR'),
        dt.toLocaleTimeString('fr-FR'),
        (m.temperature_air || 0).toFixed(1),
        (m.temperature_panel || 0).toFixed(1),
        (m.courant || 0).toFixed(2),
        (m.tension || 0).toFixed(2),
        pu,
        (m.humidite || 0).toFixed(0),
        (m.ldr1 || 0).toFixed(0),
        (m.ldr2 || 0).toFixed(0),
        (m.pluie || 0).toFixed(1),
      ].join(';');
    });
    const csv = [entetes.join(';'), ...lignes].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solarstation_history_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Color based on value
  const couleurTempAir = (v) => v >= 65 ? theme.colors.accent.danger : v >= 55 ? theme.colors.accent.warning : theme.colors.accent.primary;
  const couleurTempPanel = (v) => v >= 85 ? theme.colors.accent.danger : v >= 70 ? theme.colors.accent.warning : '#f97316';
  const couleurTens = (v) => v <= 10.5 ? theme.colors.accent.danger : v <= 11.5 ? theme.colors.accent.warning : theme.colors.accent.primary;
  const couleurPluie = (v) => v >= 50 ? theme.colors.accent.danger : v >= 20 ? theme.colors.accent.warning : '#3b82f6';
  const couleurHum = (v) => v >= 85 ? theme.colors.accent.warning : theme.colors.accent.primary;
  
  const styleCell = (color) => ({
    color,
    fontFamily: theme.typography.fontFamily.mono,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  });

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: theme.colors.text.tertiary }}>
        <div style={{ fontSize: '2rem', marginBottom: '16px' }}>⏳</div>
        <div>Chargement de l'historique...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Toolbar */}
      <GlassCard glow="primary" intensity="low" padding="md" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          {/* Filters */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { val: 'tous', label: 'Toutes' },
              { val: 'alertes_temp_air', label: 'Temp Air ≥ 55°C' },
              { val: 'alertes_temp_panel', label: 'Temp Panel ≥ 70°C' },
              { val: 'alertes_tension', label: 'Tension ≤ 11.5V' },
              { val: 'alertes_pluie', label: 'Pluie ≥ 20 mm/h' },
            ].map(f => (
              <button key={f.val} onClick={() => setFiltre(f.val)} style={{
                padding: '6px 14px',
                borderRadius: theme.borderRadius.full,
                border: `1px solid ${filtre === f.val ? theme.colors.accent.primary : theme.colors.bg[4]}`,
                background: filtre === f.val ? `${theme.colors.accent.primary}20` : theme.colors.bg[2],
                color: filtre === f.val ? theme.colors.accent.primary : theme.colors.text.tertiary,
                fontSize: theme.typography.sizes.xs,
                cursor: 'pointer',
                fontFamily: theme.typography.fontFamily.mono,
                transition: 'all 0.2s ease',
              }}>
                {f.label}
              </button>
            ))}
          </div>
          {/* Search + Limit + Export */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="🔍 Rechercher par date..."
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
              style={{
                padding: '6px 12px',
                background: theme.colors.bg[2],
                border: `1px solid ${theme.colors.bg[4]}`,
                borderRadius: theme.borderRadius.md,
                color: theme.colors.text.primary,
                fontSize: theme.typography.sizes.sm,
                fontFamily: theme.typography.fontFamily.mono,
                outline: 'none',
                width: '200px',
              }}
            />
            <select
              value={limit}
              onChange={e => {
                setLimit(Number(e.target.value));
                chargerHistorique(Number(e.target.value));
              }}
              style={{
                padding: '6px 12px',
                background: theme.colors.bg[2],
                border: `1px solid ${theme.colors.bg[4]}`,
                borderRadius: theme.borderRadius.md,
                color: theme.colors.text.secondary,
                fontSize: theme.typography.sizes.sm,
                cursor: 'pointer',
              }}
            >
              <option value={50}>50 mesures</option>
              <option value={100}>100 mesures</option>
              <option value={200}>200 mesures</option>
            </select>
            <NeonButton variant="primary" size="md" onClick={exportCSV} icon="⬇">
              Exporter CSV
            </NeonButton>
            <NeonButton variant="outline" size="md" onClick={() => chargerHistorique(limit)} icon="↻">
              Rafraîchir
            </NeonButton>
          </div>
        </div>
      </GlassCard>

      {/* Table */}
      <GlassCard glow="primary" intensity="low" padding="none">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: theme.colors.bg[2] }}>
                {['#', 'Date', 'Temp Air', 'Temp Panel', 'Courant', 'Tension', 'Puissance', 'Humidité', 'LDR1', 'LDR2', 'Pluie'].map((h, i) => (
                  <th key={i} style={{
                    padding: '14px 16px',
                    textAlign: i === 0 ? 'center' : 'right',
                    fontSize: theme.typography.sizes.xs,
                    color: theme.colors.text.tertiary,
                    fontFamily: theme.typography.fontFamily.mono,
                    letterSpacing: '0.5px',
                    whiteSpace: 'nowrap',
                    background: theme.colors.bg[2],
                  }}>{h}</th>
                ))}
               </tr>
            </thead>
            <tbody>
              {mesuresFiltrees.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{
                    textAlign: 'center',
                    padding: '60px',
                    color: theme.colors.text.tertiary,
                    fontSize: theme.typography.sizes.sm,
                  }}>
                    📭 Aucune mesure trouvée
                   </td>
                </tr>
              ) : (
                mesuresFiltrees.map((m, index) => {
                  const dt = new Date(m.timestamp);
                  const pu = ((m.courant || 0) * (m.tension || 0)).toFixed(2);
                  const estPair = index % 2 === 0;
                  return (
                    <tr key={m.id} style={{
                      background: estPair ? 'transparent' : `${theme.colors.bg[2]}50`,
                      borderBottom: `1px solid ${theme.colors.bg[3]}`,
                      transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = `${theme.colors.accent.primary}08`}
                    onMouseLeave={e => e.currentTarget.style.background = estPair ? 'transparent' : `${theme.colors.bg[2]}50`}
                    >
                      <td style={{ padding: '12px 16px', textAlign: 'center', fontSize: theme.typography.sizes.xs, color: theme.colors.text.muted, fontFamily: theme.typography.fontFamily.mono }}>
                        {index + 1}
                      </td>
                      <td style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.primary, fontFamily: theme.typography.fontFamily.mono }}>
                          {dt.toLocaleDateString('fr-FR')}
                        </div>
                        <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>
                          {dt.toLocaleTimeString('fr-FR')}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(couleurTempAir(m.temperature_air))}>{(m.temperature_air || 0).toFixed(1)}°C</span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(couleurTempPanel(m.temperature_panel))}>{(m.temperature_panel || 0).toFixed(1)}°C</span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(theme.colors.chart.courant)}>{(m.courant || 0).toFixed(2)} A</span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(couleurTens(m.tension))}>{(m.tension || 0).toFixed(2)} V</span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(theme.colors.accent.secondary)}>{pu} W</span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(couleurHum(m.humidite))}>{(m.humidite || 0).toFixed(0)}%</span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(theme.colors.chart.ldr1)}>{(m.ldr1 || 0).toFixed(0)} lx</span>
                       </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(theme.colors.chart.ldr2)}>{(m.ldr2 || 0).toFixed(0)} lx</span>
                       </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span style={styleCell(couleurPluie(m.pluie))}>{(m.pluie || 0).toFixed(1)} mm/h</span>
                       </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <div style={{ marginTop: '16px', textAlign: 'center', fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>
        {mesuresFiltrees.length} mesure{mesuresFiltrees.length > 1 ? 's' : ''} affichée{mesuresFiltrees.length > 1 ? 's' : ''}
      </div>
    </div>
  );
};

export default HistoriqueTab;
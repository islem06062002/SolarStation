// src/components/StatistiquesTab.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import GlassCard from './ui/GlassCard';
import NeonButton from './ui/NeonButton';
import { realtimeDB, auth } from '../config/firebase';
import { ref, get } from 'firebase/database';
import { onAuthStateChanged } from 'firebase/auth';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const StatistiquesTab = () => {
  const { theme } = useTheme();
  const [mesures, setMesures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onglet, setOnglet] = useState('temperature_air');
  const [statsParJour, setStatsParJour] = useState([]);
  const [statsGlobales, setStatsGlobales] = useState(null);

  // Load all available history
  useEffect(() => {
    const charger = async () => {
      setLoading(true);
      try {
        const q = ref(realtimeDB, 'capteurs/historique');
        const snap = await get(q);
        if (!snap.exists()) {
          setLoading(false);
          return;
        }
        const val = snap.val();
        const data = Object.entries(val).map(([id, v]) => ({ id, ...v }));
        const triees = data.filter(m => m.timestamp).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        console.log(`📊 ${triees.length} readings for stats`);
        setMesures(triees);
        calculerStats(triees);
      } catch (err) {
        console.error('❌ Stats:', err);
      } finally {
        setLoading(false);
      }
    };

    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log("🔐 Auth OK for stats:", user.email);
        charger();
      }
    });
    return () => unsub();
  }, []);

  // Calculate stats per day
  const calculerStats = (data) => {
    const parJour = {};
    data.forEach(m => {
      const jour = new Date(m.timestamp).toLocaleDateString('fr-FR');
      if (!parJour[jour]) parJour[jour] = [];
      parJour[jour].push(m);
    });

    const stats = Object.entries(parJour).map(([jour, ms]) => {
      const vals = (key) => ms.map(m => parseFloat(m[key]) || 0).filter(v => v > 0);
      const min = (arr) => arr.length ? Math.min(...arr) : 0;
      const max = (arr) => arr.length ? Math.max(...arr) : 0;
      const moy = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

      const tempAir = vals('temperature_air');
      const tempPanel = vals('temperature_panel');
      const couras = vals('courant');
      const tensio = vals('tension');
      const humids = vals('humidite');
      const pluies = vals('pluie');
      const puiss = ms.map(m => ((m.courant || 0) * (m.tension || 0)));

      return {
        jour,
        nb: ms.length,
        temperature_air: { min: min(tempAir).toFixed(1), max: max(tempAir).toFixed(1), moy: moy(tempAir).toFixed(1) },
        temperature_panel: { min: min(tempPanel).toFixed(1), max: max(tempPanel).toFixed(1), moy: moy(tempPanel).toFixed(1) },
        courant: { min: min(couras).toFixed(2), max: max(couras).toFixed(2), moy: moy(couras).toFixed(2) },
        tension: { min: min(tensio).toFixed(2), max: max(tensio).toFixed(2), moy: moy(tensio).toFixed(2) },
        humidite: { min: min(humids).toFixed(0), max: max(humids).toFixed(0), moy: moy(humids).toFixed(0) },
        pluie: { min: min(pluies).toFixed(1), max: max(pluies).toFixed(1), moy: moy(pluies).toFixed(1) },
        puissance: { min: min(puiss).toFixed(2), max: max(puiss).toFixed(2), moy: moy(puiss).toFixed(2) },
        energie: (puiss.reduce((a, b) => a + b, 0) * 2 / 3600).toFixed(3),
      };
    });
    setStatsParJour(stats.reverse());

    if (data.length > 0) {
      const allTempAir = data.map(m => parseFloat(m.temperature_air) || 0);
      const allTempPanel = data.map(m => parseFloat(m.temperature_panel) || 0);
      const allPuis = data.map(m => (m.courant || 0) * (m.tension || 0));
      const allPluies = data.map(m => parseFloat(m.pluie) || 0);
      setStatsGlobales({
        totalMesures: data.length,
        tempAirMin: Math.min(...allTempAir).toFixed(1),
        tempAirMax: Math.max(...allTempAir).toFixed(1),
        tempAirMoy: (allTempAir.reduce((a, b) => a + b, 0) / allTempAir.length).toFixed(1),
        tempPanelMin: Math.min(...allTempPanel).toFixed(1),
        tempPanelMax: Math.max(...allTempPanel).toFixed(1),
        tempPanelMoy: (allTempPanel.reduce((a, b) => a + b, 0) / allTempPanel.length).toFixed(1),
        energieTotale: (allPuis.reduce((a, b) => a + b, 0) * 2 / 3600).toFixed(3),
        puissanceMax: Math.max(...allPuis).toFixed(2),
        puissanceMoy: (allPuis.reduce((a, b) => a + b, 0) / allPuis.length).toFixed(2),
        pluieMax: Math.max(...allPluies).toFixed(1),
        pluieMoy: (allPluies.reduce((a, b) => a + b, 0) / allPluies.length).toFixed(1),
        nbJours: Object.keys(data.reduce((acc, m) => {
          const j = new Date(m.timestamp).toLocaleDateString('fr-FR');
          acc[j] = true;
          return acc;
        }, {})).length,
      });
    }
  };

  // Data for chart per day
  const donneesGraphique = statsParJour.map(s => ({
    jour: s.jour,
    min: parseFloat(s[onglet]?.min || 0),
    max: parseFloat(s[onglet]?.max || 0),
    moyenne: parseFloat(s[onglet]?.moy || 0),
  }));

  // Tab configuration
  const onglets = [
    { val: 'temperature_air', label: 'Température Air', unite: '°C', color: theme.colors.chart.temp },
    { val: 'temperature_panel', label: 'Température Panneau', unite: '°C', color: '#f97316' },
    { val: 'tension', label: 'Tension', unite: 'V', color: theme.colors.chart.tension },
    { val: 'courant', label: 'Courant', unite: 'A', color: theme.colors.chart.courant },
    { val: 'puissance', label: 'Puissance', unite: 'W', color: theme.colors.accent.secondary },
    { val: 'humidite', label: 'Humidité', unite: '%', color: theme.colors.chart.humidite },
    { val: 'pluie', label: 'Pluie', unite: 'mm/h', color: '#3b82f6' },
  ];
  const ongletActif = onglets.find(o => o.val === onglet);

  // Export stats CSV
  const exportStatsCSV = () => {
    const entetes = ['Jour', 'Nb mesures', 'Temp Air Min', 'Temp Air Max', 'Temp Air Moy', 'Temp Panel Min', 'Temp Panel Max', 'Temp Panel Moy', 'Tension Moy', 'Puissance Moy', 'Puissance Max', 'Pluie Moy (mm/h)', 'Énergie (Wh)'];
    const lignes = statsParJour.map(s => [
      s.jour, s.nb,
      s.temperature_air.min, s.temperature_air.max, s.temperature_air.moy,
      s.temperature_panel.min, s.temperature_panel.max, s.temperature_panel.moy,
      s.tension.moy, s.puissance.moy, s.puissance.max,
      s.pluie.moy, s.energie,
    ].join(';'));
    const csv = [entetes.join(';'), ...lignes].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solarstation_statistics_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px', color: theme.colors.text.tertiary }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>📊</div>
        <div>Calcul des statistiques...</div>
      </div>
    );
  }

  if (!statsGlobales) {
    return (
      <div style={{ textAlign: 'center', padding: '80px', color: theme.colors.text.tertiary }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>📭</div>
        <div>Aucune donnée disponible - Démarrez la simulation ou connectez l'ESP32</div>
      </div>
    );
  }

  return (
    <div>
      {/* Global KPIs */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {[
          { label: 'Total mesures', value: statsGlobales.totalMesures, unit: '', color: theme.colors.accent.primary, icon: '📊' },
          { label: 'Jours de données', value: statsGlobales.nbJours, unit: 'jours', color: theme.colors.accent.tertiary, icon: '📅' },
          { label: 'Temp Air max', value: statsGlobales.tempAirMax, unit: '°C', color: theme.colors.accent.danger, icon: '🌡️' },
          { label: 'Temp Air min', value: statsGlobales.tempAirMin, unit: '°C', color: theme.colors.accent.primary, icon: '🌡️' },
          { label: 'Temp Panel max', value: statsGlobales.tempPanelMax, unit: '°C', color: theme.colors.accent.danger, icon: '🔆' },
          { label: 'Temp Panel min', value: statsGlobales.tempPanelMin, unit: '°C', color: theme.colors.accent.primary, icon: '🔆' },
          { label: 'Puissance max', value: statsGlobales.puissanceMax, unit: 'W', color: theme.colors.accent.secondary, icon: '⚡' },
          { label: 'Puissance moy', value: statsGlobales.puissanceMoy, unit: 'W', color: theme.colors.chart.courant, icon: '💡' },
          { label: 'Pluie max', value: statsGlobales.pluieMax, unit: 'mm/h', color: '#ef4444', icon: '🌧️' },
          { label: 'Pluie moy', value: statsGlobales.pluieMoy, unit: 'mm/h', color: '#3b82f6', icon: '💧' },
        ].map((kpi, i) => (
          <GlassCard key={i} glow="primary" intensity="low">
            <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary, marginBottom: '8px' }}>
              {kpi.icon} {kpi.label}
            </div>
            <div style={{ fontSize: theme.typography.sizes['2xl'], fontWeight: theme.typography.weights.bold, color: kpi.color }}>
              {kpi.value}
              <span style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.tertiary, marginLeft: '4px' }}>{kpi.unit}</span>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Chart selector */}
      <GlassCard glow="primary" intensity="low" padding="md" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {onglets.map(o => (
              <button key={o.val} onClick={() => setOnglet(o.val)} style={{
                padding: '6px 14px',
                borderRadius: theme.borderRadius.full,
                border: `1px solid ${onglet === o.val ? o.color : theme.colors.bg[4]}`,
                background: onglet === o.val ? `${o.color}20` : theme.colors.bg[2],
                color: onglet === o.val ? o.color : theme.colors.text.tertiary,
                fontSize: theme.typography.sizes.xs,
                cursor: 'pointer',
                fontFamily: theme.typography.fontFamily.mono,
                transition: 'all 0.2s ease',
              }}>
                {o.label}
              </button>
            ))}
          </div>
          <NeonButton variant="primary" size="md" onClick={exportStatsCSV} icon="⬇">
            Exporter Stats CSV
          </NeonButton>
        </div>
      </GlassCard>

      {/* Min/max/avg chart per day */}
      {donneesGraphique.length > 0 && (
        <GlassCard glow="primary" intensity="medium" style={{ marginBottom: '24px' }}>
          <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>
              📈 {ongletActif.label} — Min / Max / Moyenne par jour
            </h3>
            <span style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary, fontFamily: theme.typography.fontFamily.mono }}>
              {donneesGraphique.length} jour{donneesGraphique.length > 1 ? 's' : ''}
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={donneesGraphique} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={`${theme.colors.bg[4]}60`} />
              <XAxis dataKey="jour" tick={{ fill: theme.colors.text.tertiary, fontSize: 11 }} />
              <YAxis tick={{ fill: theme.colors.text.tertiary, fontSize: 11 }} unit={ongletActif.unite} />
              <Tooltip
                contentStyle={{
                  background: theme.colors.bg[2],
                  border: `1px solid ${theme.colors.bg[4]}`,
                  borderRadius: '8px',
                  color: theme.colors.text.primary
                }}
                formatter={(val) => [`${val} ${ongletActif.unite}`, '']}
              />
              <Legend wrapperStyle={{ color: theme.colors.text.secondary, fontSize: '12px' }} />
              <Bar dataKey="min" name="Minimum" fill={`${ongletActif.color}60`} radius={[4, 4, 0, 0]} />
              <Bar dataKey="moyenne" name="Moyenne" fill={ongletActif.color} radius={[4, 4, 0, 0]} />
              <Bar dataKey="max" name="Maximum" fill={`${ongletActif.color}90`} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      )}

      {/* Detailed stats table per day */}
      <GlassCard glow="primary" intensity="low" padding="none">
        <div style={{ padding: '16px 20px', borderBottom: `1px solid ${theme.colors.bg[4]}` }}>
          <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>
            📋 Statistiques détaillées par jour
          </h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: theme.colors.bg[2] }}>
                {['Jour', 'Nb', 'Temp Air Min', 'Temp Air Max', 'Temp Air Moy', 'Temp Panel Min', 'Temp Panel Max', 'Temp Panel Moy', 'Tension Moy', 'Puissance Moy', 'Puissance Max', 'Pluie Moy', 'Énergie'].map((h, i) => (
                  <th key={i} style={{
                    padding: '12px 16px',
                    textAlign: i === 0 ? 'left' : 'right',
                    fontSize: theme.typography.sizes.xs,
                    color: theme.colors.text.tertiary,
                    fontFamily: theme.typography.fontFamily.mono,
                    whiteSpace: 'nowrap',
                    borderBottom: `2px solid ${theme.colors.bg[4]}`,
                  }}>{h}</th>
                ))}
               </tr>
            </thead>
            <tbody>
              {statsParJour.map((s, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${theme.colors.bg[3]}` }}
                  onMouseEnter={e => e.currentTarget.style.background = `${theme.colors.accent.primary}08`}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 16px', color: theme.colors.text.primary, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.jour}
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.accent.tertiary, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.nb}
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.accent.primary, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.temperature_air.min}°C
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.accent.danger, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.temperature_air.max}°C
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.accent.info, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.temperature_air.moy}°C
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: '#f97316', fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.temperature_panel.min}°C
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.accent.danger, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.temperature_panel.max}°C
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: '#f97316', fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.temperature_panel.moy}°C
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.chart.tension, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.tension.moy} V
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.chart.courant, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.puissance.moy} W
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.accent.secondary, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.puissance.max} W
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: '#3b82f6', fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm }}>
                    {s.pluie?.moy ?? '--'} mm/h
                   </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: theme.colors.accent.primary, fontFamily: theme.typography.fontFamily.mono, fontSize: theme.typography.sizes.sm, fontWeight: theme.typography.weights.bold }}>
                    {s.energie} Wh
                   </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

export default StatistiquesTab;
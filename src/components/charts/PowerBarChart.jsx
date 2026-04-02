// src/components/charts/PowerBarChart.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

// ── Tooltip custom ──────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label, theme }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value ?? 0;
  const avg = payload[1]?.value ?? 0;
  const isPeak = payload[0]?.payload?.isPeak;

  return (
    <div style={{
      background: theme.colors.bg[2],
      border: `1px solid ${isPeak ? theme.colors.accent.warning : theme.colors.bg[4]}`,
      borderRadius: theme.borderRadius.lg,
      padding: '12px 16px',
      boxShadow: theme.shadows.lg,
      minWidth: '140px',
    }}>
      <p style={{
        color: theme.colors.text.tertiary,
        fontSize: theme.typography.sizes.xs,
        fontFamily: theme.typography.fontFamily.mono,
        marginBottom: '8px',
      }}>{label}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
          <span style={{ color: theme.colors.text.secondary, fontSize: theme.typography.sizes.xs }}>Puissance</span>
          <span style={{
            color: isPeak ? theme.colors.accent.warning : theme.colors.accent.secondary,
            fontFamily: theme.typography.fontFamily.mono,
            fontWeight: 700,
            fontSize: theme.typography.sizes.sm,
          }}>{val.toFixed(2)} W</span>
        </div>
        {isPeak && (
          <div style={{
            marginTop: '4px',
            padding: '3px 8px',
            background: `${theme.colors.accent.warning}20`,
            borderRadius: theme.borderRadius.sm,
            color: theme.colors.accent.warning,
            fontSize: theme.typography.sizes.xs,
            fontFamily: theme.typography.fontFamily.mono,
            textAlign: 'center',
          }}>⚡ PIC</div>
        )}
      </div>
    </div>
  );
};

// ── Composant principal ─────────────────────────────────────────────────────
const PowerBarChart = ({ puissanceActuelle = 0 }) => {
  const { theme } = useTheme();

  // Historique heure par heure : on accumule la moyenne par tranche de 60s
  const [hourlyData, setHourlyData] = useState(() => {
    // Pré-remplir avec 24 tranches vides pour la session
    const now = new Date();
    return Array.from({ length: 24 }, (_, i) => {
      const h = new Date(now);
      h.setHours(now.getHours() - (23 - i), 0, 0, 0);
      return {
        heure: h.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        puissance: 0,
        count: 0,
        isPeak: false,
      };
    });
  });

  const accRef = useRef({ sum: 0, count: 0, lastSlot: -1 });

  // Accumulation toutes les 2 secondes (sync avec la simulation)
  useEffect(() => {
    if (puissanceActuelle <= 0) return;

    const now = new Date();
    const slotIndex = now.getHours(); // tranche = heure courante

    const acc = accRef.current;
    if (acc.lastSlot !== slotIndex) {
      // Nouvelle heure → reset accumulateur
      acc.sum = 0;
      acc.count = 0;
      acc.lastSlot = slotIndex;
    }

    acc.sum += puissanceActuelle;
    acc.count += 1;
    const moyenne = acc.sum / acc.count;

    setHourlyData(prev => {
      const updated = prev.map(slot => {
        const slotHour = parseInt(slot.heure.split(':')[0], 10);
        if (slotHour === slotIndex) {
          return { ...slot, puissance: parseFloat(moyenne.toFixed(2)) };
        }
        return slot;
      });

      // Marquer le pic
      const maxVal = Math.max(...updated.map(d => d.puissance));
      return updated.map(d => ({ ...d, isPeak: d.puissance === maxVal && maxVal > 0 }));
    });
  }, [puissanceActuelle]);

  // Stats
  const nonZero    = hourlyData.filter(d => d.puissance > 0);
  const totalWh    = hourlyData.reduce((s, d) => s + d.puissance, 0).toFixed(1);
  const peakW      = Math.max(...hourlyData.map(d => d.puissance)).toFixed(2);
  const avgW       = nonZero.length
    ? (nonZero.reduce((s, d) => s + d.puissance, 0) / nonZero.length).toFixed(2)
    : '0.00';
  const avgLine    = parseFloat(avgW);

  // Couleur de barre selon valeur
  const getColor = (entry) => {
    if (entry.isPeak)           return theme.colors.accent.warning;
    if (entry.puissance > 18)   return theme.colors.accent.danger;
    if (entry.puissance > 12)   return theme.colors.accent.secondary;
    if (entry.puissance > 0)    return theme.colors.accent.primary;
    return theme.colors.bg[4];
  };

  return (
    <div style={{
      background: theme.gradients.card,
      border: `1px solid ${theme.colors.bg[4]}`,
      borderRadius: theme.borderRadius.xl,
      padding: '20px',
      boxShadow: theme.shadows.md,
    }}>
      {/* ── Titre ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '20px', paddingBottom: '14px',
        borderBottom: `1px solid ${theme.colors.bg[4]}`,
        flexWrap: 'wrap', gap: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px',
            borderRadius: theme.borderRadius.lg,
            background: `${theme.colors.accent.secondary}20`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px',
          }}>📊</div>
          <div>
            <div style={{
              fontSize: theme.typography.sizes.lg,
              fontWeight: theme.typography.weights.semibold,
              color: theme.colors.text.primary,
            }}>Puissance par heure</div>
            <div style={{
              fontSize: theme.typography.sizes.xs,
              color: theme.colors.text.muted,
              fontFamily: theme.typography.fontFamily.mono,
            }}>Moyenne horaire · session en cours</div>
          </div>
        </div>

        {/* Légende couleurs */}
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
          {[
            { color: theme.colors.accent.primary,   label: '≤ 12 W' },
            { color: theme.colors.accent.secondary,  label: '12–18 W' },
            { color: theme.colors.accent.danger,     label: '> 18 W' },
            { color: theme.colors.accent.warning,    label: 'Pic' },
          ].map(({ color, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: color }} />
              <span style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary, fontFamily: theme.typography.fontFamily.mono }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Stats KPI ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '12px', marginBottom: '20px',
      }}>
        {[
          { icon: '⚡', label: 'Puissance actuelle', value: `${puissanceActuelle.toFixed(2)} W`, color: theme.colors.accent.primary },
          { icon: '🏆', label: 'Pic journalier',     value: `${peakW} W`,                        color: theme.colors.accent.warning },
          { icon: '∅',  label: 'Moyenne active',     value: `${avgW} W`,                         color: theme.colors.accent.info },
        ].map(({ icon, label, value, color }) => (
          <div key={label} style={{
            background: theme.colors.bg[1],
            border: `1px solid ${theme.colors.bg[4]}`,
            borderRadius: theme.borderRadius.lg,
            padding: '12px 14px',
            transition: theme.animations.transition,
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.boxShadow = `0 0 14px ${color}20`; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = theme.colors.bg[4]; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <div style={{ fontSize: '1.1rem', marginBottom: '6px' }}>{icon}</div>
            <div style={{
              fontSize: theme.typography.sizes['2xl'],
              fontWeight: theme.typography.weights.bold,
              color, fontFamily: theme.typography.fontFamily.mono,
              marginBottom: '2px',
            }}>{value}</div>
            <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.muted }}>{label}</div>
          </div>
        ))}
      </div>

      {/* ── Graphique barres ── */}
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={hourlyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={theme.colors.bg[4]}
            vertical={false}
          />
          <XAxis
            dataKey="heure"
            tick={{ fill: theme.colors.text.tertiary, fontSize: 9, fontFamily: theme.typography.fontFamily.mono }}
            tickLine={false}
            axisLine={{ stroke: theme.colors.bg[4] }}
            interval={2}
          />
          <YAxis
            domain={[0, 25]}
            tick={{ fill: theme.colors.text.tertiary, fontSize: 9, fontFamily: theme.typography.fontFamily.mono }}
            tickLine={false}
            axisLine={{ stroke: theme.colors.bg[4] }}
            width={36}
            tickFormatter={v => `${v}W`}
          />
          <Tooltip content={<CustomTooltip theme={theme} />} cursor={{ fill: `${theme.colors.accent.primary}08` }} />

          {/* Ligne moyenne */}
          {avgLine > 0 && (
            <ReferenceLine
              y={avgLine}
              stroke={theme.colors.accent.info}
              strokeDasharray="6 3"
              strokeWidth={1.5}
              label={{
                value: `moy ${avgW}W`,
                position: 'insideTopRight',
                fill: theme.colors.accent.info,
                fontSize: 9,
                fontFamily: theme.typography.fontFamily.mono,
              }}
            />
          )}

          <Bar dataKey="puissance" radius={[4, 4, 0, 0]} maxBarSize={28}>
            {hourlyData.map((entry, index) => (
              <Cell key={index} fill={getColor(entry)} fillOpacity={entry.puissance > 0 ? 1 : 0.15} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* ── Barre de progression heure courante ── */}
      <div style={{
        marginTop: '16px',
        padding: '12px 16px',
        background: theme.colors.bg[1],
        borderRadius: theme.borderRadius.lg,
        border: `1px solid ${theme.colors.bg[4]}`,
        display: 'flex', alignItems: 'center', gap: '14px',
      }}>
        <span style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>⏱ Heure en cours</span>
        <div style={{ flex: 1, height: '6px', borderRadius: theme.borderRadius.full, background: theme.colors.bg[4], overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${Math.min(100, (puissanceActuelle / 25) * 100)}%`,
            background: `linear-gradient(90deg, ${theme.colors.accent.primary}, ${theme.colors.accent.secondary})`,
            borderRadius: theme.borderRadius.full,
            transition: 'width 0.6s ease',
            boxShadow: `0 0 8px ${theme.colors.accent.primary}60`,
          }} />
        </div>
        <span style={{
          fontSize: theme.typography.sizes.sm,
          fontFamily: theme.typography.fontFamily.mono,
          fontWeight: theme.typography.weights.bold,
          color: theme.colors.accent.secondary,
          whiteSpace: 'nowrap',
        }}>
          {puissanceActuelle.toFixed(2)} W
        </span>
      </div>
    </div>
  );
};

export default PowerBarChart;
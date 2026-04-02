// src/components/AlertePluie.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

export const AlertePluie = ({ pluie = 0 }) => {
  const { theme } = useTheme();
  const [dismissed, setDismissed] = useState(false);

  let urgence = 0;
  if (pluie >= 20 && pluie < 50) urgence = 1;
  if (pluie >= 50) urgence = 2;

  useEffect(() => {
    if (urgence === 0) setDismissed(false);
  }, [urgence]);

  if (urgence === 0 || dismissed) return null;

  const couleur = urgence === 2 ? theme.colors.accent.danger : theme.colors.accent.warning;
  const pct = Math.min(100, (pluie / 100) * 100);

  return (
    <div style={{
      background: `linear-gradient(135deg, ${couleur}10 0%, ${theme.colors.bg[2]} 100%)`,
      border: `1px solid ${couleur}50`,
      borderLeft: `4px solid ${couleur}`,
      borderRadius: theme.borderRadius.xl,
      padding: '18px 20px',
      marginBottom: '20px',
      boxShadow: `0 4px 20px ${couleur}20`,
      transition: theme.animations.transition,
      animation: 'slideInDown 0.4s ease',
    }}>
      <style>{`
        @keyframes slideInDown {
          from { opacity: 0; transform: translateY(-12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 0 0 ${couleur}40; }
          50% { box-shadow: 0 0 0 6px ${couleur}00; }
        }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ fontSize: '1.4rem', animation: urgence === 2 ? 'pulseGlow 2s infinite' : 'none' }}>
            {urgence === 2 ? '⛈️' : '🌧️'}
          </div>
          <div>
            <div style={{
              fontSize: theme.typography.sizes.base,
              fontWeight: theme.typography.weights.semibold,
              color: couleur,
              fontFamily: theme.typography.fontFamily.primary,
              marginBottom: '2px',
            }}>
              {urgence === 2 ? 'Alerte pluie torrentielle - risque d\'infiltration!' : 'Pluie modérée'}
            </div>
            <div style={{
              fontSize: theme.typography.sizes.xs,
              color: theme.colors.text.tertiary,
              fontFamily: theme.typography.fontFamily.mono,
            }}>
              Intensité: {pluie.toFixed(1)} mm/h
              {urgence === 2 ? ' ⚠️ Risque d\'infiltration d\'eau' : ' 📊 Surveiller'}
            </div>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          style={{
            padding: '8px 16px',
            borderRadius: theme.borderRadius.lg,
            border: `1px solid ${couleur}60`,
            background: `${couleur}15`,
            color: couleur,
            cursor: 'pointer',
            fontFamily: theme.typography.fontFamily.mono,
            fontSize: theme.typography.sizes.xs,
            fontWeight: theme.typography.weights.semibold,
            transition: theme.animations.transition,
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = `${couleur}30`;
            e.currentTarget.style.boxShadow = `0 0 12px ${couleur}40`;
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = `${couleur}15`;
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          Fermer
        </button>
      </div>

      {/* Barre de progression pluie */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>
            Intensité des précipitations
          </span>
          <span style={{ fontSize: theme.typography.sizes.xs, fontFamily: theme.typography.fontFamily.mono, color: couleur }}>
            {pluie.toFixed(1)} mm/h / 100 mm/h max
          </span>
        </div>
        <div style={{ height: '8px', borderRadius: theme.borderRadius.full, background: theme.colors.bg[4], overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${pct}%`,
            borderRadius: theme.borderRadius.full,
            background: urgence === 2 ? `linear-gradient(90deg, ${theme.colors.accent.warning}, ${theme.colors.accent.danger})` : `linear-gradient(90deg, #3b82f6, ${couleur})`,
            transition: 'width 1s ease',
            boxShadow: `0 0 10px ${couleur}60`,
          }} />
        </div>
      </div>

      {/* Informations supplémentaires */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '10px',
        padding: '12px',
        background: theme.colors.bg[1],
        borderRadius: theme.borderRadius.lg,
        border: `1px solid ${theme.colors.bg[4]}`,
      }}>
        {[
          { label: 'Intensité actuelle', value: `${pluie.toFixed(1)} mm/h` },
          { label: 'Statut', value: urgence === 2 ? 'TORRENTIELLE' : 'MODÉRÉE' },
          { label: 'Seuil', value: urgence === 2 ? '≥ 50 mm/h' : '≥ 20 mm/h' },
        ].map(({ label, value }) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.muted, marginBottom: '4px' }}>{label}</div>
            <div style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.primary, fontFamily: theme.typography.fontFamily.mono, fontWeight: theme.typography.weights.semibold }}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertePluie;
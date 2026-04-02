// src/components/CarteKPI.jsx
import React from 'react';
import { useTheme } from '../context/ThemeContext';
import AnimatedNumber from './ui/AnimatedNumber';

export default function CarteKPI({ icone, label, valeur, unite, etat }) {
  const { theme } = useTheme();
  
  const couleur = etat === 'danger' ? theme.colors.accent.danger
    : etat === 'warning' ? theme.colors.accent.warning
    : theme.colors.accent.primary;

  return (
    <div style={{
      background: theme.colors.bg[2],
      border: `1px solid ${couleur}40`,
      borderRadius: theme.borderRadius.lg,
      padding: '16px 14px',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      transition: theme.animations.transition,
    }}>
      <div style={{ fontSize: '0.7rem', color: theme.colors.text.tertiary, textTransform: 'uppercase', letterSpacing: 1 }}>
        {icone} {label}
      </div>
      <div style={{ fontSize: '1.9rem', fontWeight: 700, color: couleur, lineHeight: 1 }}>
        <AnimatedNumber value={parseFloat(valeur)} format={(v) => v.toFixed(unite === 'mm/h' ? 1 : 1)} />
        <span style={{ fontSize: '0.85rem', color: theme.colors.text.muted, marginLeft: 4 }}>{unite}</span>
      </div>
      <div style={{
        fontSize: '0.65rem', padding: '2px 8px', borderRadius: 20,
        background: `${couleur}15`, color: couleur,
        border: `1px solid ${couleur}30`, width: 'fit-content'
      }}>
        {etat === 'danger' ? '⚠️ CRITIQUE' : etat === 'warning' ? '⚠️ ATTENTION' : '✓ NORMAL'}
      </div>
    </div>
  );
}
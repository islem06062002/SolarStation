// src/components/ui/ThemeToggle.jsx
import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle = () => {
  const { mode, toggleTheme, theme } = useTheme();
  const isDark = mode === 'dark';

  return (
    <button
      onClick={toggleTheme}
      title={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 14px',
        borderRadius: theme.borderRadius.full,
        border: `1px solid ${theme.colors.bg[4]}`,
        background: theme.colors.bg[2],
        cursor: 'pointer',
        transition: theme.animations.transition,
        color: theme.colors.text.secondary,
        fontFamily: theme.typography.fontFamily.mono,
        fontSize: theme.typography.sizes.sm,
        fontWeight: theme.typography.weights.medium,
        boxShadow: theme.shadows.sm,
        position: 'relative',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = theme.colors.bg[3];
        e.currentTarget.style.borderColor = theme.colors.accent.primary;
        e.currentTarget.style.color = theme.colors.accent.primary;
        e.currentTarget.style.boxShadow = theme.shadows.glow;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = theme.colors.bg[2];
        e.currentTarget.style.borderColor = theme.colors.bg[4];
        e.currentTarget.style.color = theme.colors.text.secondary;
        e.currentTarget.style.boxShadow = theme.shadows.sm;
      }}
    >
      {/* Track */}
      <div style={{
        width: '36px',
        height: '20px',
        borderRadius: '10px',
        background: isDark
          ? `linear-gradient(135deg, #1a2135, #232b42)`
          : `linear-gradient(135deg, #87ceeb, #ffd700)`,
        position: 'relative',
        transition: theme.animations.transition,
        border: `1px solid ${isDark ? '#232b42' : '#c8d4e8'}`,
        flexShrink: 0,
      }}>
        {/* Thumb */}
        <div style={{
          position: 'absolute',
          top: '2px',
          left: isDark ? '2px' : '16px',
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          background: isDark
            ? `radial-gradient(circle, #b3c7e5, #6e8bb8)`
            : `radial-gradient(circle, #fff7d6, #ffd700)`,
          transition: theme.animations.transition,
          boxShadow: isDark
            ? '0 0 6px rgba(179,199,229,0.4)'
            : '0 0 8px rgba(255,215,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '8px',
        }}>
          {isDark ? '🌙' : '☀️'}
        </div>

        {/* Stars (dark) or clouds (light) decoration */}
        {isDark ? (
          <>
            <div style={{ position: 'absolute', top: '3px', right: '4px', width: '2px', height: '2px', borderRadius: '50%', background: '#fff', opacity: 0.6 }} />
            <div style={{ position: 'absolute', top: '7px', right: '7px', width: '1px', height: '1px', borderRadius: '50%', background: '#fff', opacity: 0.4 }} />
          </>
        ) : (
          <div style={{ position: 'absolute', top: '5px', left: '3px', fontSize: '6px', opacity: 0.5 }}>☁</div>
        )}
      </div>

      <span style={{ fontSize: '0.75rem' }}>
        {isDark ? 'Mode sombre' : 'Mode clair'}
      </span>
    </button>
  );
};

export default ThemeToggle;
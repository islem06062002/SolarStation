// src/components/ui/StatusBadge.jsx
import React from 'react';
import theme from '../../config/theme';

const StatusBadge = ({ status, size = 'md', pulse = false, children }) => {
  const statuses = {
    ok: {
      color: theme.colors.accent.primary,
      label: 'NORMAL',
      icon: '✓',
      gradient: 'linear-gradient(135deg, #00f0b5 0%, #00c48c 100%)',
    },
    warning: {
      color: theme.colors.accent.warning,
      label: 'ATTENTION',
      icon: '⚠',
      gradient: 'linear-gradient(135deg, #ffd966 0%, #fbbf24 100%)',
    },
    danger: {
      color: theme.colors.accent.danger,
      label: 'CRITIQUE',
      icon: '⚠',
      gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ef4444 100%)',
    },
    info: {
      color: theme.colors.accent.info,
      label: 'INFO',
      icon: 'ℹ',
      gradient: 'linear-gradient(135deg, #6bcbff 0%, #3b82f6 100%)',
    },
  };

  const sizes = {
    sm: { padding: '2px 8px', fontSize: theme.typography.sizes.xs, iconSize: '0.8rem' },
    md: { padding: '4px 12px', fontSize: theme.typography.sizes.sm, iconSize: '0.9rem' },
    lg: { padding: '6px 16px', fontSize: theme.typography.sizes.base, iconSize: '1rem' },
  };

  const current = statuses[status] || statuses.ok;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: sizes[size].padding,
        background: `${current.color}15`,
        border: `1px solid ${current.color}30`,
        borderRadius: theme.borderRadius.full,
        color: current.color,
        fontSize: sizes[size].fontSize,
        fontFamily: theme.typography.fontFamily.mono,
        fontWeight: theme.typography.weights.semibold,
        letterSpacing: '0.5px',
        position: 'relative',
        overflow: 'hidden',
        backdropFilter: 'blur(5px)',
      }}
    >
      {pulse && (
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '100%',
            height: '100%',
            background: `radial-gradient(circle at center, ${current.color}40 0%, transparent 70%)`,
            transform: 'translate(-50%, -50%)',
            animation: 'pulse 2s infinite',
            pointerEvents: 'none',
          }}
        />
      )}
      
      <span style={{ fontSize: sizes[size].iconSize }}>{current.icon}</span>
      
      {children || current.label}
      
      <style jsx>{`
        @keyframes pulse {
          0% {
            opacity: 0.5;
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            opacity: 0.2;
            transform: translate(-50%, -50%) scale(1.5);
          }
          100% {
            opacity: 0.5;
            transform: translate(-50%, -50%) scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default StatusBadge;
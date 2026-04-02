// src/components/ui/ProgressBar.jsx
import React from 'react';
import theme from '../../config/theme';

const ProgressBar = ({ 
  value, 
  max = 100,
  height = '8px',
  gradient = true,
  showValue = false,
  animate = true,
  color,
  className = '',
  style = {},
}) => {
  const percentage = Math.min(100, (value / max) * 100);
  
  const getColor = () => {
    if (color) return color;
    if (percentage >= 90) return theme.colors.accent.danger;
    if (percentage >= 70) return theme.colors.accent.warning;
    return theme.colors.accent.primary;
  };

  const barColor = getColor();
  const gradientStyle = gradient
    ? `linear-gradient(90deg, ${theme.colors.accent.primary}, ${barColor})`
    : barColor;

  return (
    <div
      className={className}
      style={{
        width: '100%',
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          height,
          background: theme.colors.bg[3],
          borderRadius: theme.borderRadius.full,
          overflow: 'hidden',
          boxShadow: theme.shadows.inner,
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: '100%',
            background: gradientStyle,
            borderRadius: theme.borderRadius.full,
            transition: animate ? 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Shimmer effect */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
              transform: 'translateX(-100%)',
              animation: animate ? 'shimmer 2s infinite' : 'none',
            }}
          />
        </div>
      </div>
      
      {showValue && (
        <div
          style={{
            marginTop: '4px',
            fontSize: theme.typography.sizes.xs,
            color: theme.colors.text.tertiary,
            fontFamily: theme.typography.fontFamily.mono,
            textAlign: 'right',
          }}
        >
          {value} / {max} ({percentage.toFixed(0)}%)
        </div>
      )}

      <style jsx>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
};

export default ProgressBar;
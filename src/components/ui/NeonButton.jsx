// src/components/ui/NeonButton.jsx
import React from 'react';
import theme from '../../config/theme';

const NeonButton = ({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  disabled = false,
  className = '',
  style = {},
}) => {
  const variants = {
    primary: {
      background: theme.gradients.button,
      color: theme.colors.bg[0],
      glow: theme.colors.accent.primary,
      hoverBg: theme.gradients.buttonHover,
    },
    secondary: {
      background: 'transparent',
      color: theme.colors.accent.secondary,
      border: `1px solid ${theme.colors.accent.secondary}`,
      glow: theme.colors.accent.secondary,
      hoverBg: `linear-gradient(135deg, ${theme.colors.accent.secondary}15 0%, transparent 100%)`,
    },
    danger: {
      background: 'transparent',
      color: theme.colors.accent.danger,
      border: `1px solid ${theme.colors.accent.danger}`,
      glow: theme.colors.accent.danger,
      hoverBg: `linear-gradient(135deg, ${theme.colors.accent.danger}15 0%, transparent 100%)`,
    },
    outline: {
      background: 'transparent',
      color: theme.colors.text.secondary,
      border: `1px solid ${theme.colors.bg[4]}`,
      glow: theme.colors.text.primary,
      hoverBg: theme.colors.bg[3],
    },
  };

  const sizes = {
    sm: { padding: '6px 12px', fontSize: theme.typography.sizes.xs },
    md: { padding: '8px 16px', fontSize: theme.typography.sizes.sm },
    lg: { padding: '10px 20px', fontSize: theme.typography.sizes.base },
    xl: { padding: '12px 24px', fontSize: theme.typography.sizes.lg },
  };

  const variantStyle = variants[variant] || variants.primary;

  return (
    <button
      className={`neon-button ${className}`}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...sizes[size],
        width: fullWidth ? '100%' : 'auto',
        background: variantStyle.background,
        color: variantStyle.color,
        border: variantStyle.border || 'none',
        borderRadius: theme.borderRadius.lg,
        fontFamily: theme.typography.fontFamily.primary,
        fontWeight: theme.typography.weights.semibold,
        letterSpacing: '0.5px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        position: 'relative',
        overflow: 'hidden',
        transition: theme.animations.transition,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: icon ? '8px' : '0',
        flexDirection: iconPosition === 'left' ? 'row' : 'row-reverse',
        ...style,
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        if (variantStyle.hoverBg) {
          e.currentTarget.style.background = variantStyle.hoverBg;
        }
        e.currentTarget.style.boxShadow = `0 0 20px ${variantStyle.glow}`;
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = variantStyle.background;
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {icon && <span style={{ fontSize: '1.2em' }}>{icon}</span>}
      {children}
      
      <style jsx>{`
        .neon-button::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          transform: translate(-50%, -50%);
          transition: width 0.3s, height 0.3s;
        }
        
        .neon-button:active::after {
          width: 200px;
          height: 200px;
        }
      `}</style>
    </button>
  );
};

export default NeonButton;
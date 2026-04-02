// src/components/ui/GlassCard.jsx
import React, { useState } from 'react';
import theme from '../../config/theme';

const GlassCard = ({ 
  children, 
  glow = 'primary',
  intensity = 'medium',
  onClick,
  className = '',
  style = {},
  hoverEffect = true,
  padding = 'lg',
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const glowColors = {
    primary: theme.colors.accent.primary,
    secondary: theme.colors.accent.secondary,
    tertiary: theme.colors.accent.tertiary,
    warning: theme.colors.accent.warning,
    danger: theme.colors.accent.danger,
    info: theme.colors.accent.info,
    purple: theme.colors.accent.purple,
  };

  const glowColor = glowColors[glow] || glowColors.primary;
  
  const glowIntensity = {
    low: `0 0 15px ${glowColor}20`,
    medium: `0 0 25px ${glowColor}40`,
    high: `0 0 35px ${glowColor}60`,
  };

  const paddings = {
    sm: '12px',
    md: '16px',
    lg: '20px',
    xl: '24px',
  };

  return (
    <div
      className={`glass-card ${className}`}
      onClick={onClick}
      onMouseEnter={() => hoverEffect && setIsHovered(true)}
      onMouseLeave={() => hoverEffect && setIsHovered(false)}
      style={{
        background: theme.gradients.card,
        borderRadius: theme.borderRadius.xl,
        padding: paddings[padding] || paddings.lg,
        position: 'relative',
        overflow: 'hidden',
        boxShadow: isHovered ? `${theme.shadows.lg}, ${glowIntensity[intensity]}` : theme.shadows.md,
        transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
        transition: theme.animations.transition,
        border: `1px solid ${glowColor}20`,
        backdropFilter: 'blur(10px)',
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
    >
      {/* Glow top line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(90deg, transparent, ${glowColor}, transparent)`,
          opacity: isHovered ? 1 : 0.5,
          transition: theme.animations.transition,
        }}
      />

      {/* Background glow effect */}
      <div
        style={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          background: theme.gradients.glow,
          opacity: isHovered ? 0.1 : 0.05,
          transition: theme.animations.transition,
          pointerEvents: 'none',
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </div>

      <style jsx>{`
        .glass-card {
          position: relative;
        }
        
        .glass-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.03),
            transparent
          );
          transition: left 0.5s ease;
        }
        
        .glass-card:hover::before {
          left: 150%;
        }
      `}</style>
    </div>
  );
};

export default GlassCard;
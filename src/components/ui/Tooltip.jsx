// src/components/ui/Tooltip.jsx
import React, { useState, useRef, useEffect } from 'react';
import theme from '../../config/theme';

const Tooltip = ({ 
  children, 
  content, 
  position = 'top',
  delay = 200,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);

  const positions = {
    top: { transform: 'translate(-50%, -100%)', marginTop: '-10px' },
    bottom: { transform: 'translate(-50%, 0)', marginTop: '10px' },
    left: { transform: 'translate(-100%, -50%)', marginLeft: '-10px' },
    right: { transform: 'translate(0, -50%)', marginLeft: '10px' },
  };

  const updatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();

    let top = 0;
    let left = 0;

    switch (position) {
      case 'top':
        top = triggerRect.top - tooltipRect.height - 5;
        left = triggerRect.left + triggerRect.width / 2;
        break;
      case 'bottom':
        top = triggerRect.bottom + 5;
        left = triggerRect.left + triggerRect.width / 2;
        break;
      case 'left':
        top = triggerRect.top + triggerRect.height / 2;
        left = triggerRect.left - tooltipRect.width - 5;
        break;
      case 'right':
        top = triggerRect.top + triggerRect.height / 2;
        left = triggerRect.right + 5;
        break;
      default:
        break;
    }

    setCoords({ top, left });
  };

  useEffect(() => {
    if (isVisible) {
      updatePosition();
      window.addEventListener('scroll', updatePosition);
      window.addEventListener('resize', updatePosition);
    }

    return () => {
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isVisible]);

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{ display: 'inline-block' }}
    >
      {children}
      
      {isVisible && (
        <div
          ref={tooltipRef}
          style={{
            position: 'fixed',
            ...coords,
            zIndex: 9999,
            ...positions[position],
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: theme.colors.bg[3],
              border: `1px solid ${theme.colors.bg[4]}`,
              borderRadius: theme.borderRadius.md,
              padding: '6px 12px',
              color: theme.colors.text.secondary,
              fontSize: theme.typography.sizes.xs,
              fontFamily: theme.typography.fontFamily.mono,
              boxShadow: theme.shadows.lg,
              backdropFilter: 'blur(10px)',
              whiteSpace: 'nowrap',
              maxWidth: '300px',
              whiteSpace: 'normal',
              wordWrap: 'break-word',
            }}
          >
            {content}
          </div>
        </div>
      )}
    </div>
  );
};

export default Tooltip;
// src/components/ui/NotificationControls.jsx
import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import Tooltip from './Tooltip';

const NotificationControls = ({ sonActif, notifNavActif, permissionNav, toggleSon, toggleNotifNav }) => {
  const { theme } = useTheme();

  const styleBouton = (actif, couleur) => ({
    display:        'flex',
    alignItems:     'center',
    gap:            '6px',
    padding:        '6px 12px',
    borderRadius:   theme.borderRadius.lg,
    border:         `1px solid ${actif ? couleur : theme.colors.bg[4]}`,
    background:     actif ? `${couleur}15` : theme.colors.bg[2],
    color:          actif ? couleur : theme.colors.text.tertiary,
    fontSize:       theme.typography.sizes.xs,
    fontFamily:     theme.typography.fontFamily.mono,
    cursor:         'pointer',
    transition:     'all 0.2s ease',
    whiteSpace:     'nowrap',
  });

  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>

      {/* ── Bouton Son ── */}
      <Tooltip content={sonActif ? 'Désactiver le son' : 'Activer le son'}>
        <button onClick={toggleSon} style={styleBouton(sonActif, theme.colors.accent.primary)}>
          <span style={{ fontSize: '14px' }}>{sonActif ? '🔊' : '🔇'}</span>
          <span>{sonActif ? 'SON ON' : 'SON OFF'}</span>
        </button>
      </Tooltip>

      {/* ── Bouton Notifications navigateur ── */}
      <Tooltip content={
        permissionNav === 'denied'
          ? 'Notifications bloquées par le navigateur'
          : notifNavActif
          ? 'Désactiver les notifications'
          : 'Activer les notifications navigateur'
      }>
        <button
          onClick={toggleNotifNav}
          disabled={permissionNav === 'denied'}
          style={{
            ...styleBouton(notifNavActif, theme.colors.accent.secondary),
            opacity: permissionNav === 'denied' ? 0.4 : 1,
            cursor:  permissionNav === 'denied' ? 'not-allowed' : 'pointer',
          }}
        >
          <span style={{ fontSize: '14px' }}>
            {permissionNav === 'denied' ? '🚫' : notifNavActif ? '🔔' : '🔕'}
          </span>
          <span>
            {permissionNav === 'denied' ? 'BLOQUÉ' : notifNavActif ? 'NOTIF ON' : 'NOTIF OFF'}
          </span>
        </button>
      </Tooltip>

    </div>
  );
};

export default NotificationControls;
// src/hooks/useNotifications.js
import { useState, useEffect, useRef, useCallback } from 'react';

const useNotifications = () => {
  const [sonActif, setSonActif]               = useState(() => localStorage.getItem('notif_son') !== 'false');
  const [notifNavActif, setNotifNavActif]     = useState(false);
  const [permissionNav, setPermissionNav]     = useState('default');
  const [dernieresAlertes, setDernieresAlertes] = useState(new Set());
  const titreOriginal                         = useRef(document.title);
  const intervalTitre                         = useRef(null);
  const audioCtx                              = useRef(null);

  // ── Initialiser Web Audio API ─────────────────────────────
  const getAudioCtx = () => {
    if (!audioCtx.current) {
      audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx.current;
  };

  // ── Sons différents selon le niveau ──────────────────────
  const jouerSon = useCallback((niveau = 'warning') => {
    if (!sonActif) return;
    try {
      const ctx  = getAudioCtx();
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);

      if (niveau === 'danger') {
        // Son urgent : 3 bips rapides aigus
        [0, 0.15, 0.30].forEach(delay => {
          const osc = ctx.createOscillator();
          osc.connect(gain);
          osc.type      = 'square';
          osc.frequency.setValueAtTime(880, ctx.currentTime + delay);
          osc.start(ctx.currentTime + delay);
          osc.stop(ctx.currentTime + delay + 0.1);
        });
      } else {
        // Son doux : 1 bip grave
        const osc = ctx.createOscillator();
        osc.connect(gain);
        osc.type      = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch (err) {
      console.warn('Audio non disponible:', err.message);
    }
  }, [sonActif]);

  // ── Clignotement du titre de l'onglet ────────────────────
  const cligneterTitre = useCallback((message) => {
    if (intervalTitre.current) return; // déjà en cours
    let visible = true;
    intervalTitre.current = setInterval(() => {
      document.title = visible ? `🔴 ${message}` : titreOriginal.current;
      visible = !visible;
    }, 1000);

    // Arrêter après 10 secondes
    setTimeout(() => {
      clearInterval(intervalTitre.current);
      intervalTitre.current = null;
      document.title = titreOriginal.current;
    }, 10000);
  }, []);

  // ── Notification navigateur ───────────────────────────────
  const envoyerNotifNav = useCallback((titre, message, niveau) => {
    if (!notifNavActif || permissionNav !== 'granted') return;
    try {
      new Notification(titre, {
        body:    message,
        icon:    '/vite.svg',
        badge:   '/vite.svg',
        tag:     `solarstation-${niveau}`,
        requireInteraction: niveau === 'danger',
      });
    } catch (err) {
      console.warn('Notification nav échouée:', err.message);
    }
  }, [notifNavActif, permissionNav]);

  // ── Demander permission notifications navigateur ──────────
  const demanderPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.warn('Notifications non supportées');
      return false;
    }
    try {
      const perm = await Notification.requestPermission();
      setPermissionNav(perm);
      if (perm === 'granted') {
        setNotifNavActif(true);
        localStorage.setItem('notif_nav', 'true');
        return true;
      }
      return false;
    } catch (err) {
      console.warn('Permission refusée:', err.message);
      return false;
    }
  }, []);

  // ── Fonction principale : déclencher une notification ─────
  const notifier = useCallback((alerte) => {
    const { id, niveau, message } = alerte;

    // Éviter les doublons
    if (dernieresAlertes.has(id)) return;
    setDernieresAlertes(prev => new Set([...prev, id]));

    // Nettoyer après 30 secondes pour permettre re-notification
    setTimeout(() => {
      setDernieresAlertes(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 30000);

    // Jouer le son
    jouerSon(niveau);

    // Clignoter le titre
    cligneterTitre(niveau === 'danger' ? '⚠ ALERTE CRITIQUE !' : '⚠ Attention');

    // Notification navigateur
    envoyerNotifNav(
      niveau === 'danger' ? '🔴 Alerte Critique — Solar Station' : '🟡 Attention — Solar Station',
      message,
      niveau
    );
  }, [dernieresAlertes, jouerSon, cligneterTitre, envoyerNotifNav]);

  // ── Toggle son ────────────────────────────────────────────
  const toggleSon = useCallback(() => {
    setSonActif(prev => {
      const next = !prev;
      localStorage.setItem('notif_son', String(next));
      return next;
    });
  }, []);

  // ── Toggle notifications navigateur ──────────────────────
  const toggleNotifNav = useCallback(async () => {
    if (!notifNavActif) {
      await demanderPermission();
    } else {
      setNotifNavActif(false);
      localStorage.setItem('notif_nav', 'false');
    }
  }, [notifNavActif, demanderPermission]);

  // ── Initialisation ────────────────────────────────────────
  useEffect(() => {
    // Vérifier permission existante
    if ('Notification' in window) {
      setPermissionNav(Notification.permission);
      const navPref = localStorage.getItem('notif_nav');
      if (Notification.permission === 'granted' && navPref !== 'false') {
        setNotifNavActif(true);
      }
    }

    return () => {
      // Cleanup
      if (intervalTitre.current) {
        clearInterval(intervalTitre.current);
        document.title = titreOriginal.current;
      }
      if (audioCtx.current) {
        audioCtx.current.close();
      }
    };
  }, []);

  return {
    sonActif,
    notifNavActif,
    permissionNav,
    notifier,
    toggleSon,
    toggleNotifNav,
    jouerSon,
  };
};

export default useNotifications;
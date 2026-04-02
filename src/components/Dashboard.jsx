// src/components/Dashboard.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import GlassCard from './ui/GlassCard';
import NeonButton from './ui/NeonButton';
import StatusBadge from './ui/StatusBadge';
import ProgressBar from './ui/ProgressBar';
import Tooltip from './ui/Tooltip';
import AnimatedNumber from './ui/AnimatedNumber';
import AreaChart from './charts/AreaChart';
import ThemeToggle from './ui/ThemeToggle';
import { AlertePluie } from './AlertePluie';
import PowerBarChart from './charts/PowerBarChart';
import HistoriqueTab from './HistoriqueTab';
import StatistiquesTab from './StatistiquesTab';
import NotificationControls from './ui/NotificationControls';
import useNotifications from '../hooks/useNotifications';
import SolarTracker from './SolarTracker';

// Firebase Realtime DB
import { realtimeDB } from '../config/firebase';
import { ref, onValue, get, query, limitToLast, orderByKey } from 'firebase/database';
import { getAuth } from 'firebase/auth';

// Local simulation
import { varier, valeursDepart, statut, statutPanel } from '../data/simulation';

const Icons = {
  sun: '☀️', temp_air: '🌡️', temp_panel: '🔆', current: '⚡', voltage: '🔋',
  power: '💡', humidity: '💧', pluie: '🌧️', light: '☀️',
  alert: '⚠️', info: 'ℹ️', check: '✓', warning: '⚠',
  danger: '✕', pause: '⏸', play: '▶', logout: '🚪',
  clear: '🗑', bell: '🔔', settings: '⚙️', refresh: '↻',
  firebase: '🔥',
};

const Dashboard = ({ onLogout }) => {
  const { theme, mode } = useTheme();
  const auth = getAuth();
  const { sonActif, notifNavActif, permissionNav, notifier, toggleSon, toggleNotifNav } = useNotifications();

  const [sourceData, setSourceData] = useState('simulation');
  const [firebaseConnecte, setFirebaseConnecte] = useState(false);

  const [capteurs, setCapteurs] = useState(valeursDepart);
  const [time, setTime] = useState('--:--:--');
  const [dateStr, setDateStr] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [energy, setEnergy] = useState(0);
  const [peak, setPeak] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tickCount, setTickCount] = useState(0);
  const [showAlerts, setShowAlerts] = useState(false);

  // Historiques
  const [hTempAir, setHTempAir] = useState([]);
  const [hTempPanel, setHTempPanel] = useState([]);
  const [hC, setHC] = useState([]);
  const [hV, setHV] = useState([]);
  const [hP, setHP] = useState([]);
  const [hH, setHH] = useState([]);
  const [hL, setHL] = useState([]);
  const [hPluie, setHPluie] = useState([]);

  const refCapteurs = useRef(capteurs);
  refCapteurs.current = capteurs;
  const refAl = useRef({});
  const refPaused = useRef(paused);
  refPaused.current = paused;
  const refFirebase = useRef(false);
  const [historiqueCharge, setHistoriqueCharge] = useState(false);
  const [ongletActif, setOngletActif] = useState('temps-reel');

  const user = auth.currentUser;
  const username = user?.email || localStorage.getItem('username') || 'Admin';

  // Firebase: listen to real-time sensors
  useEffect(() => {
    const capteurRef = ref(realtimeDB, 'capteurs/dernier');

    const unsubscribe = onValue(capteurRef, (snapshot) => {
      const data = snapshot.val();

      if (!data) {
        setFirebaseConnecte(false);
        setSourceData('simulation');
        refFirebase.current = false;
        return;
      }

      setFirebaseConnecte(true);
      setSourceData('firebase');
      refFirebase.current = true;

      if (refPaused.current) return;

      const now = new Date();
      const heure = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      setTime(heure);
      setDateStr(now.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }));
      setTickCount(t => t + 1);

      const nouvellesMesures = {
        temperature_air: parseFloat(data.temperature_air) || valeursDepart.temperature_air,
        temperature_panel: parseFloat(data.temperature_panel) || valeursDepart.temperature_panel,
        courant: parseFloat(data.courant) || valeursDepart.courant,
        tension: parseFloat(data.tension) || valeursDepart.tension,
        humidite: parseFloat(data.humidite) || valeursDepart.humidite,
        ldr1: parseFloat(data.ldr1) || valeursDepart.ldr1,
        ldr2: parseFloat(data.ldr2) || valeursDepart.ldr2,
        pluie: parseFloat(data.pluie) || valeursDepart.pluie,
      };

      setCapteurs(nouvellesMesures);

      const pu = parseFloat((nouvellesMesures.courant * nouvellesMesures.tension).toFixed(2));
      setEnergy(e => parseFloat((e + pu * 2 / 3600).toFixed(4)));
      setPeak(pk => Math.max(pk, pu));

      const add = (set, val) => set(pr => [...pr.slice(-29), { heure, valeur: val }]);
      add(setHTempAir, nouvellesMesures.temperature_air);
      add(setHTempPanel, nouvellesMesures.temperature_panel);
      add(setHC, nouvellesMesures.courant);
      add(setHV, nouvellesMesures.tension);
      add(setHP, pu);
      add(setHH, nouvellesMesures.humidite);
      add(setHPluie, nouvellesMesures.pluie);
      setHL(pr => [...pr.slice(-29), { heure, ldr1: nouvellesMesures.ldr1, ldr2: nouvellesMesures.ldr2 }]);

      // Alert generation
      const ts = Date.now();
      const { temperature_air: tAir, temperature_panel: tPanel, tension: v, humidite: hu, pluie: pl, ldr1: l1, ldr2: l2 } = nouvellesMesures;
      const diffTemp = tPanel - tAir;

      const newAlerts = [
        { id: "td_air", cond: tAir >= 65, niveau: "danger", icon: Icons.danger, msg: `Critical air overheat: ${tAir.toFixed(1)}°C` },
        { id: "tw_air", cond: tAir >= 55 && tAir < 65, niveau: "warning", icon: Icons.warning, msg: `High air temperature: ${tAir.toFixed(1)}°C` },
        { id: "td_panel", cond: tPanel >= 85, niveau: "danger", icon: Icons.danger, msg: `Panel overheat: ${tPanel.toFixed(1)}°C` },
        { id: "tw_panel", cond: tPanel >= 70 && tPanel < 85, niveau: "warning", icon: Icons.warning, msg: `High panel temperature: ${tPanel.toFixed(1)}°C` },
        { id: "diff_temp", cond: diffTemp >= 35, niveau: "warning", icon: Icons.warning, msg: `Critical thermal gap: ${diffTemp.toFixed(1)}°C` },
        { id: "vd", cond: v <= 10.5, niveau: "danger", icon: Icons.danger, msg: `Critical voltage: ${v.toFixed(2)}V` },
        { id: "vw", cond: v <= 11.5 && v > 10.5, niveau: "warning", icon: Icons.warning, msg: `Low voltage: ${v.toFixed(2)}V` },
        { id: "hw", cond: hu >= 85, niveau: "warning", icon: Icons.warning, msg: `High humidity: ${hu.toFixed(0)}%` },
        { id: "pl_d", cond: pl >= 50, niveau: "danger", icon: Icons.danger, msg: `Torrential rain: ${pl.toFixed(1)} mm/h` },
        { id: "pl_w", cond: pl >= 20 && pl < 50, niveau: "warning", icon: Icons.warning, msg: `Moderate rain: ${pl.toFixed(1)} mm/h` },
        { id: "om", cond: Math.abs(l1 - l2) > 320, niveau: "warning", icon: Icons.warning, msg: `Shadow detected (Δ${Math.abs(l1 - l2).toFixed(0)} lux)` },
      ];

      newAlerts.forEach(alert => {
        if (alert.cond && (!refAl.current[alert.id] || ts - refAl.current[alert.id] > 28000)) {
          refAl.current[alert.id] = ts;
          const nouvelleAlerte = { niveau: alert.niveau, icon: alert.icon, message: alert.msg, heure, timestamp: ts };
          setAlerts(pr => [nouvelleAlerte, ...pr].slice(0, 50));
          notifier({ id: alert.id + ts, niveau: alert.niveau, message: alert.msg });
        }
      });

    }, (error) => {
      console.error('❌ Firebase Realtime DB error:', error);
      setFirebaseConnecte(false);
      setSourceData('simulation');
      refFirebase.current = false;
    });

    return () => unsubscribe();
  }, []);

  // Local simulation
  useEffect(() => {
    const id = setInterval(() => {
      if (refPaused.current || refFirebase.current) return;

      const p = refCapteurs.current;
      const now = new Date();
      const heure = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      setTime(heure);
      setDateStr(now.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }));
      setTickCount(t => t + 1);

      const tAir = varier(p.temperature_air, 15, 72, 1.1);
      const tPanel = varier(p.temperature_panel, 20, 95, 1.5);
      const c = varier(p.courant, 0, 5, .14);
      const v = varier(p.tension, 10.2, 14.4, .18);
      const pu = parseFloat((c * v).toFixed(2));
      const hu = varier(p.humidite, 20, 95, 1.3);
      const l1 = varier(p.ldr1, 0, 1000, 28);
      const l2 = varier(p.ldr2, 0, 1000, 28);
      const pl = varier(p.pluie, 0, 100, 3);

      setCapteurs({ 
        temperature_air: tAir, 
        temperature_panel: tPanel, 
        courant: c, 
        tension: v, 
        humidite: hu, 
        ldr1: l1, 
        ldr2: l2, 
        pluie: pl 
      });
      setEnergy(e => parseFloat((e + pu * 2 / 3600).toFixed(4)));
      setPeak(pk => Math.max(pk, pu));

      const add = (set, val) => set(pr => [...pr.slice(-29), { heure, valeur: val }]);
      add(setHTempAir, tAir);
      add(setHTempPanel, tPanel);
      add(setHC, c);
      add(setHV, v);
      add(setHP, pu);
      add(setHH, hu);
      add(setHPluie, pl);
      setHL(pr => [...pr.slice(-29), { heure, ldr1: l1, ldr2: l2 }]);

      const ts = Date.now();
      const diffTemp = tPanel - tAir;

      const newAlerts = [
        { id: "td_air", cond: tAir >= 65, niveau: "danger", icon: Icons.danger, msg: `Critical air overheat: ${tAir.toFixed(1)}°C` },
        { id: "tw_air", cond: tAir >= 55 && tAir < 65, niveau: "warning", icon: Icons.warning, msg: `High air temperature: ${tAir.toFixed(1)}°C` },
        { id: "td_panel", cond: tPanel >= 85, niveau: "danger", icon: Icons.danger, msg: `Panel overheat: ${tPanel.toFixed(1)}°C` },
        { id: "tw_panel", cond: tPanel >= 70 && tPanel < 85, niveau: "warning", icon: Icons.warning, msg: `High panel temperature: ${tPanel.toFixed(1)}°C` },
        { id: "diff_temp", cond: diffTemp >= 35, niveau: "warning", icon: Icons.warning, msg: `Critical thermal gap: ${diffTemp.toFixed(1)}°C` },
        { id: "vd", cond: v <= 10.5, niveau: "danger", icon: Icons.danger, msg: `Critical voltage: ${v.toFixed(2)}V` },
        { id: "vw", cond: v <= 11.5 && v > 10.5, niveau: "warning", icon: Icons.warning, msg: `Low voltage: ${v.toFixed(2)}V` },
        { id: "hw", cond: hu >= 85, niveau: "warning", icon: Icons.warning, msg: `High humidity: ${hu.toFixed(0)}%` },
        { id: "pl_d", cond: pl >= 50, niveau: "danger", icon: Icons.danger, msg: `Torrential rain: ${pl.toFixed(1)} mm/h` },
        { id: "pl_w", cond: pl >= 20 && pl < 50, niveau: "warning", icon: Icons.warning, msg: `Moderate rain: ${pl.toFixed(1)} mm/h` },
        { id: "om", cond: Math.abs(l1 - l2) > 320, niveau: "warning", icon: Icons.warning, msg: `Shadow detected (Δ${Math.abs(l1 - l2).toFixed(0)} lux)` },
      ];

      newAlerts.forEach(alert => {
        if (alert.cond && (!refAl.current[alert.id] || ts - refAl.current[alert.id] > 28000)) {
          refAl.current[alert.id] = ts;
          setAlerts(pr => [{ niveau: alert.niveau, icon: alert.icon, message: alert.msg, heure, timestamp: ts }, ...pr].slice(0, 50));
        }
      });
    }, 2000);

    return () => clearInterval(id);
  }, []);

  // Load history from Firebase
  useEffect(() => {
    const q = query(
      ref(realtimeDB, 'capteurs/historique'),
      orderByKey(),
      limitToLast(30)
    );

    get(q).then((snapshot) => {
      if (!snapshot.exists()) {
        console.log('ℹ️ No history in Firebase');
        return;
      }

      const val = snapshot.val();
      const mesures = Object.values(val).filter(m => m && m.timestamp);

      const nouvTAir = [], nouvTPanel = [], nouvC = [], nouvV = [], nouvP = [], nouvH = [], nouvL = [], nouvPluie = [];

      mesures.forEach((m) => {
        const heure = new Date(m.timestamp).toLocaleTimeString('fr-FR', {
          hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
        const pu = parseFloat(((m.courant || 0) * (m.tension || 0)).toFixed(2));

        nouvTAir.push({ heure, valeur: parseFloat(m.temperature_air) || 0 });
        nouvTPanel.push({ heure, valeur: parseFloat(m.temperature_panel) || 0 });
        nouvC.push({ heure, valeur: parseFloat(m.courant) || 0 });
        nouvV.push({ heure, valeur: parseFloat(m.tension) || 0 });
        nouvP.push({ heure, valeur: pu });
        nouvH.push({ heure, valeur: parseFloat(m.humidite) || 0 });
        nouvPluie.push({ heure, valeur: parseFloat(m.pluie) || 0 });
        nouvL.push({ heure, ldr1: parseFloat(m.ldr1) || 0, ldr2: parseFloat(m.ldr2) || 0 });
      });

      const energieTotale = mesures.reduce((acc, m) => {
        const pu = (m.courant || 0) * (m.tension || 0);
        return parseFloat((acc + pu * 2 / 3600).toFixed(4));
      }, 0);

      const picMax = Math.max(...mesures.map(m => (m.courant || 0) * (m.tension || 0)));

      setHTempAir(nouvTAir);
      setHTempPanel(nouvTPanel);
      setHC(nouvC);
      setHV(nouvV);
      setHP(nouvP);
      setHH(nouvH);
      setHL(nouvL);
      setHPluie(nouvPluie);
      setEnergy(energieTotale);
      setPeak(picMax);

      const derniere = mesures[mesures.length - 1];
      if (derniere && !refFirebase.current) {
        setCapteurs({
          temperature_air: parseFloat(derniere.temperature_air) || valeursDepart.temperature_air,
          temperature_panel: parseFloat(derniere.temperature_panel) || valeursDepart.temperature_panel,
          courant: parseFloat(derniere.courant) || valeursDepart.courant,
          tension: parseFloat(derniere.tension) || valeursDepart.tension,
          humidite: parseFloat(derniere.humidite) || valeursDepart.humidite,
          ldr1: parseFloat(derniere.ldr1) || valeursDepart.ldr1,
          ldr2: parseFloat(derniere.ldr2) || valeursDepart.ldr2,
          pluie: parseFloat(derniere.pluie) || valeursDepart.pluie,
        });
        const h = new Date(derniere.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setTime(h);
        setDateStr(new Date(derniere.timestamp).toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }));
      }

      console.log(`✅ History loaded: ${mesures.length} measurements from Firebase`);
      setHistoriqueCharge(true);
    }).catch(err => console.error('❌ Error loading history:', err));
  }, []);

  const puissance = parseFloat((capteurs.courant * capteurs.tension).toFixed(2));
  const statutAir = statut(capteurs.temperature_air, 55, 65);
  const statutPanel = statut(capteurs.temperature_panel, 70, 85);
  const statutV = statut(capteurs.tension, 11.5, 10.5, 'bas');
  const statutH = statut(capteurs.humidite, 80, 90);
  const statutPluie = statut(capteurs.pluie, 20, 50);
  const pctPluie = Math.min(100, (capteurs.pluie / 100) * 100);
  const diffTemp = (capteurs.temperature_panel - capteurs.temperature_air).toFixed(1);
  const dangerCount = alerts.filter(a => a.niveau === 'danger').length;
  const warnCount = alerts.filter(a => a.niveau === 'warning').length;
  const sysStatus = dangerCount > 0 ? 'danger' : warnCount > 0 ? 'warning' : 'ok';

  const statsAir = hTempAir.length
    ? {
        min: Math.min(...hTempAir.map(d => d.valeur)).toFixed(1),
        max: Math.max(...hTempAir.map(d => d.valeur)).toFixed(1),
        avg: (hTempAir.reduce((a, b) => a + b.valeur, 0) / hTempAir.length).toFixed(1),
      }
    : { min: '--', max: '--', avg: '--' };

  const statsPanel = hTempPanel.length
    ? {
        min: Math.min(...hTempPanel.map(d => d.valeur)).toFixed(1),
        max: Math.max(...hTempPanel.map(d => d.valeur)).toFixed(1),
        avg: (hTempPanel.reduce((a, b) => a + b.valeur, 0) / hTempPanel.length).toFixed(1),
      }
    : { min: '--', max: '--', avg: '--' };

  return (
    <div style={{
      minHeight: '100vh',
      background: theme.colors.bg[0],
      color: theme.colors.text.primary,
      fontFamily: theme.typography.fontFamily.primary,
      position: 'relative',
      overflowX: 'hidden',
      transition: 'background 0.4s ease, color 0.4s ease',
    }}>
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: mode === 'dark'
          ? 'radial-gradient(circle at 50% 50%, rgba(0,240,181,0.03) 0%, transparent 50%)'
          : 'radial-gradient(circle at 30% 20%, rgba(0,179,137,0.06) 0%, transparent 50%)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '24px', position: 'relative', zIndex: 1 }}>

        {/* HEADER */}
        <header style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '16px',
          marginBottom: '24px', paddingBottom: '16px',
          borderBottom: `1px solid ${theme.colors.bg[4]}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '48px', height: '48px',
              borderRadius: theme.borderRadius.lg,
              background: `linear-gradient(135deg, ${theme.colors.accent.primary}20 0%, ${theme.colors.bg[3]} 100%)`,
              border: `1px solid ${theme.colors.accent.primary}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.8rem', position: 'relative',
              boxShadow: `0 0 20px ${theme.colors.accent.primary}30`,
            }}>
              {Icons.sun}
              <div style={{
                position: 'absolute', bottom: -2, right: -2,
                width: '10px', height: '10px', borderRadius: '50%',
                background: paused ? theme.colors.accent.warning : theme.colors.accent.primary,
                border: `2px solid ${theme.colors.bg[0]}`,
              }} />
            </div>
            <div>
              <h1 style={{
                fontSize: theme.typography.sizes['2xl'],
                fontWeight: theme.typography.weights.bold,
                letterSpacing: '-0.5px', margin: 0,
                color: theme.colors.text.primary,
              }}>
                SOLAR<span style={{ color: theme.colors.accent.primary }}>STATION</span>
              </h1>
              <p style={{
                fontSize: theme.typography.sizes.xs,
                color: theme.colors.text.tertiary,
                fontFamily: theme.typography.fontFamily.mono, margin: 0,
              }}>
                Autonomous Monitoring System · v3.0
              </p>
            </div>
          </div>

          <GlassCard glow={sysStatus} intensity="low" padding="md" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <StatusBadge status={sysStatus} pulse={sysStatus !== 'ok'} />
            {dangerCount > 0 && (
              <div style={{
                background: `${theme.colors.accent.danger}15`,
                border: `1px solid ${theme.colors.accent.danger}30`,
                borderRadius: theme.borderRadius.full,
                padding: '2px 12px',
                color: theme.colors.accent.danger,
                fontSize: theme.typography.sizes.xs,
                fontFamily: theme.typography.fontFamily.mono,
                fontWeight: theme.typography.weights.semibold,
              }}>
                {dangerCount} critical{dangerCount > 1 ? 's' : ''}
              </div>
            )}
          </GlassCard>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{
              textAlign: 'right',
              paddingRight: '16px',
              borderRight: `1px solid ${theme.colors.bg[4]}`,
            }}>
              <div style={{
                fontSize: theme.typography.sizes.lg,
                fontFamily: theme.typography.fontFamily.mono,
                color: theme.colors.accent.primary,
                fontWeight: theme.typography.weights.medium,
              }}>{time}</div>
              <div style={{
                fontSize: theme.typography.sizes.xs,
                color: theme.colors.text.tertiary,
                fontFamily: theme.typography.fontFamily.mono,
              }}>{dateStr}</div>
            </div>

            <ThemeToggle />

            <NotificationControls
              sonActif={sonActif}
              notifNavActif={notifNavActif}
              permissionNav={permissionNav}
              toggleSon={toggleSon}
              toggleNotifNav={toggleNotifNav}
            />

            <Tooltip content={paused ? 'Resume' : 'Pause'}>
              <NeonButton variant={paused ? 'warning' : 'primary'} size="md" onClick={() => setPaused(!paused)} icon={paused ? Icons.play : Icons.pause}>
                {paused ? 'RESUME' : 'PAUSE'}
              </NeonButton>
            </Tooltip>

            <Tooltip content="View alerts">
              <NeonButton variant={alerts.length > 0 ? 'danger' : 'outline'} size="md" onClick={() => setShowAlerts(!showAlerts)} icon={Icons.bell}>
                {alerts.length}
              </NeonButton>
            </Tooltip>

            <Tooltip content="Clear all alerts">
              <NeonButton variant="outline" size="md" onClick={() => setAlerts([])} icon={Icons.clear} />
            </Tooltip>

            <Tooltip content={`Logged in as ${username}`}>
              <div style={{
                background: theme.colors.bg[2],
                border: `1px solid ${theme.colors.bg[4]}`,
                borderRadius: theme.borderRadius.lg,
                padding: '6px 12px',
                display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <span style={{
                  width: '24px', height: '24px', borderRadius: '50%',
                  background: `linear-gradient(135deg, ${theme.colors.accent.tertiary}, ${theme.colors.accent.purple})`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.8rem', color: '#fff',
                }}>
                  {username[0].toUpperCase()}
                </span>
                <span style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary }}>
                  {username.split('@')[0]}
                </span>
              </div>
            </Tooltip>

            <Tooltip content="Logout">
              <NeonButton variant="danger" size="md" onClick={onLogout} icon={Icons.logout} />
            </Tooltip>
          </div>
        </header>

        {/* TAB NAVIGATION */}
        <div style={{
          display: 'flex',
          gap: '4px',
          marginBottom: '24px',
          background: theme.colors.bg[2],
          borderRadius: theme.borderRadius.xl,
          padding: '6px',
          border: `1px solid ${theme.colors.bg[4]}`,
          width: 'fit-content',
        }}>
          {[
            { val: 'temps-reel', label: '📊 Real-time', badge: firebaseConnecte ? '🔥' : '⚙' },
            { val: 'historique', label: '📋 History', badge: null },
            { val: 'statistiques', label: '📈 Statistics', badge: null },
          ].map(o => (
            <button key={o.val} onClick={() => setOngletActif(o.val)} style={{
              padding: '10px 24px',
              borderRadius: theme.borderRadius.lg,
              border: 'none',
              background: ongletActif === o.val
                ? `linear-gradient(135deg, ${theme.colors.accent.primary}30, ${theme.colors.accent.primary}10)`
                : 'transparent',
              color: ongletActif === o.val ? theme.colors.accent.primary : theme.colors.text.tertiary,
              fontSize: theme.typography.sizes.sm,
              fontFamily: theme.typography.fontFamily.primary,
              fontWeight: ongletActif === o.val ? theme.typography.weights.semibold : theme.typography.weights.normal,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              borderBottom: ongletActif === o.val ? `2px solid ${theme.colors.accent.primary}` : '2px solid transparent',
              whiteSpace: 'nowrap',
            }}>
              {o.label}
              {o.badge && (
                <span style={{ fontSize: '0.7rem' }}>{o.badge}</span>
              )}
            </button>
          ))}
        </div>

        {/* HISTORY TAB */}
        {ongletActif === 'historique' && <HistoriqueTab />}

        {/* STATISTICS TAB */}
        {ongletActif === 'statistiques' && <StatistiquesTab />}

        {/* REAL-TIME TAB */}
        {ongletActif === 'temps-reel' && (<>

          {/* ALERT PANEL */}
          {showAlerts && alerts.length > 0 && (
            <GlassCard glow="danger" intensity="medium" padding="md" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, fontFamily: theme.typography.fontFamily.mono, letterSpacing: '1px', margin: 0 }}>
                  {Icons.alert} REAL-TIME ALERTS
                </h3>
                <NeonButton variant="outline" size="sm" onClick={() => setAlerts([])} icon={Icons.clear}>Clear all</NeonButton>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                {alerts.slice(0, 10).map((alert, index) => (
                  <div key={index} style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '8px 12px',
                    background: `${alert.niveau === 'danger' ? theme.colors.accent.danger : theme.colors.accent.warning}08`,
                    borderLeft: `3px solid ${alert.niveau === 'danger' ? theme.colors.accent.danger : theme.colors.accent.warning}`,
                    borderRadius: theme.borderRadius.md,
                  }}>
                    <span style={{ fontSize: '1.1rem' }}>{alert.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: theme.typography.weights.medium, color: theme.colors.text.primary }}>{alert.message}</div>
                      <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>{alert.heure}</div>
                    </div>
                    <StatusBadge status={alert.niveau} size="sm" />
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* RAINFALL ALERT BANNER */}
          <AlertePluie pluie={capteurs.pluie} />

          {/* KPI CARDS */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}>
            {[
              { icon: Icons.temp_air, label: 'Air Temperature', value: capteurs.temperature_air.toFixed(1), unit: '°C', status: statutAir, color: theme.colors.chart.temp, data: hTempAir },
              { icon: Icons.temp_panel, label: 'Panel Temperature', value: capteurs.temperature_panel.toFixed(1), unit: '°C', status: statutPanel, color: '#f97316', data: hTempPanel },
              { icon: Icons.current, label: 'Current', value: capteurs.courant.toFixed(2), unit: 'A', status: 'ok', color: theme.colors.chart.courant, data: hC },
              { icon: Icons.voltage, label: 'Voltage', value: capteurs.tension.toFixed(2), unit: 'V', status: statutV, color: theme.colors.chart.tension, data: hV },
              { icon: Icons.power, label: 'Power', value: puissance.toFixed(2), unit: 'W', status: 'ok', color: theme.colors.chart.courant, data: hP },
              { icon: Icons.humidity, label: 'Humidity', value: capteurs.humidite.toFixed(0), unit: '%', status: statutH, color: theme.colors.chart.humidite, data: hH },
              { icon: Icons.pluie, label: 'Rainfall', value: capteurs.pluie.toFixed(1), unit: 'mm/h', status: statutPluie, color: '#3b82f6', data: hPluie },
            ].map((kpi, index) => (
              <GlassCard key={index} glow={kpi.status === 'danger' ? 'danger' : kpi.status === 'warning' ? 'warning' : 'primary'} intensity="low">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.tertiary }}>
                      {kpi.icon} {kpi.label}
                    </span>
                    <StatusBadge status={kpi.status} size="sm" />
                  </div>
                  <div>
                    <span style={{
                      fontSize: theme.typography.sizes['3xl'],
                      fontWeight: theme.typography.weights.bold,
                      color: kpi.status === 'danger' ? theme.colors.accent.danger :
                             kpi.status === 'warning' ? theme.colors.accent.warning :
                             theme.colors.accent.primary,
                    }}>
                      <AnimatedNumber value={parseFloat(kpi.value)} format={(v) => v.toFixed(kpi.unit === 'mm/h' ? 1 : 1)} />
                    </span>
                    <span style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.tertiary, marginLeft: '4px' }}>
                      {kpi.unit}
                    </span>
                  </div>
                  {kpi.data.length > 0 && (
                    <div style={{ marginTop: '8px', opacity: 0.3 }}>
                      <svg width="100%" height="24" viewBox="0 0 100 24" preserveAspectRatio="none">
                        <path
                          d={kpi.data.map((d, i, arr) => {
                            const x = (i / (arr.length - 1)) * 100;
                            const minV = Math.min(...arr.map(d => d.valeur));
                            const maxV = Math.max(...arr.map(d => d.valeur));
                            const y = 24 - ((d.valeur - minV) / (maxV - minV || 1)) * 24;
                            return i === 0 ? `M ${x},${y}` : `L ${x},${y}`;
                          }).join(' ')}
                          fill="none" stroke={kpi.color} strokeWidth="2"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Temperature Card - Double with comparison */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            {/* Air Temperature */}
            <GlassCard glow={statutAir === 'danger' ? 'danger' : statutAir === 'warning' ? 'warning' : 'primary'} intensity="medium">
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>
                    {Icons.temp_air} AMBIENT TEMPERATURE
                  </h3>
                  <StatusBadge status={statutAir} />
                </div>
              </div>
              <AreaChart data={hTempAir} height={200} areas={[{ key: 'valeur', name: 'Air Temperature', color: theme.colors.chart.temp }]} yDomain={[0, 80]} formatter={(v) => `${v}°C`} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginTop: '16px' }}>
                {[
                  { label: 'MIN', value: statsAir.min, color: theme.colors.accent.primary },
                  { label: 'AVG', value: statsAir.avg, color: theme.colors.accent.info },
                  { label: 'MAX', value: statsAir.max, color: theme.colors.accent.danger },
                  { label: 'THRESHOLD', value: '55°C', color: theme.colors.accent.warning },
                ].map((s, i) => (
                  <div key={i} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>{s.label}</div>
                    <div style={{ fontSize: theme.typography.sizes.lg, fontWeight: theme.typography.weights.bold, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Solar Panel Temperature */}
            <GlassCard glow={statutPanel === 'danger' ? 'danger' : statutPanel === 'warning' ? 'warning' : 'primary'} intensity="medium">
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>
                    {Icons.temp_panel} PANEL TEMPERATURE
                  </h3>
                  <StatusBadge status={statutPanel} />
                </div>
              </div>
              <AreaChart data={hTempPanel} height={200} areas={[{ key: 'valeur', name: 'Panel Temperature', color: '#f97316' }]} yDomain={[0, 100]} formatter={(v) => `${v}°C`} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginTop: '16px' }}>
                {[
                  { label: 'MIN', value: statsPanel.min, color: theme.colors.accent.primary },
                  { label: 'AVG', value: statsPanel.avg, color: theme.colors.accent.info },
                  { label: 'MAX', value: statsPanel.max, color: theme.colors.accent.danger },
                  { label: 'THRESHOLD', value: '70°C', color: theme.colors.accent.warning },
                ].map((s, i) => (
                  <div key={i} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>{s.label}</div>
                    <div style={{ fontSize: theme.typography.sizes.lg, fontWeight: theme.typography.weights.bold, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Temperature Difference */}
          <GlassCard glow={parseFloat(diffTemp) >= 35 ? 'warning' : 'primary'} intensity="low" style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>📊</span>
                <div>
                  <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>THERMAL GAP (Panel - Air)</div>
                  <div style={{ fontSize: theme.typography.sizes['3xl'], fontWeight: theme.typography.weights.bold, color: parseFloat(diffTemp) >= 35 ? theme.colors.accent.danger : parseFloat(diffTemp) >= 25 ? theme.colors.accent.warning : theme.colors.accent.primary }}>
                    {diffTemp}°C
                  </div>
                </div>
              </div>
              <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary, maxWidth: '300px', textAlign: 'right' }}>
                {parseFloat(diffTemp) >= 35 
                  ? '⚠️ Critical gap - Risk of panel overheat' 
                  : parseFloat(diffTemp) >= 25 
                    ? '⚠️ High gap - Monitoring recommended'
                    : '✓ Normal gap - Optimal operation'}
              </div>
            </div>
            <ProgressBar value={Math.min(100, (parseFloat(diffTemp) / 50) * 100)} max={100} height="6px" gradient
              color={parseFloat(diffTemp) >= 35 ? theme.colors.accent.danger : parseFloat(diffTemp) >= 25 ? theme.colors.accent.warning : theme.colors.accent.primary} />
          </GlassCard>

          {/* Humidity Gauge */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <GlassCard glow="info" intensity="medium">
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>
                    {Icons.humidity} HUMIDITY
                  </h3>
                  <StatusBadge status={statutH} />
                </div>
              </div>
              <div style={{ position: 'relative', height: '200px' }}>
                <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}>
                  <circle cx="100" cy="100" r="80" fill="none" stroke={theme.colors.bg[3]} strokeWidth="20" />
                  <circle cx="100" cy="100" r="80" fill="none" stroke={theme.colors.chart.humidite} strokeWidth="20"
                    strokeDasharray={`${(capteurs.humidite / 100) * 502} 502`}
                    strokeLinecap="round" transform="rotate(-90 100 100)"
                    style={{ transition: 'stroke-dasharray 0.5s ease' }} />
                  <text x="100" y="110" textAnchor="middle" fill={theme.colors.text.primary} fontSize="32" fontWeight="bold">
                    {capteurs.humidite.toFixed(0)}%
                  </text>
                  <text x="100" y="132" textAnchor="middle" fill={theme.colors.text.tertiary} fontSize="12">HUMIDITY</text>
                </svg>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
                {[
                  { label: 'IDEAL', value: '40-70%', color: theme.colors.accent.primary },
                  { label: 'CURRENT', value: `${capteurs.humidite.toFixed(0)}%`, color: theme.colors.chart.humidite },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ background: theme.colors.bg[2], borderRadius: theme.borderRadius.md, padding: '12px', textAlign: 'center' }}>
                    <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>{label}</div>
                    <div style={{ fontSize: theme.typography.sizes.base, fontWeight: theme.typography.weights.bold, color }}>{value}</div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Rainfall Panel */}
            <GlassCard glow={statutPluie === 'danger' ? 'danger' : statutPluie === 'warning' ? 'warning' : 'primary'} intensity="medium">
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>{Icons.pluie} RAINFALL</h3>
                  <StatusBadge status={statutPluie} />
                </div>
              </div>

              <div style={{ position: 'relative', height: '160px' }}>
                <svg viewBox="0 0 200 130" style={{ width: '100%', height: '100%' }}>
                  <path d="M 20 110 A 80 80 0 0 1 180 110" fill="none" stroke={theme.colors.bg[3]} strokeWidth="16" strokeLinecap="round" />
                  <path d="M 20 110 A 80 80 0 0 1 180 110" fill="none"
                    stroke={statutPluie === 'danger' ? theme.colors.accent.danger : statutPluie === 'warning' ? theme.colors.accent.warning : '#3b82f6'}
                    strokeWidth="16" strokeLinecap="round"
                    strokeDasharray={`${(capteurs.pluie / 100) * 251} 251`}
                    style={{ transition: 'stroke-dasharray 0.6s ease' }}
                  />
                  <text x="100" y="95" textAnchor="middle" fill={theme.colors.text.primary} fontSize="26" fontWeight="bold">{capteurs.pluie.toFixed(1)}</text>
                  <text x="100" y="112" textAnchor="middle" fill={theme.colors.text.tertiary} fontSize="11">mm/h</text>
                </svg>
              </div>

              <ProgressBar value={pctPluie} max={100} height="6px" gradient showValue
                color={statutPluie === 'danger' ? theme.colors.accent.danger : statutPluie === 'warning' ? theme.colors.accent.warning : '#3b82f6'} />

              <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                {[
                  { label: '≤ 20', desc: 'Dry / Light', color: '#3b82f6' },
                  { label: '20-50', desc: 'Moderate', color: theme.colors.accent.warning },
                  { label: '> 50', desc: 'Torrential', color: theme.colors.accent.danger },
                ].map(({ label, desc, color }) => (
                  <div key={label} style={{ background: theme.colors.bg[2], borderRadius: theme.borderRadius.md, padding: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: theme.typography.sizes.xs, color, fontWeight: theme.typography.weights.bold, fontFamily: theme.typography.fontFamily.mono }}>{label} mm/h</div>
                    <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.muted }}>{desc}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Current & Voltage */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <GlassCard glow="secondary" intensity="medium">
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>{Icons.current} CURRENT</h3>
                  <span style={{ fontFamily: theme.typography.fontFamily.mono, color: theme.colors.chart.courant }}>{capteurs.courant.toFixed(2)} A</span>
                </div>
              </div>
              <AreaChart data={hC} height={150} areas={[{ key: 'valeur', name: 'Current', color: theme.colors.chart.courant }]} yDomain={[0, 6]} formatter={(v) => `${v} A`} />
            </GlassCard>

            <GlassCard glow="primary" intensity="medium">
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>{Icons.voltage} VOLTAGE</h3>
                  <span style={{ fontFamily: theme.typography.fontFamily.mono, color: theme.colors.chart.tension }}>{capteurs.tension.toFixed(2)} V</span>
                </div>
              </div>
              <AreaChart data={hV} height={150} areas={[{ key: 'valeur', name: 'Voltage', color: theme.colors.chart.tension }]} yDomain={[9, 15]} formatter={(v) => `${v} V`} />
            </GlassCard>
          </div>

          {/* Power */}
          <GlassCard glow="secondary" intensity="medium" style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>{Icons.power} ENERGY PRODUCTION</h3>
                <span style={{ fontFamily: theme.typography.fontFamily.mono, color: theme.colors.chart.courant }}>{puissance.toFixed(2)} W</span>
              </div>
            </div>
            <AreaChart data={hP} height={200} areas={[{ key: 'valeur', name: 'Power', color: theme.colors.chart.courant }]} yDomain={[0, 25]} formatter={(v) => `${v} W`} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '16px' }}>
              <div>
                <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>TOTAL ENERGY</div>
                <div style={{ fontSize: theme.typography.sizes.base, fontWeight: theme.typography.weights.bold, color: theme.colors.accent.primary }}>{energy.toFixed(3)} Wh</div>
              </div>
              <div>
                <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>PEAK</div>
                <div style={{ fontSize: theme.typography.sizes.base, fontWeight: theme.typography.weights.bold, color: theme.colors.accent.info }}>{peak.toFixed(2)} W</div>
              </div>
              <div>
                <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>I × V</div>
                <div style={{ fontSize: theme.typography.sizes.base, fontWeight: theme.typography.weights.bold, color: theme.colors.text.secondary }}>
                  {capteurs.courant.toFixed(2)}A × {capteurs.tension.toFixed(2)}V
                </div>
              </div>
            </div>
          </GlassCard>

          {/* POWER PER HOUR */}
          <div style={{ marginBottom: '16px' }}>
            <PowerBarChart puissanceActuelle={puissance} />
          </div>

          {/* LDR + Rainfall History + Alerts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            {/* Solar Tracker */}
            <SolarTracker ldr1={capteurs.ldr1} ldr2={capteurs.ldr2} />

            {/* Rainfall history chart */}
            <GlassCard glow={statutPluie === 'danger' ? 'danger' : statutPluie === 'warning' ? 'warning' : 'primary'} intensity="medium">
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>{Icons.pluie} RAINFALL HISTORY</h3>
                  <span style={{ fontFamily: theme.typography.fontFamily.mono, color: '#3b82f6' }}>{capteurs.pluie.toFixed(1)} mm/h</span>
                </div>
              </div>
              <AreaChart data={hPluie} height={180}
                areas={[{ key: 'valeur', name: 'Rainfall', color: '#3b82f6' }]}
                yDomain={[0, 100]} formatter={(v) => `${v} mm/h`} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '12px' }}>
                {[
                  { label: 'MIN', value: hPluie.length ? `${Math.min(...hPluie.map(d => d.valeur)).toFixed(1)} mm/h` : '--', color: '#3b82f6' },
                  { label: 'AVG', value: hPluie.length ? `${(hPluie.reduce((a, b) => a + b.valeur, 0) / hPluie.length).toFixed(1)} mm/h` : '--', color: theme.colors.accent.info },
                  { label: 'MAX', value: hPluie.length ? `${Math.max(...hPluie.map(d => d.valeur)).toFixed(1)} mm/h` : '--', color: theme.colors.accent.danger },
                ].map(({ label, value, color }) => (
                  <div key={label}>
                    <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>{label}</div>
                    <div style={{ fontSize: theme.typography.sizes.sm, fontWeight: theme.typography.weights.bold, color }}>{value}</div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Recent Alerts */}
            <GlassCard glow="danger" intensity="medium">
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: theme.typography.sizes.sm, color: theme.colors.text.secondary, margin: 0 }}>{Icons.alert} RECENT ALERTS</h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {dangerCount > 0 && (
                      <span style={{ background: `${theme.colors.accent.danger}20`, color: theme.colors.accent.danger, padding: '2px 8px', borderRadius: theme.borderRadius.full, fontSize: theme.typography.sizes.xs, fontFamily: theme.typography.fontFamily.mono }}>
                        {dangerCount} critical{dangerCount > 1 ? 's' : ''}
                      </span>
                    )}
                    {warnCount > 0 && (
                      <span style={{ background: `${theme.colors.accent.warning}20`, color: theme.colors.accent.warning, padding: '2px 8px', borderRadius: theme.borderRadius.full, fontSize: theme.typography.sizes.xs, fontFamily: theme.typography.fontFamily.mono }}>
                        {warnCount} warning{warnCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
                {alerts.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: theme.colors.text.tertiary, fontSize: theme.typography.sizes.sm }}>
                    {Icons.check} NO ACTIVE ALERTS
                  </div>
                ) : (
                  alerts.slice(0, 8).map((alert, index) => (
                    <div key={index} style={{
                      display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px',
                      background: `${alert.niveau === 'danger' ? theme.colors.accent.danger : theme.colors.accent.warning}08`,
                      borderLeft: `3px solid ${alert.niveau === 'danger' ? theme.colors.accent.danger : theme.colors.accent.warning}`,
                      borderRadius: theme.borderRadius.md,
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>{alert.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: theme.typography.weights.medium, color: theme.colors.text.primary }}>{alert.message}</div>
                        <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>{alert.heure}</div>
                      </div>
                      <StatusBadge status={alert.niveau} size="sm" />
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>

        </> /* end real-time tab */ )}

        {/* FOOTER */}
        <footer style={{
          marginTop: '24px', paddingTop: '16px',
          borderTop: `1px solid ${theme.colors.bg[4]}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: '12px',
        }}>
          <span style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>
            {Icons.sun} SOLAR STATION · Monitoring System v3.0
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary, fontFamily: theme.typography.fontFamily.mono }}>
              {time} · {tickCount} cycles
            </span>
            <span style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: paused ? theme.colors.accent.warning : theme.colors.accent.primary,
              boxShadow: `0 0 10px ${paused ? theme.colors.accent.warning : theme.colors.accent.primary}`,
            }} />
            <span style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>
              {paused ? 'PAUSE' : 'LIVE'}
            </span>
          </div>
          <span style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary }}>
            ESP32 · Firebase · React · Recharts
          </span>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '4px 10px',
            borderRadius: theme.borderRadius.full,
            background: firebaseConnecte
              ? `${theme.colors.accent.primary}15`
              : `${theme.colors.accent.warning}15`,
            border: `1px solid ${firebaseConnecte
              ? theme.colors.accent.primary
              : theme.colors.accent.warning}40`,
          }}>
            <div style={{
              width: '6px', height: '6px', borderRadius: '50%',
              background: firebaseConnecte ? theme.colors.accent.primary : theme.colors.accent.warning,
              animation: firebaseConnecte ? 'pulse 2s infinite' : 'none',
            }} />
            <span style={{
              fontSize: theme.typography.sizes.xs,
              fontFamily: theme.typography.fontFamily.mono,
              color: firebaseConnecte ? theme.colors.accent.primary : theme.colors.accent.warning,
            }}>
              {firebaseConnecte ? '🔥 Firebase Live' : '⚙ Simulation'}
            </span>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '4px 10px',
            borderRadius: theme.borderRadius.full,
            background: historiqueCharge
              ? `${theme.colors.accent.tertiary}15`
              : `${theme.colors.bg[3]}`,
            border: `1px solid ${historiqueCharge
              ? theme.colors.accent.tertiary
              : theme.colors.bg[4]}40`,
          }}>
            <span style={{
              fontSize: theme.typography.sizes.xs,
              fontFamily: theme.typography.fontFamily.mono,
              color: historiqueCharge ? theme.colors.accent.tertiary : theme.colors.text.muted,
            }}>
              {historiqueCharge ? `📊 History loaded` : '📊 No history'}
            </span>
          </div>
        </footer>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(1.2); }
        }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: ${theme.colors.bg[1]}; border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: ${theme.colors.bg[4]}; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: ${theme.colors.accent.primary}40; }
      `}</style>
    </div>
  );
};

export default Dashboard;
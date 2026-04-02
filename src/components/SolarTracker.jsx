// src/components/SolarTracker.jsx
import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * SolarTracker
 * - ldr1 > ldr2  → panneau tourne à DROITE (côté soleil = droite)
 * - ldr2 > ldr1  → panneau tourne à GAUCHE  (côté soleil = gauche)
 * - ldr1 ≈ ldr2  → panneau centré (soleil face)
 *
 * Seuil de décision : différence > DEADBAND (par défaut 30 lux)
 */
const DEADBAND = 30; // lux — zone morte, en dessous = centré

const SolarTracker = ({ ldr1 = 0, ldr2 = 0 }) => {
  const { theme } = useTheme();
  const canvasRef = useRef(null);

  const diff = ldr1 - ldr2; // positif → droite, négatif → gauche
  const absDiff = Math.abs(diff);

  // Direction
  let direction = 'center';
  if (diff > DEADBAND) direction = 'right';
  else if (diff < -DEADBAND) direction = 'left';

  // Angle de rotation du panneau (max ±35°)
  const maxAngle = 35;
  const maxDiff = 500;
  const rawAngle = Math.min(absDiff / maxDiff, 1) * maxAngle;
  const panelAngle = direction === 'right' ? rawAngle : direction === 'left' ? -rawAngle : 0;

  // Intensité lumineuse dominante (%)
  const maxLdr = Math.max(ldr1, ldr2, 1);
  const dominantPct = Math.round((maxLdr / 1000) * 100);

  // Couleurs selon direction
  const couleurDir =
    direction === 'center'
      ? theme.colors.accent.primary
      : direction === 'right'
      ? theme.colors.accent.secondary
      : theme.colors.accent.tertiary;

  // Dessin du panneau sur canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H * 0.62;
    const panW = 80;
    const panH = 50;
    const rad = (panelAngle * Math.PI) / 180;

    // ── Soleil ──────────────────────────────────────────
    const sunX =
      direction === 'right' ? W * 0.78 : direction === 'left' ? W * 0.22 : W * 0.5;
    const sunY = H * 0.18;
    const sunR = 22;

    // Rayons
    ctx.save();
    ctx.strokeStyle = 'rgba(255,184,107,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(sunX + Math.cos(a) * (sunR + 4), sunY + Math.sin(a) * (sunR + 4));
      ctx.lineTo(sunX + Math.cos(a) * (sunR + 14), sunY + Math.sin(a) * (sunR + 14));
      ctx.stroke();
    }
    ctx.restore();

    // Corps du soleil
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
    sunGrad.addColorStop(0, '#ffe066');
    sunGrad.addColorStop(0.6, '#ffb86b');
    sunGrad.addColorStop(1, 'rgba(255,184,107,0)');
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fillStyle = sunGrad;
    ctx.fill();

    // ── Ligne de sol ────────────────────────────────────
    ctx.beginPath();
    ctx.moveTo(10, cy + panH / 2 + 22);
    ctx.lineTo(W - 10, cy + panH / 2 + 22);
    ctx.strokeStyle = theme.colors.bg[4];
    ctx.lineWidth = 1;
    ctx.stroke();

    // ── Mât ─────────────────────────────────────────────
    const matH = 36;
    ctx.beginPath();
    ctx.moveTo(cx, cy + panH / 2 + 2);
    ctx.lineTo(cx, cy + panH / 2 + matH + 2);
    ctx.strokeStyle = theme.colors.text.tertiary;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();

    // ── Panneau (tourné) ─────────────────────────────────
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad);

    // Ombre portée
    ctx.shadowColor = `${couleurDir}50`;
    ctx.shadowBlur = 14;

    // Fond du panneau
    const panGrad = ctx.createLinearGradient(-panW / 2, -panH / 2, panW / 2, panH / 2);
    panGrad.addColorStop(0, theme.colors.bg[3]);
    panGrad.addColorStop(1, theme.colors.bg[2]);
    ctx.fillStyle = panGrad;
    ctx.strokeStyle = couleurDir;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-panW / 2, -panH / 2, panW, panH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Grille des cellules solaires
    ctx.strokeStyle = `${couleurDir}40`;
    ctx.lineWidth = 0.8;
    const cols = 4;
    const rows = 3;
    for (let c = 1; c < cols; c++) {
      const x = -panW / 2 + (panW / cols) * c;
      ctx.beginPath();
      ctx.moveTo(x, -panH / 2 + 3);
      ctx.lineTo(x, panH / 2 - 3);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = -panH / 2 + (panH / rows) * r;
      ctx.beginPath();
      ctx.moveTo(-panW / 2 + 3, y);
      ctx.lineTo(panW / 2 - 3, y);
      ctx.stroke();
    }

    // Reflet lumineux
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(-panW / 2 + 2, -panH / 2 + 2, panW - 4, panH / 2 - 2, 4);
    ctx.fill();

    ctx.restore();

    // ── Flèche de direction ─────────────────────────────
    if (direction !== 'center') {
      const arrowY = cy + panH / 2 + 48;
      const arrowX = direction === 'right' ? cx + 44 : cx - 44;
      const arrowDir = direction === 'right' ? 1 : -1;

      ctx.save();
      ctx.strokeStyle = couleurDir;
      ctx.fillStyle = couleurDir;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.85;

      // Ligne de la flèche
      ctx.beginPath();
      ctx.moveTo(cx + arrowDir * 12, arrowY);
      ctx.lineTo(arrowX - arrowDir * 8, arrowY);
      ctx.stroke();

      // Pointe
      ctx.beginPath();
      ctx.moveTo(arrowX, arrowY);
      ctx.lineTo(arrowX - arrowDir * 14, arrowY - 7);
      ctx.lineTo(arrowX - arrowDir * 14, arrowY + 7);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    // ── LDR capteurs (petits cercles) ──────────────────
    const ldrY = cy - panH / 2 - 14;
    const ldrXL = cx - panW / 2 - 8;
    const ldrXR = cx + panW / 2 + 8;

    [[ldrXL, ldr2, theme.colors.chart.ldr2, 'L2'], [ldrXR, ldr1, theme.colors.chart.ldr1, 'L1']].forEach(
      ([x, val, color, label]) => {
        const pct = Math.min(val / 1000, 1);
        ctx.beginPath();
        ctx.arc(x, ldrY, 7, 0, Math.PI * 2);
        ctx.fillStyle = `${color}30`;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Fill based on value
        ctx.beginPath();
        ctx.arc(x, ldrY, 7 * pct, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.fillStyle = theme.colors.text.tertiary;
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, ldrY + 18);
      }
    );
  }, [ldr1, ldr2, panelAngle, direction, couleurDir, theme]);

  return (
    <div style={{
      background: theme.gradients.card,
      border: `1px solid ${couleurDir}30`,
      borderRadius: theme.borderRadius.xl,
      padding: '20px',
      boxShadow: `0 0 20px ${couleurDir}15`,
      transition: theme.animations.transition,
      marginBottom: '16px',
    }}>
      {/* ── Titre ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '16px', paddingBottom: '12px',
        borderBottom: `1px solid ${theme.colors.bg[4]}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: theme.borderRadius.lg,
            background: `${couleurDir}20`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px',
          }}>☀️</div>
          <div>
            <div style={{
              fontSize: theme.typography.sizes.base,
              fontWeight: theme.typography.weights.semibold,
              color: theme.colors.text.primary,
            }}>Orientation Panneau Solaire</div>
            <div style={{
              fontSize: theme.typography.sizes.xs,
              color: theme.colors.text.muted,
              fontFamily: theme.typography.fontFamily.mono,
            }}>Tracking LDR1 / LDR2 · Auto-suivi solaire</div>
          </div>
        </div>

        {/* Badge direction */}
        <div style={{
          padding: '6px 16px',
          borderRadius: theme.borderRadius.full,
          background: `${couleurDir}20`,
          border: `1px solid ${couleurDir}50`,
          color: couleurDir,
          fontSize: theme.typography.sizes.sm,
          fontFamily: theme.typography.fontFamily.mono,
          fontWeight: theme.typography.weights.bold,
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          {direction === 'right' && '→ DROITE'}
          {direction === 'left'  && '← GAUCHE'}
          {direction === 'center' && '⊙ CENTRÉ'}
        </div>
      </div>

      {/* ── Canvas illustration ── */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
        <canvas
          ref={canvasRef}
          width={300}
          height={200}
          style={{ display: 'block', borderRadius: theme.borderRadius.lg }}
        />
      </div>

      {/* ── KPIs LDR ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
        gap: '10px', marginBottom: '16px',
      }}>
        {[
          {
            label: 'LDR 1 (droite)',
            value: ldr1.toFixed(0),
            unit: 'lx',
            color: theme.colors.chart.ldr1,
            icon: '☀️',
            active: direction === 'right',
          },
          {
            label: 'LDR 2 (gauche)',
            value: ldr2.toFixed(0),
            unit: 'lx',
            color: theme.colors.chart.ldr2,
            icon: '☀️',
            active: direction === 'left',
          },
          {
            label: 'Écart Δ',
            value: absDiff.toFixed(0),
            unit: 'lx',
            color: absDiff > 300 ? theme.colors.accent.warning : theme.colors.accent.primary,
            icon: '⚡',
            active: false,
          },
        ].map(({ label, value, unit, color, icon, active }) => (
          <div key={label} style={{
            background: active ? `${color}15` : theme.colors.bg[1],
            border: `1px solid ${active ? color : theme.colors.bg[4]}`,
            borderRadius: theme.borderRadius.lg,
            padding: '12px',
            textAlign: 'center',
            transition: theme.animations.transition,
            boxShadow: active ? `0 0 12px ${color}30` : 'none',
          }}>
            <div style={{ fontSize: '1rem', marginBottom: '6px' }}>{icon}</div>
            <div style={{
              fontSize: theme.typography.sizes.xl,
              fontWeight: theme.typography.weights.bold,
              color,
              fontFamily: theme.typography.fontFamily.mono,
            }}>{value}</div>
            <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.muted }}>{unit}</div>
            <div style={{ fontSize: theme.typography.sizes.xs, color: theme.colors.text.tertiary, marginTop: '4px' }}>{label}</div>
            {active && (
              <div style={{
                marginTop: '6px', fontSize: theme.typography.sizes.xs,
                color, fontWeight: theme.typography.weights.semibold,
              }}>★ Dominant</div>
            )}
          </div>
        ))}
      </div>

      {/* ── Description de l'action ── */}
      <div style={{
        padding: '12px 16px',
        borderRadius: theme.borderRadius.lg,
        background: `${couleurDir}10`,
        border: `1px solid ${couleurDir}30`,
        display: 'flex', alignItems: 'center', gap: '12px',
      }}>
        <span style={{ fontSize: '1.4rem' }}>
          {direction === 'right' && '🔄'}
          {direction === 'left'  && '🔄'}
          {direction === 'center' && '✅'}
        </span>
        <div>
          <div style={{
            fontSize: theme.typography.sizes.sm,
            fontWeight: theme.typography.weights.semibold,
            color: couleurDir,
            marginBottom: '2px',
          }}>
            {direction === 'right' && `LDR1 > LDR2 — Le panneau tourne à DROITE vers le soleil`}
            {direction === 'left'  && `LDR2 > LDR1 — Le panneau tourne à GAUCHE vers le soleil`}
            {direction === 'center' && `LDR1 ≈ LDR2 — Le panneau est centré face au soleil`}
          </div>
          <div style={{
            fontSize: theme.typography.sizes.xs,
            color: theme.colors.text.tertiary,
            fontFamily: theme.typography.fontFamily.mono,
          }}>
            Angle estimé : {Math.abs(panelAngle).toFixed(1)}°
            {direction !== 'center' && ` · Intensité dominante : ${dominantPct}%`}
            {direction === 'center' && ` · Alignement optimal`}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolarTracker;
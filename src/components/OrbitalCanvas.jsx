import React, { useEffect, useRef, useState } from 'react';
import { getMissionProgress, getOrbitZone, isMission, isShielded } from '../engine/orbitEngine';
import { DEFAULT_THEME_STYLE, getCanvasPalette, getThemeMeta } from '../data/themes';

function hexToRgba(hex, alpha) {
  const clean = (hex || '#2E8B7D').replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 46;
  const g = parseInt(clean.substring(2, 4), 16) || 139;
  const b = parseInt(clean.substring(4, 6), 16) || 125;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function OrbitalCanvas({
  resolutions,
  currentDay,
  selectedId,
  onSelect,
  burstEvent,
  northStar,
  theme = 'light',
  themeStyle = DEFAULT_THEME_STYLE,
  onCreateNew,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);

  const animRef = useRef({
    angles: {},
    radii: {},
    particles: [],
    shockwaves: [],
    positions: [],
    stars: Array.from({ length: 72 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.15 + 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.65 + 0.2,
      sparkle: Math.random() > 0.78,
    })),
    lastBurstId: null,
  });

  useEffect(() => {
    if (!burstEvent || burstEvent.id === animRef.current.lastBurstId) return;
    animRef.current.lastBurstId = burstEvent.id;

    const target = animRef.current.positions.find((p) => p.id === burstEvent.resolutionId);
    if (!target) return;

    const count = burstEvent.tier === 'full' ? 28 : burstEvent.tier === 'cruise' ? 18 : 12;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.32;
      const spd = Math.random() * 2.3 + 0.9;
      animRef.current.particles.push({
        x: target.x,
        y: target.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        decay: Math.random() * 0.019 + 0.017,
        size: Math.random() * 1.9 + 0.9,
        color: burstEvent.color || '#B87D32',
      });
    }

    animRef.current.shockwaves.push({
      x: target.x,
      y: target.y,
      radius: 10,
      maxRadius: burstEvent.tier === 'full' ? 74 : burstEvent.tier === 'cruise' ? 56 : 42,
      life: 1,
      color: burstEvent.color || '#2E8B7D',
    });
  }, [burstEvent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const isLight = theme === 'light';
    const pal = getCanvasPalette(themeStyle, theme);
    const canvasStyle = getThemeMeta(themeStyle).canvasStyle;
    const isNebula = canvasStyle === 'nebula';
    const isMinimal = canvasStyle === 'minimal';
    const isPastel = canvasStyle === 'pastel';
    const isSunlit = canvasStyle === 'sunlit';
    const isFiligree = canvasStyle === 'filigree';

    let rafId = null;
    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let lastTime = performance.now();

    const draw = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      const isCompact = width < 460;
      const cx = width / 2;
      const cy = isCompact ? height * 0.45 : height * 0.48;
      const maxR = Math.min(width, height) * (isCompact ? 0.36 : 0.38);
      const minR = Math.max(isCompact ? 34 : 46, maxR * 0.24);

      // 1. Theme radial background
      const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(width, height) * 0.72);
      bgGrad.addColorStop(0, pal.bgInner);
      bgGrad.addColorStop(0.6, pal.bgMid);
      bgGrad.addColorStop(1, pal.bgOuter);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Background stars / sparkles (omitted in Minimalist for gallery purity)
      if (!isMinimal) {
        for (const s of animRef.current.stars) {
          const wave = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
          const sx = s.x * width;
          const sy = s.y * height;

          if (isPastel && s.sparkle) {
            // Soft 4-point twinkling pastel sparkle
            const sr = 3.2 + wave * 2.2;
            ctx.fillStyle = `rgba(${pal.accentRgb}, ${isLight ? 0.16 + 0.16 * wave : 0.22 + 0.25 * wave})`;
            ctx.beginPath();
            ctx.moveTo(sx, sy - sr);
            ctx.quadraticCurveTo(sx + 0.6, sy - 0.6, sx + sr, sy);
            ctx.quadraticCurveTo(sx + 0.6, sy + 0.6, sx, sy + sr);
            ctx.quadraticCurveTo(sx - 0.6, sy + 0.6, sx - sr, sy);
            ctx.quadraticCurveTo(sx - 0.6, sy - 0.6, sx, sy - sr);
            ctx.fill();
          } else {
            const alpha = isNebula
              ? isLight
                ? 0.07 + 0.11 * wave
                : 0.18 + 0.4 * wave
              : isLight
                ? 0.05 + 0.07 * wave
                : 0.1 + 0.22 * wave;
            ctx.fillStyle = `rgba(${pal.inkRgb}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(sx, sy, s.size * (isNebula ? 1.05 : 0.8), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const bezelR = maxR + (isCompact ? 10 : 16);

      // 3. Meridian & equatorial crosshairs (astrolabe / minimal / filigree)
      if (!isNebula && !isPastel) {
        ctx.save();
        ctx.strokeStyle = `rgba(${pal.inkRgb}, ${isMinimal ? 0.06 : 0.055})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - bezelR - 8, cy);
        ctx.lineTo(cx - 22, cy);
        ctx.moveTo(cx + 22, cy);
        ctx.lineTo(cx + bezelR + 8, cy);
        ctx.moveTo(cx, cy - bezelR - 8);
        ctx.lineTo(cx, cy - 22);
        ctx.moveTo(cx, cy + 22);
        ctx.lineTo(cx, cy + bezelR + 8);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Outer compass / degree bezel
      ctx.save();
      if (!isNebula && !isPastel) {
        ctx.strokeStyle = `rgba(${isFiligree ? pal.brassRgb : pal.inkRgb}, ${isFiligree ? 0.24 : 0.13})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
        ctx.stroke();
        if (isFiligree) {
          ctx.strokeStyle = `rgba(${pal.brassRgb}, 0.12)`;
          ctx.beginPath();
          ctx.arc(cx, cy, bezelR + 5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      const degStep = isNebula || isPastel || isMinimal ? 15 : 5;
      for (let deg = 0; deg < 360; deg += degStep) {
        const rad = ((deg - 90) * Math.PI) / 180;
        const isCardinal = deg % 90 === 0;
        const isMajor = deg % 30 === 0;
        const len = isCardinal ? 7.5 : isMajor ? 5 : 2.5;

        ctx.strokeStyle = isCardinal
          ? `rgba(${pal.brassRgb}, ${isLight ? 0.65 : 0.6})`
          : isMajor
            ? `rgba(${pal.inkRgb}, 0.24)`
            : `rgba(${pal.inkRgb}, 0.11)`;
        ctx.lineWidth = isCardinal ? 1.2 : 0.9;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR);
        ctx.lineTo(cx + Math.cos(rad) * (bezelR + len), cy + Math.sin(rad) * (bezelR + len));
        ctx.stroke();

        if (!isCompact && isCardinal && !isNebula && !isPastel && !isMinimal) {
          const label = String(deg).padStart(3, '0') + '°';
          const lr = bezelR + 19;
          ctx.font = '500 9px "IBM Plex Mono", ui-monospace, monospace';
          ctx.fillStyle = `rgba(${pal.inkRgb}, 0.42)`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, cx + Math.cos(rad) * lr, cy + Math.sin(rad) * lr);
        }
      }
      ctx.restore();

      const altToRadius = (alt) => {
        const norm = (100 - alt) / 92;
        return minR + norm * (maxR - minR);
      };

      // 5. Concentric Zone Rings
      const zones = [
        {
          alt: 78,
          label: 'LOCKED',
          stroke: `rgba(${isNebula ? (isLight ? '13, 148, 136' : '45, 212, 191') : pal.inkRgb}, ${isNebula ? 0.2 : 0.15})`,
          textColor: isNebula ? pal.sage : `rgba(${pal.inkRgb}, 0.48)`,
          dash: [],
        },
        {
          alt: 50,
          label: 'CRUISE',
          stroke: `rgba(${pal.brassRgb}, ${isMinimal ? 0.16 : 0.26})`,
          textColor: `rgba(${pal.brassRgb}, ${isMinimal ? 0.55 : 0.78})`,
          dash: [2, 4],
        },
        {
          alt: 25,
          label: 'DRIFT',
          stroke: `rgba(${pal.alertRgb}, ${isMinimal ? 0.2 : 0.3})`,
          textColor: `rgba(${pal.alertRgb}, ${isMinimal ? 0.65 : 0.8})`,
          dash: [4, 4],
        },
      ];

      zones.forEach((z) => {
        const r = altToRadius(z.alt);
        ctx.save();
        ctx.setLineDash(z.dash);
        ctx.strokeStyle = z.stroke;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        if (!isCompact) {
          ctx.setLineDash([]);
          ctx.font = '500 8.5px "IBM Plex Mono", ui-monospace, monospace';
          const tw = ctx.measureText(z.label).width;
          if (!isNebula) {
            ctx.fillStyle = pal.bgMid;
            ctx.fillRect(cx - tw / 2 - 4, cy - r - 6, tw + 8, 12);
          }
          ctx.fillStyle = z.textColor;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(z.label, cx, isNebula ? cy - r - 7 : cy - r);
        }
        ctx.restore();
      });

      // Outer subtle boundary
      ctx.save();
      ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.08)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 6. Theme-Specific Center North Star
      const starScale = isCompact ? 0.8 : 1;
      const pulse = 1 + 0.05 * Math.sin(t * 2.2);

      if (isNebula) {
        // Original luminous solar halo + 4-point flare star
        const starHalo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 42 * starScale * pulse);
        starHalo.addColorStop(0, `rgba(${pal.brassRgb}, ${isLight ? 0.5 : 0.65})`);
        starHalo.addColorStop(0.45, `rgba(${pal.brassRgb}, 0.16)`);
        starHalo.addColorStop(1, `rgba(${pal.brassRgb}, 0)`);
        ctx.fillStyle = starHalo;
        ctx.beginPath();
        ctx.arc(cx, cy, 42 * starScale * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.08);
        ctx.fillStyle = isLight ? pal.brass : '#FEF3C7';
        const flare = 14 * starScale * pulse;
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -flare);
          ctx.quadraticCurveTo(2, -2, flare, 0);
          ctx.quadraticCurveTo(2, 2, 0, flare);
          ctx.quadraticCurveTo(-2, 2, -flare, 0);
          ctx.quadraticCurveTo(-2, -2, 0, -flare);
          ctx.fill();
        }
        ctx.restore();

        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5 * starScale, 0, Math.PI * 2);
        ctx.fill();
      } else if (isSunlit) {
        // Happy radiant sunlit center
        const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34 * starScale * pulse);
        halo.addColorStop(0, `rgba(${pal.brassRgb}, 0.45)`);
        halo.addColorStop(0.6, `rgba(${pal.accentRgb}, 0.12)`);
        halo.addColorStop(1, `rgba(${pal.brassRgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, 34 * starScale * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.07);
        for (let i = 0; i < 12; i++) {
          ctx.rotate(Math.PI / 6);
          ctx.strokeStyle = i % 2 === 0 ? pal.accent : pal.brass;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -10 * starScale);
          ctx.lineTo(0, -(i % 2 === 0 ? 17 : 14) * starScale);
          ctx.stroke();
        }
        ctx.fillStyle = pal.brass;
        ctx.beginPath();
        ctx.arc(0, 0, 7 * starScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.paper;
        ctx.beginPath();
        ctx.arc(0, 0, 2.5 * starScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (isPastel) {
        // Cute soft pastel star emblem
        const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30 * starScale * pulse);
        halo.addColorStop(0, `rgba(${pal.accentRgb}, 0.35)`);
        halo.addColorStop(1, `rgba(${pal.accentRgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, 30 * starScale * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = `rgba(${pal.accentRgb}, 0.35)`;
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 17 * starScale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.rotate(t * 0.05);
        ctx.fillStyle = pal.accent;
        const flare = 12 * starScale;
        ctx.beginPath();
        ctx.moveTo(0, -flare);
        ctx.quadraticCurveTo(2.5, -2.5, flare, 0);
        ctx.quadraticCurveTo(2.5, 2.5, 0, flare);
        ctx.quadraticCurveTo(-2.5, 2.5, -flare, 0);
        ctx.quadraticCurveTo(-2.5, -2.5, 0, -flare);
        ctx.fill();

        ctx.fillStyle = pal.paper;
        ctx.beginPath();
        ctx.arc(0, 0, 3 * starScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (isMinimal) {
        // Minimalist architectural crosshair center
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.32)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 13 * starScale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(0, 0, 3.2 * starScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Engraved 8-point astrolabe / filigree compass rose
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = `rgba(${pal.brassRgb}, 0.48)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 17 * starScale, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.16)`;
        ctx.beginPath();
        ctx.arc(0, 0, 22 * starScale, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(t * 0.04);
        const majorFlare = 13 * starScale;
        const minorFlare = 7.5 * starScale;

        ctx.fillStyle = `rgba(${pal.brassRgb}, 0.56)`;
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate(Math.PI / 4 + (i * Math.PI) / 2);
          ctx.beginPath();
          ctx.moveTo(0, -minorFlare);
          ctx.lineTo(1.4 * starScale, 0);
          ctx.lineTo(0, minorFlare);
          ctx.lineTo(-1.4 * starScale, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        ctx.fillStyle = pal.ink;
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -majorFlare);
          ctx.lineTo(2.1 * starScale, -2.1 * starScale);
          ctx.lineTo(majorFlare, 0);
          ctx.lineTo(2.1 * starScale, 2.1 * starScale);
          ctx.lineTo(0, majorFlare);
          ctx.lineTo(-2.1 * starScale, 2.1 * starScale);
          ctx.lineTo(-majorFlare, 0);
          ctx.lineTo(-2.1 * starScale, -2.1 * starScale);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = pal.brass;
        ctx.beginPath();
        ctx.arc(0, 0, 2.8 * starScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 7. Resolution Planets
      const nextPositions = [];
      let labelTarget = null;

      resolutions.forEach((res, idx) => {
        if (animRef.current.angles[res.id] === undefined) {
          animRef.current.angles[res.id] =
            res.orbitAngle ?? (idx / Math.max(1, resolutions.length)) * Math.PI * 2;
        }
        const missionMode = isMission(res);
        const effectiveAlt = missionMode ? Math.max(12, getMissionProgress(res).pct) : res.altitude;
        const targetR = altToRadius(effectiveAlt);
        if (animRef.current.radii[res.id] === undefined) {
          animRef.current.radii[res.id] = targetR;
        } else {
          animRef.current.radii[res.id] += (targetR - animRef.current.radii[res.id]) * 0.085;
        }

        const shielded = !missionMode && isShielded(res, currentDay);
        const isSelected = res.id === selectedId;
        const isHovered = res.id === hoveredId;

        const speedBase = res.orbitSpeed || 0.14;
        const keplerFactor = 0.68 + (effectiveAlt / 100) * 0.62;
        const angularVel = speedBase * keplerFactor * (isHovered ? 0.18 : 0.85);
        animRef.current.angles[res.id] += angularVel * dt;

        const angle = animRef.current.angles[res.id];
        const r = animRef.current.radii[res.id];
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;

        nextPositions.push({ id: res.id, x: px, y: py, r: isCompact ? 34 : 26 });

        if (isHovered || (!hoveredId && isSelected && !isCompact)) {
          labelTarget = { res, px, py, shielded, missionMode, effectiveAlt };
        }

        const planetColor = isMinimal ? pal.ink : res.color;

        // Orbit track
        ctx.save();
        ctx.strokeStyle =
          isSelected || isHovered
            ? hexToRgba(planetColor, isMinimal ? 0.45 : 0.52)
            : hexToRgba(planetColor, isMinimal ? 0.11 : 0.15);
        ctx.lineWidth = isSelected || isHovered ? 1.3 : 0.85;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Tapered arc trail
        const trailArc = 0.5;
        const steps = 14;
        for (let i = 0; i < steps; i++) {
          const frac = i / steps;
          const a1 = angle - frac * trailArc;
          const a2 = angle - ((i + 1) / steps) * trailArc;
          ctx.strokeStyle = hexToRgba(
            planetColor,
            (1 - frac) * (isSelected ? 0.65 : 0.36)
          );
          ctx.lineWidth = (1 - frac) * (isSelected ? 2.5 : 1.6);
          ctx.beginPath();
          ctx.arc(cx, cy, r, a2, a1);
          ctx.stroke();
        }

        // Drifting tether line (ongoing habits only — finite missions never drift)
        if (!missionMode && !shielded && res.altitude < 50) {
          ctx.save();
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = `rgba(${pal.alertRgb}, 0.46)`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.restore();

          const phase = (t * 0.65) % 1;
          const alertR = (isCompact ? 11 : 13) + phase * 10;
          ctx.strokeStyle = `rgba(${pal.alertRgb}, ${(1 - phase) * 0.46})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(px, py, alertR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Shielded protective arc
        if (shielded) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-t * 0.45);
          ctx.setLineDash([5, 3]);
          ctx.strokeStyle = `rgba(${pal.cobaltRgb}, 0.86)`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, isCompact ? 14 : 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Selection reticle
        if (isSelected) {
          const retR = isCompact ? 15 : 18;
          ctx.save();
          ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.72)`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(px, py, retR, 0, Math.PI * 2);
          ctx.stroke();

          if (!isNebula && !isPastel) {
            for (let i = 0; i < 4; i++) {
              const tr = (i * Math.PI) / 2;
              ctx.beginPath();
              ctx.moveTo(px + Math.cos(tr) * (retR - 2.5), py + Math.sin(tr) * (retR - 2.5));
              ctx.lineTo(px + Math.cos(tr) * (retR + 3), py + Math.sin(tr) * (retR + 3));
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        const baseR = isCompact ? 7.5 : 8.5;
        const planetRadius = isSelected ? baseR + 1.5 : isHovered ? baseR + 1 : baseR;

        if (missionMode) {
          // Finite Mission: crisp rotated diamond vessel marker
          const dR = planetRadius + 1.5;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = pal.bgMid;
          ctx.fillRect(-(dR + 2.5), -(dR + 2.5), (dR + 2.5) * 2, (dR + 2.5) * 2);

          ctx.fillStyle = planetColor;
          ctx.fillRect(-dR, -dR, dR * 2, dR * 2);

          ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.36)`;
          ctx.lineWidth = 1;
          ctx.strokeRect(-dR, -dR, dR * 2, dR * 2);
          ctx.restore();
        } else if (isNebula || isPastel) {
          // Luminous glow + smooth gradient orb for Original & Cute themes
          const glow = ctx.createRadialGradient(px, py, 1, px, py, planetRadius * 2.5);
          glow.addColorStop(0, hexToRgba(planetColor, isLight ? 0.36 : 0.72));
          glow.addColorStop(0.5, hexToRgba(planetColor, isLight ? 0.1 : 0.2));
          glow.addColorStop(1, hexToRgba(planetColor, 0));
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, planetRadius * 2.5, 0, Math.PI * 2);
          ctx.fill();

          const sphereGrad = ctx.createRadialGradient(
            px - planetRadius * 0.32,
            py - planetRadius * 0.32,
            1,
            px,
            py,
            planetRadius
          );
          sphereGrad.addColorStop(0, '#FFFFFF');
          sphereGrad.addColorStop(0.38, planetColor);
          sphereGrad.addColorStop(1, hexToRgba(planetColor, 0.85));
          ctx.fillStyle = sphereGrad;
          ctx.beginPath();
          ctx.arc(px, py, planetRadius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Crisp matte pigment disc with clean background halo cutout
          ctx.fillStyle = pal.bgMid;
          ctx.beginPath();
          ctx.arc(px, py, planetRadius + 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = planetColor;
          ctx.beginPath();
          ctx.arc(px, py, planetRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.3)`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      });

      // Focused tooltip tag
      if (labelTarget) {
        const { res, px, py, shielded, missionMode } = labelTarget;
        const title = res.title.length > 24 ? `${res.title.slice(0, 23)}…` : res.title;
        const missionProg = missionMode ? getMissionProgress(res) : null;
        const pct = missionMode
          ? missionProg.total > 0
            ? `${missionProg.done}/${missionProg.total}`
            : `${missionProg.pct}%`
          : shielded
            ? 'SHIELD'
            : `${Math.round(res.altitude)}%`;
        const tagRadius = isNebula || isPastel ? 999 : isMinimal ? 2 : 4;

        ctx.save();
        ctx.font = '500 11.5px "IBM Plex Sans", system-ui, sans-serif';
        const titleW = ctx.measureText(title).width;
        ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
        const pctW = ctx.measureText(pct).width;
        const tagW = titleW + pctW + 28;
        const tagH = 26;
        const placeAbove = py < cy;
        const tagX = clampX(px - tagW / 2, 12, width - tagW - 12);
        const tagY = clampX(
          placeAbove ? py - tagH - 24 : py + 25,
          12,
          height - tagH - 56
        );

        ctx.fillStyle = pal.tagBg;
        ctx.strokeStyle = isNebula
          ? hexToRgba(res.color, 0.65)
          : `rgba(${pal.inkRgb}, 0.24)`;
        ctx.lineWidth = 1;
        roundRect(ctx, tagX, tagY, tagW, tagH, tagRadius);
        ctx.fill();
        ctx.stroke();

        if (!isNebula && !isPastel) {
          ctx.fillStyle = isMinimal ? pal.ink : res.color;
          ctx.fillRect(tagX + 1, tagY + 1, 3, tagH - 2);
        }

        ctx.font = '500 11.5px "IBM Plex Sans", system-ui, sans-serif';
        ctx.fillStyle = pal.ink;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, tagX + 11, tagY + tagH / 2 + 0.5);

        ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = missionMode
          ? pal.sage
          : shielded
            ? pal.cobalt
            : res.altitude < 50
              ? pal.alert
              : pal.inkSecondary;
        ctx.fillText(pct, tagX + 18 + titleW, tagY + tagH / 2 + 0.5);
        ctx.restore();
      }

      animRef.current.positions = nextPositions;

      // 8. Shockwaves
      animRef.current.shockwaves = animRef.current.shockwaves.filter((sw) => {
        sw.radius += (sw.maxRadius - sw.radius) * 0.1 + 1.1;
        sw.life -= 0.03;
        if (sw.life <= 0) return false;

        ctx.save();
        ctx.strokeStyle = hexToRgba(sw.color, sw.life * 0.72);
        ctx.lineWidth = 1.5 * sw.life;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return true;
      });

      // 9. Thrust Burst Particles
      animRef.current.particles = animRef.current.particles.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.life -= p.decay;
        if (p.life <= 0) return false;

        ctx.fillStyle = hexToRgba(p.color, p.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [resolutions, currentDay, selectedId, hoveredId, theme, themeStyle]);

  const findHitPlanet = (clientX, clientY, bonusRadius = 0) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    let closest = null;
    let bestDist = Infinity;
    for (const p of animRef.current.positions) {
      const dist = Math.hypot(mx - p.x, my - p.y);
      if (dist <= p.r + bonusRadius && dist < bestDist) {
        closest = p.id;
        bestDist = dist;
      }
    }
    return closest;
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    setHoveredId(findHitPlanet(e.clientX, e.clientY, 4));
  };

  const handlePointerDown = (e) => {
    const hit = findHitPlanet(e.clientX, e.clientY, e.pointerType === 'touch' ? 14 : 6);
    if (hit) {
      onSelect(hit);
    }
  };

  const selectedRes = resolutions.find((r) => r.id === selectedId) || resolutions[0] || null;
  const selectedIsMission = isMission(selectedRes);
  const selectedProg = selectedIsMission ? getMissionProgress(selectedRes) : null;
  const selectedZone = selectedRes
    ? getOrbitZone(
        selectedIsMission ? selectedProg.pct : selectedRes.altitude,
        !selectedIsMission && isShielded(selectedRes, currentDay),
        selectedRes
      )
    : null;

  return (
    <div
      ref={containerRef}
      className="surface-panel relative w-full h-[310px] sm:h-[440px] lg:h-[620px] rounded-lg overflow-hidden select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoveredId(null)}
        onPointerDown={handlePointerDown}
        className={`block w-full h-full touch-manipulation ${
          hoveredId ? 'cursor-pointer' : 'cursor-default'
        }`}
      />

      {/* Quiet corner plate */}
      <div className="pointer-events-none hidden sm:flex absolute top-3.5 left-4 right-4 items-center justify-between text-[11px] font-mono-tech text-[var(--ink-muted)]">
        <span>CHART 2027 · DAY {String(currentDay).padStart(3, '0')}</span>
        <span>{resolutions.length} ACTIVE ORBIT{resolutions.length === 1 ? '' : 'S'}</span>
      </div>

      {/* Bottom inscription */}
      {selectedRes && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:bottom-3.5 sm:left-4 sm:right-4 flex items-center justify-center sm:justify-between gap-3">
          {/* Mobile: active planet readout */}
          <div
            className="sm:hidden inline-flex items-center gap-2 px-3 py-1 rounded-md border text-xs max-w-full"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: selectedRes.color }}
            />
            <span className="font-medium text-[var(--ink)] truncate">
              {selectedRes.title}
            </span>
            <span className="text-[var(--ink-muted)]">/</span>
            <span className="font-mono-tech text-[var(--ink-secondary)] shrink-0">
              {selectedIsMission && selectedProg.total > 0
                ? `${selectedProg.done}/${selectedProg.total}`
                : `${Math.round(selectedIsMission ? selectedProg.pct : selectedRes.altitude)}%`}
            </span>
          </div>

          {/* Desktop: North Star inscription */}
          <div className="hidden sm:block max-w-md">
            <div className="text-sm text-[var(--ink-secondary)] font-editorial italic truncate">
              “{northStar}”
            </div>
          </div>

          {selectedZone && (
            <div className="hidden sm:inline-flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: selectedRes.color }}
              />
              <span>Select any body to inspect</span>
            </div>
          )}
        </div>
      )}

      {/* Empty state if user started fresh */}
      {resolutions.length === 0 && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center"
          style={{ backgroundColor: 'color-mix(in srgb, var(--bg-surface) 84%, transparent)' }}
        >
          <div className="max-w-sm space-y-3">
            <h2 className="text-xl font-editorial text-[var(--ink)]">
              Chart your first 2027 orbit
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
              Add a resolution with a 2-minute Spark and a sealed letter from today.
            </p>
            <button
              onClick={onCreateNew}
              className="btn-ink px-4 py-2 rounded-md text-xs font-medium cursor-pointer"
            >
              Add Resolution
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function clampX(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

import React, { useEffect, useRef, useState } from 'react';
import { getOrbitZone, isShielded } from '../engine/orbitEngine';

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function OrbitalCanvas({
  resolutions,
  currentDay,
  selectedId,
  onSelect,
  burstEvent,
  northStar,
  theme = 'dark',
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
    stars: Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.2 + 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.7 + 0.25,
    })),
    lastBurstId: null,
  });

  useEffect(() => {
    if (!burstEvent || burstEvent.id === animRef.current.lastBurstId) return;
    animRef.current.lastBurstId = burstEvent.id;

    const target = animRef.current.positions.find((p) => p.id === burstEvent.resolutionId);
    if (!target) return;

    const count = burstEvent.tier === 'full' ? 32 : burstEvent.tier === 'cruise' ? 22 : 14;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = Math.random() * 2.6 + 1.1;
      animRef.current.particles.push({
        x: target.x,
        y: target.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        decay: Math.random() * 0.018 + 0.016,
        size: Math.random() * 2.2 + 1.1,
        color: burstEvent.color || '#F5B942',
      });
    }

    animRef.current.shockwaves.push({
      x: target.x,
      y: target.y,
      radius: 10,
      maxRadius: burstEvent.tier === 'full' ? 80 : burstEvent.tier === 'cruise' ? 60 : 44,
      life: 1,
      color: burstEvent.color || '#2DD4BF',
    });
  }, [burstEvent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const isLight = theme === 'light';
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
      const cy = isCompact ? height * 0.46 : height / 2;
      const maxR = Math.min(width, height) * (isCompact ? 0.37 : 0.40);
      const minR = Math.max(isCompact ? 34 : 46, maxR * 0.25);

      // 1. Calm radial background
      const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.65);
      if (isLight) {
        bgGrad.addColorStop(0, '#FFFEFA');
        bgGrad.addColorStop(0.55, '#F6F2E8');
        bgGrad.addColorStop(1, '#EBE4D6');
      } else {
        bgGrad.addColorStop(0, '#10182E');
        bgGrad.addColorStop(0.5, '#090E1C');
        bgGrad.addColorStop(1, '#050811');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle starfield
      for (const s of animRef.current.stars) {
        const wave = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        ctx.fillStyle = isLight
          ? `rgba(100, 116, 139, ${0.06 + 0.1 * wave})`
          : `rgba(226, 232, 240, ${0.15 + 0.35 * wave})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Minimal compass degree ticks on perimeter
      ctx.save();
      const compassR = maxR + (isCompact ? 8 : 12);
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = (deg * Math.PI) / 180;
        const isMajor = deg % 90 === 0;
        const len = isMajor ? 6 : 3;
        ctx.strokeStyle = isMajor
          ? isLight
            ? 'rgba(180, 83, 9, 0.32)'
            : 'rgba(245, 185, 66, 0.25)'
          : isLight
            ? 'rgba(15, 23, 42, 0.1)'
            : 'rgba(148, 163, 184, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * compassR, cy + Math.sin(rad) * compassR);
        ctx.lineTo(cx + Math.cos(rad) * (compassR + len), cy + Math.sin(rad) * (compassR + len));
        ctx.stroke();
      }
      ctx.restore();

      const altToRadius = (alt) => {
        const norm = (100 - alt) / 92;
        return minR + norm * (maxR - minR);
      };

      // 4. Clean Concentric Zone Rings (ring captions desktop-only so mobile breathes!)
      const zones = [
        {
          alt: 78,
          label: 'LOCKED IN',
          stroke: isLight ? 'rgba(13, 148, 136, 0.22)' : 'rgba(45, 212, 191, 0.16)',
          textColor: isLight ? 'rgba(15, 118, 110, 0.55)' : 'rgba(45, 212, 191, 0.42)',
          dash: [],
        },
        {
          alt: 50,
          label: 'CRUISING',
          stroke: isLight ? 'rgba(180, 83, 9, 0.2)' : 'rgba(245, 185, 66, 0.15)',
          textColor: isLight ? 'rgba(180, 83, 9, 0.55)' : 'rgba(245, 185, 66, 0.42)',
          dash: [3, 5],
        },
        {
          alt: 25,
          label: 'DRIFT RIM',
          stroke: isLight ? 'rgba(225, 29, 72, 0.24)' : 'rgba(251, 113, 133, 0.22)',
          textColor: isLight ? 'rgba(190, 18, 60, 0.6)' : 'rgba(251, 113, 133, 0.48)',
          dash: [5, 6],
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
          ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
          ctx.fillStyle = z.textColor;
          ctx.textAlign = 'center';
          ctx.fillText(z.label, cx, cy - r - 5);
        }
        ctx.restore();
      });

      // Outer subtle boundary
      ctx.save();
      ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.09)' : 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 5. Center North Star
      const pulse = 1 + 0.05 * Math.sin(t * 2.2);
      const starScale = isCompact ? 0.8 : 1;
      const starHalo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 42 * starScale * pulse);
      if (isLight) {
        starHalo.addColorStop(0, 'rgba(245, 158, 11, 0.5)');
        starHalo.addColorStop(0.45, 'rgba(217, 119, 6, 0.14)');
        starHalo.addColorStop(1, 'rgba(217, 119, 6, 0)');
      } else {
        starHalo.addColorStop(0, 'rgba(253, 230, 138, 0.6)');
        starHalo.addColorStop(0.4, 'rgba(245, 185, 66, 0.18)');
        starHalo.addColorStop(1, 'rgba(245, 185, 66, 0)');
      }
      ctx.fillStyle = starHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, 42 * starScale * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.08);
      ctx.fillStyle = isLight ? '#D97706' : '#FEF3C7';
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

      ctx.fillStyle = isLight ? '#FEF3C7' : '#FFFBEB';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5 * starScale, 0, Math.PI * 2);
      ctx.fill();

      // 6. Resolution Planets (clean luminous bodies — NO overlapping pill clutter!)
      const nextPositions = [];
      let labelTarget = null;

      resolutions.forEach((res, idx) => {
        if (animRef.current.angles[res.id] === undefined) {
          animRef.current.angles[res.id] =
            res.orbitAngle ?? (idx / Math.max(1, resolutions.length)) * Math.PI * 2;
        }
        const targetR = altToRadius(res.altitude);
        if (animRef.current.radii[res.id] === undefined) {
          animRef.current.radii[res.id] = targetR;
        } else {
          animRef.current.radii[res.id] += (targetR - animRef.current.radii[res.id]) * 0.085;
        }

        const shielded = isShielded(res, currentDay);
        const isSelected = res.id === selectedId;
        const isHovered = res.id === hoveredId;

        const speedBase = res.orbitSpeed || 0.16;
        const keplerFactor = 0.7 + (res.altitude / 100) * 0.7;
        const angularVel = speedBase * keplerFactor * (isHovered ? 0.2 : 1);
        animRef.current.angles[res.id] += angularVel * dt;

        const angle = animRef.current.angles[res.id];
        const r = animRef.current.radii[res.id];
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;

        nextPositions.push({ id: res.id, x: px, y: py, r: isCompact ? 34 : 26 });

        if (isHovered || (!hoveredId && isSelected && !isCompact)) {
          labelTarget = { res, px, py, shielded };
        }

        // Orbit track (only prominent when selected/hovered)
        ctx.save();
        ctx.strokeStyle =
          isSelected || isHovered
            ? hexToRgba(res.color, isLight ? 0.45 : 0.34)
            : hexToRgba(res.color, isLight ? 0.14 : 0.08);
        ctx.lineWidth = isSelected || isHovered ? 1.5 : 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Luminous orbital arc trail
        const trailArc = 0.55;
        const steps = 14;
        for (let i = 0; i < steps; i++) {
          const frac = i / steps;
          const a1 = angle - frac * trailArc;
          const a2 = angle - ((i + 1) / steps) * trailArc;
          ctx.strokeStyle = hexToRgba(
            res.color,
            (1 - frac) * (isSelected ? (isLight ? 0.62 : 0.55) : isLight ? 0.38 : 0.28)
          );
          ctx.lineWidth = (1 - frac) * (isSelected ? 3 : 2);
          ctx.beginPath();
          ctx.arc(cx, cy, r, a2, a1);
          ctx.stroke();
        }

        // Coral tether line if drifting & unshielded
        if (!shielded && res.altitude < 50) {
          const warnPulse = 0.26 + 0.22 * Math.sin(t * 3.5);
          ctx.save();
          ctx.setLineDash([4, 5]);
          ctx.strokeStyle = isLight
            ? `rgba(225, 29, 72, ${warnPulse + 0.1})`
            : `rgba(251, 113, 133, ${warnPulse})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.restore();

          const alertR = (isCompact ? 13 : 16) + 5 * (0.5 + 0.5 * Math.sin(t * 3.5));
          ctx.strokeStyle = isLight
            ? `rgba(225, 29, 72, ${0.42 * (1 - (alertR - 13) / 9)})`
            : `rgba(251, 113, 133, ${0.4 * (1 - (alertR - 13) / 9)})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(px, py, alertR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Orbit Shield visual ring
        if (shielded) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-t * 0.7);
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.85)' : 'rgba(56, 189, 248, 0.85)';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.arc(0, 0, isCompact ? 15 : 17, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Selection reticle
        if (isSelected) {
          ctx.save();
          ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.65)' : 'rgba(248, 250, 252, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px, py, isCompact ? 17 : 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Planet glow & sphere
        const baseR = isCompact ? 8.5 : 9.5;
        const planetRadius = isSelected ? baseR + 2 : isHovered ? baseR + 1.5 : baseR;
        const glow = ctx.createRadialGradient(px, py, 1, px, py, planetRadius * 2.5);
        glow.addColorStop(0, hexToRgba(res.color, isLight ? 0.48 : 0.85));
        glow.addColorStop(0.45, hexToRgba(res.color, isLight ? 0.14 : 0.26));
        glow.addColorStop(1, hexToRgba(res.color, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, planetRadius * 2.5, 0, Math.PI * 2);
        ctx.fill();

        const sphereGrad = ctx.createRadialGradient(
          px - planetRadius * 0.35,
          py - planetRadius * 0.35,
          1,
          px,
          py,
          planetRadius
        );
        sphereGrad.addColorStop(0, '#FFFFFF');
        sphereGrad.addColorStop(0.35, res.color);
        sphereGrad.addColorStop(1, hexToRgba(res.color, isLight ? 0.95 : 0.78));
        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(px, py, planetRadius, 0, Math.PI * 2);
        ctx.fill();

        if (isLight) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      });

      // Draw ONLY ONE focused label pill (desktop hover/selected) positioned safely away from center
      if (labelTarget) {
        const { res, px, py, shielded } = labelTarget;
        const title = res.title.length > 22 ? `${res.title.slice(0, 21)}…` : res.title;
        const pct = shielded ? 'SHIELD' : `${Math.round(res.altitude)}%`;

        ctx.save();
        ctx.font = '500 11.5px "Inter", system-ui, sans-serif';
        const titleW = ctx.measureText(title).width;
        ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
        const pctW = ctx.measureText(pct).width;
        const pillW = titleW + pctW + 26;
        const pillH = 26;
        const placeAbove = py < cy;
        const pillX = clampX(px - pillW / 2, 10, width - pillW - 10);
        const pillY = clampX(
          placeAbove ? py - pillH - 22 : py + 24,
          10,
          height - pillH - 52
        );

        ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(12, 18, 34, 0.94)';
        ctx.strokeStyle = hexToRgba(res.color, isLight ? 0.8 : 0.65);
        ctx.lineWidth = 1.2;
        roundRect(ctx, pillX, pillY, pillW, pillH, 999);
        ctx.fill();
        ctx.stroke();

        ctx.font = '500 11.5px "Inter", system-ui, sans-serif';
        ctx.fillStyle = isLight ? '#0F172A' : '#F8FAFC';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, pillX + 10, pillY + pillH / 2 + 0.5);

        ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = shielded
          ? isLight
            ? '#0284C7'
            : '#38BDF8'
          : res.altitude < 50
            ? isLight
              ? '#E11D48'
              : '#FB7185'
            : isLight
              ? '#0F766E'
              : res.color;
        ctx.fillText(pct, pillX + 16 + titleW, pillY + pillH / 2 + 0.5);
        ctx.restore();
      }

      animRef.current.positions = nextPositions;

      // 7. Shockwaves
      animRef.current.shockwaves = animRef.current.shockwaves.filter((sw) => {
        sw.radius += (sw.maxRadius - sw.radius) * 0.1 + 1.2;
        sw.life -= 0.028;
        if (sw.life <= 0) return false;

        ctx.save();
        ctx.strokeStyle = hexToRgba(sw.color, sw.life * 0.8);
        ctx.lineWidth = 2.2 * sw.life;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return true;
      });

      // 8. Thrust Burst Particles
      animRef.current.particles = animRef.current.particles.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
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
  }, [resolutions, currentDay, selectedId, hoveredId, theme]);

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
  const selectedZone = selectedRes
    ? getOrbitZone(selectedRes.altitude, isShielded(selectedRes, currentDay))
    : null;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[300px] sm:h-[420px] lg:h-[620px] rounded-2xl overflow-hidden border border-slate-900/12 dark:border-slate-800/80 shadow-xl shadow-slate-900/8 dark:shadow-2xl dark:shadow-black/50 select-none"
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

      {/* Single calm footer pill showing selected orbit (mobile) or North Star (desktop) */}
      {selectedRes && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-center justify-center sm:justify-between gap-3">
          {/* Mobile: clean active planet readout */}
          <div className="sm:hidden inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 dark:bg-slate-950/85 border border-slate-900/10 dark:border-slate-800 backdrop-blur-md text-xs max-w-full">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: selectedRes.color }}
            />
            <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
              {selectedRes.title}
            </span>
            <span className="text-slate-400 dark:text-slate-600">·</span>
            <span className="font-mono-tech text-slate-600 dark:text-slate-300 shrink-0">
              {Math.round(selectedRes.altitude)}%
            </span>
          </div>

          {/* Desktop: subtle North Star quote + minimal legend */}
          <div className="hidden sm:block px-3.5 py-2 rounded-xl bg-white/85 dark:bg-slate-950/75 border border-slate-900/10 dark:border-slate-800/80 backdrop-blur-md max-w-md">
            <div className="text-sm text-slate-800 dark:text-amber-50/90 font-editorial italic truncate">
              “{northStar}”
            </div>
          </div>

          {selectedZone && (
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/85 dark:bg-slate-950/75 border border-slate-900/10 dark:border-slate-800/80 backdrop-blur-md text-xs text-slate-600 dark:text-slate-400">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: selectedRes.color }}
              />
              <span>Tap any planet to inspect</span>
            </div>
          )}
        </div>
      )}

      {/* Empty state if user started fresh */}
      {resolutions.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/65 dark:bg-slate-950/55 backdrop-blur-[2px] p-5 text-center">
          <div className="max-w-sm space-y-3">
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Launch your first 2027 orbit
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Add a resolution with a 2-minute Spark and a sealed Time Capsule letter.
            </p>
            <button
              onClick={onCreateNew}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300 text-slate-950 font-semibold text-sm transition cursor-pointer"
            >
              + Forge First Resolution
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

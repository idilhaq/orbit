import {
  computeTrajectory,
  formatDayOf2027,
  getMissionProgress,
  getOrbitZone,
  getResolutionStats,
  isMission,
  isShielded,
} from './orbitEngine.js';
import { DEFAULT_THEME_STYLE, getCanvasPalette } from '../data/themes.js';

export const SHARE_FORMATS = {
  feed: {
    id: 'feed',
    label: '4:5 Feed',
    hint: 'Instagram · Threads',
    width: 1080,
    height: 1350,
  },
  wide: {
    id: 'wide',
    label: '16:9 Wide',
    hint: 'X · LinkedIn',
    width: 1600,
    height: 900,
  },
  story: {
    id: 'story',
    label: '9:16 Story',
    hint: 'Stories · Status',
    width: 1080,
    height: 1920,
  },
};

export const SHARE_MODES = [
  { id: 'observatory', label: 'Current Stats', desc: 'Live astrolabe & orbit telemetry' },
  { id: 'milestone', label: 'Milestone', desc: 'Highlight a key 2027 achievement' },
  { id: 'spotlight', label: 'Orbit Spotlight', desc: 'Feature one resolution in detail' },
];

const STYLE_FONTS = {
  almanac: { display: '"Newsreader", Georgia, serif', sans: '"IBM Plex Sans", sans-serif' },
  original: { display: '"Newsreader", Georgia, serif', sans: '"Plus Jakarta Sans", sans-serif' },
  minimalist: { display: '"IBM Plex Sans", sans-serif', sans: '"IBM Plex Sans", sans-serif' },
  elegant: { display: '"Cormorant Garamond", "Newsreader", Georgia, serif', sans: '"Plus Jakarta Sans", sans-serif' },
  cute: { display: '"Nunito", sans-serif', sans: '"Nunito", sans-serif' },
  happy: { display: '"Plus Jakarta Sans", sans-serif', sans: '"Plus Jakarta Sans", sans-serif' },
  forest: { display: '"Newsreader", Georgia, serif', sans: '"IBM Plex Sans", sans-serif' },
};

function hexToRgba(hex, alpha) {
  const clean = (hex || '#2E8B7D').replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 46;
  const g = parseInt(clean.substring(2, 4), 16) || 139;
  const b = parseInt(clean.substring(4, 6), 16) || 125;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Generates contextual milestones from the user's real Orbit state so they can
 * pick whichever achievement they want to celebrate and share.
 */
export function detectMilestones(state) {
  const traj = computeTrajectory(state, 0);
  const items = [];

  // 0. Achieved / Completed Missions first!
  (state.completed || []).forEach((m) => {
    items.push({
      id: `completed-${m.id}`,
      kicker: 'MISSION ACCOMPLISHED',
      metric: '100%',
      headline: m.title,
      subline:
        m.victoryNote ||
        `Completed on ${formatDayOf2027(m.completedDay || state.currentDay)}, 2027.`,
    });
  });

  // 1. Highest locked-in resolution
  const locked = [...state.resolutions]
    .filter((r) => !isMission(r) && !isShielded(r, state.currentDay))
    .sort((a, b) => b.altitude - a.altitude)[0];

  if (locked && locked.altitude >= 78) {
    items.push({
      id: `locked-${locked.id}`,
      kicker: 'INNER ORBIT ACHIEVED',
      metric: `${Math.round(locked.altitude)}%`,
      headline: `Locked in on ${locked.title}`,
      subline: `Holding steady in inner orbit on Day ${state.currentDay} of 2027.`,
    });
  }

  // 2. Total burns milestone
  items.push({
    id: 'burns-total',
    kicker: 'CUMULATIVE MOMENTUM',
    metric: `${traj.currentTotal}`,
    headline: `${traj.currentTotal} burn${traj.currentTotal === 1 ? '' : 's'} logged in 2027`,
    subline: `${traj.sparksSoFar} Sparks · ${traj.cruisesSoFar} Cruises · ${traj.fullsSoFar} Full Burns across ${state.resolutions.length} active orbit${state.resolutions.length === 1 ? '' : 's'}.`,
  });

  // 3. Past Quitter's Day / Year Progress
  if (state.currentDay >= 14) {
    items.push({
      id: 'quitters-day',
      kicker: `DAY ${state.currentDay} CHECKPOINT`,
      metric: `${traj.avgOrbitLock}%`,
      headline:
        state.currentDay === 14
          ? 'Still in orbit on Quitter’s Day'
          : `Still in orbit on ${formatDayOf2027(state.currentDay)}`,
      subline: `${state.resolutions.length} resolutions active with an average altitude of ${traj.avgOrbitLock}%.`,
    });
  }

  // 4. Low-energy resilience (Sparks)
  if (traj.sparksSoFar > 0) {
    items.push({
      id: 'sparks-resilience',
      kicker: 'ANTI-DRIFT RESILIENCE',
      metric: `${traj.sparksSoFar}`,
      headline: `${traj.sparksSoFar} low-energy day${traj.sparksSoFar === 1 ? '' : 's'} saved with a 2-min Spark`,
      subline: 'Kept momentum alive without all-or-nothing streak guilt.',
    });
  }

  // 5. Year-end trajectory projection
  if (traj.baselineYearEnd > 0) {
    items.push({
      id: 'year-pace',
      kicker: '2027 TRAJECTORY',
      metric: `${traj.baselineYearEnd}`,
      headline: `On pace for ${traj.baselineYearEnd} sessions this year`,
      subline: `Averaging ${traj.dailyRate} burns per day with ${traj.remainingDays} days ahead.`,
    });
  }

  return items;
}

/**
 * Generates a clean, authentic caption ready to paste on X, Threads, or LinkedIn.
 */
export function buildShareCaption(state, options) {
  const {
    mode = 'observatory',
    milestone,
    customHeadline,
    spotlightId,
    includePersonalNote = true,
  } = options;
  const traj = computeTrajectory(state, 0);
  const dateLabel = formatDayOf2027(state.currentDay);

  if (mode === 'milestone' && milestone) {
    const title = (customHeadline || milestone.headline).trim();
    return [
      `${title} (${dateLabel}, 2027).`,
      `${traj.currentTotal} total burns logged — ${traj.sparksSoFar} Sparks, ${traj.cruisesSoFar} Cruises, ${traj.fullsSoFar} Full — averaging ${traj.avgOrbitLock}% orbit altitude.`,
      `Tracked with Orbit.`,
    ].join('\n\n');
  }

  if (mode === 'spotlight') {
    const res =
      state.resolutions.find((r) => r.id === spotlightId) || state.resolutions[0];
    if (res) {
      const stats = getResolutionStats(res.id, state.logs);
      const zone = getOrbitZone(res.altitude, isShielded(res, state.currentDay));
      const lines = [
        `${res.title} — ${Math.round(res.altitude)}% altitude (${zone.label}) on ${dateLabel}, 2027.`,
        `${stats.totalBurns} burns so far (${stats.sparks} Spark · ${stats.cruises} Cruise · ${stats.fulls} Full).`,
      ];
      if (includePersonalNote && res.timeCapsule?.why) {
        lines.push(`“${res.timeCapsule.why}”`);
      }
      return lines.join('\n\n');
    }
  }

  const lines = [
    `Orbit check-in — ${dateLabel}, 2027 (Day ${state.currentDay}/365).`,
    `${state.resolutions.length} active orbits · ${traj.avgOrbitLock}% avg altitude · ${traj.currentTotal} burns logged (on pace for ${traj.baselineYearEnd} this year).`,
  ];
  if (includePersonalNote && state.northStar) {
    lines.push(`North Star: “${state.northStar}”`);
  }
  return lines.join('\n\n');
}

function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  if (!text) return [];
  const words = text.trim().split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        // Fill last line and truncate cleanly if needed
        break;
      }
    }
  }

  // Gather any remaining words onto last line if we broke early
  const consumedCount = lines.reduce((acc, l) => acc + l.split(/\s+/).length, 0);
  const remaining = words.slice(consumedCount).join(' ');
  if (remaining) {
    let last = remaining;
    while (ctx.measureText(last).width > maxWidth && last.length > 4) {
      last = `${last.slice(0, -2)}…`;
    }
    lines.push(last);
  } else if (current) {
    lines.push(current);
  }

  return lines.slice(0, maxLines);
}

function drawBrandMark(ctx, x, y, size, pal) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  const r = size * 0.42;

  ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.32)`;
  ctx.lineWidth = Math.max(1.2, size * 0.06);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.rotate((-28 * Math.PI) / 180);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = Math.max(1.4, size * 0.065);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.44, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.arc(r * 0.82, -r * 0.44, size * 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawAstrolabe(ctx, cx, cy, maxR, resolutions, currentDay, pal, focusId = null) {
  const minR = maxR * 0.25;
  const bezelR = maxR + maxR * 0.085;
  const altToRadius = (alt) => minR + ((100 - alt) / 92) * (maxR - minR);

  // Subtle crosshairs
  ctx.save();
  ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.07)`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - bezelR - 14, cy);
  ctx.lineTo(cx - 26, cy);
  ctx.moveTo(cx + 26, cy);
  ctx.lineTo(cx + bezelR + 14, cy);
  ctx.moveTo(cx, cy - bezelR - 14);
  ctx.lineTo(cx, cy - 26);
  ctx.moveTo(cx, cy + 26);
  ctx.lineTo(cx, cy + bezelR + 14);
  ctx.stroke();
  ctx.restore();

  // Outer degree bezel
  ctx.save();
  ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.16)`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
  ctx.stroke();

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isCard = deg % 90 === 0;
    const isMaj = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const len = isCard ? 10 : isMaj ? 7 : isMid ? 4.5 : 2.5;
    ctx.strokeStyle = isCard
      ? `rgba(${pal.brassRgb}, 0.78)`
      : isMaj
        ? `rgba(${pal.inkRgb}, 0.28)`
        : `rgba(${pal.inkRgb}, 0.13)`;
    ctx.lineWidth = isCard ? 1.6 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR);
    ctx.lineTo(cx + Math.cos(rad) * (bezelR + len), cy + Math.sin(rad) * (bezelR + len));
    ctx.stroke();
  }
  ctx.restore();

  // Zone rings
  const zones = [
    { alt: 78, label: 'LOCKED', stroke: `rgba(${pal.inkRgb}, 0.16)`, dash: [] },
    { alt: 50, label: 'CRUISE', stroke: `rgba(${pal.brassRgb}, 0.30)`, dash: [4, 6] },
    { alt: 25, label: 'DRIFT', stroke: `rgba(${pal.alertRgb}, 0.32)`, dash: [6, 6] },
  ];

  zones.forEach((z) => {
    const r = altToRadius(z.alt);
    ctx.save();
    ctx.setLineDash(z.dash);
    ctx.strokeStyle = z.stroke;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    const tw = ctx.measureText(z.label).width;
    ctx.fillStyle = pal.paper;
    ctx.fillRect(cx - tw / 2 - 5, cy - r - 7, tw + 10, 14);
    ctx.fillStyle = pal.inkMuted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(z.label, cx, cy - r);
    ctx.restore();
  });

  // Outer limit circle
  ctx.save();
  ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.08)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Engraved center North Star compass rose
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = `rgba(${pal.brassRgb}, 0.48)`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.16)`;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = `rgba(${pal.brassRgb}, 0.58)`;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(Math.PI / 4 + (i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -8.5);
    ctx.lineTo(1.7, 0);
    ctx.lineTo(0, 8.5);
    ctx.lineTo(-1.7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = pal.ink;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(2.4, -2.4);
    ctx.lineTo(14, 0);
    ctx.lineTo(2.4, 2.4);
    ctx.lineTo(0, 14);
    ctx.lineTo(-2.4, 2.4);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-2.4, -2.4);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Resolution bodies
  const list = focusId
    ? resolutions.filter((r) => r.id === focusId)
    : resolutions;

  list.forEach((res, idx) => {
    const r = altToRadius(res.altitude);
    const angle =
      typeof res.orbitAngle === 'number'
        ? res.orbitAngle - 0.8
        : -0.6 + (idx / Math.max(1, list.length)) * Math.PI * 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    const shielded = isShielded(res, currentDay);
    const isFocused = Boolean(focusId) || idx === 0;

    // Orbit ring
    ctx.save();
    ctx.strokeStyle = hexToRgba(res.color, focusId ? 0.55 : 0.28);
    ctx.lineWidth = focusId ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Tapered arc trail
    const trailArc = 0.55;
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const frac = i / steps;
      ctx.strokeStyle = hexToRgba(res.color, (1 - frac) * 0.72);
      ctx.lineWidth = (1 - frac) * 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, angle - ((i + 1) / steps) * trailArc, angle - frac * trailArc);
      ctx.stroke();
    }

    if (!shielded && res.altitude < 50) {
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = `rgba(${pal.alertRgb}, 0.5)`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (shielded) {
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = `rgba(${pal.cobaltRgb}, 0.9)`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px, py, 19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (isFocused) {
      const retR = focusId ? 23 : 19;
      ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.72)`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(px, py, retR, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const tr = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(px + Math.cos(tr) * (retR - 3), py + Math.sin(tr) * (retR - 3));
        ctx.lineTo(px + Math.cos(tr) * (retR + 4), py + Math.sin(tr) * (retR + 4));
        ctx.stroke();
      }
    }

    const pr = focusId ? 12 : 9.5;
    ctx.fillStyle = pal.paper;
    ctx.beginPath();
    ctx.arc(px, py, pr + 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = res.color;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.32)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });
}

function drawConstellationRow(ctx, x, y, width, state, pal, daysCount = 14) {
  const startDay = Math.max(1, state.currentDay - daysCount + 1);
  const days = Array.from(
    { length: Math.min(daysCount, state.currentDay) },
    (_, i) => startDay + i
  );

  const logLookup = {};
  state.logs.forEach((l) => {
    const key = `${l.resolutionId}-${l.day}`;
    if (!logLookup[key] || l.type === 'full' || l.type === 'cruise') {
      logLookup[key] = l.type;
    }
  });

  const rows = state.resolutions.slice(0, 4);
  const rowH = 34;

  rows.forEach((res, idx) => {
    const ry = y + idx * rowH;

    // Pigment dot + name
    ctx.fillStyle = res.color;
    ctx.beginPath();
    ctx.arc(x + 5, ry + 11, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '500 17px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const maxTitleW = Math.min(260, width * 0.42);
    let label = res.title;
    while (ctx.measureText(label).width > maxTitleW && label.length > 4) {
      label = `${label.slice(0, -2)}…`;
    }
    ctx.fillText(label, x + 18, ry + 11);

    // Dots right-aligned
    const dotSize = 11;
    const dotGap = 9;
    const totalDotsW = days.length * dotSize + Math.max(0, days.length - 1) * dotGap;
    let dx = x + width - totalDotsW;

    days.forEach((d) => {
      const type = logLookup[`${res.id}-${d}`];
      const cx = dx + dotSize / 2;
      const cy = ry + 11;
      const r = dotSize / 2;

      ctx.save();
      if (type === 'spark') {
        ctx.fillStyle = pal.brass;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'cruise') {
        ctx.fillStyle = pal.sage;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'full') {
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 2.5, 0, Math.PI * 2);
        ctx.stroke();
      } else if (type === 'shield') {
        ctx.strokeStyle = pal.cobalt;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 0.5, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = pal.border;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 0.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      dx += dotSize + dotGap;
    });
  });

  return rows.length * rowH;
}

/**
 * Renders a crisp high-resolution social share card onto a target <canvas>.
 */
export function renderShareCard(canvas, state, options) {
  const {
    mode = 'observatory',
    format = 'feed',
    finish = 'light',
    themeStyle = DEFAULT_THEME_STYLE,
    milestone = null,
    customHeadline = '',
    spotlightId = null,
    includePersonalNote = true,
  } = options;

  const spec = SHARE_FORMATS[format] || SHARE_FORMATS.feed;
  const pal = getCanvasPalette(themeStyle, finish);
  const fonts = STYLE_FONTS[themeStyle] || STYLE_FONTS.almanac;
  const W = spec.width;
  const H = spec.height;
  const isWide = format === 'wide';
  const isStory = format === 'story';

  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  ctx.save();

  // 1. Outer archival mat + inner framed card
  const pad = isWide ? 36 : 44;
  ctx.fillStyle = pal.mat;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = pal.paper;
  ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);

  // Double engraved architectural frame
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad + 0.75, pad + 0.75, W - pad * 2 - 1.5, H - pad * 2 - 1.5);
  ctx.strokeStyle = pal.borderSubtle;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad + 10, pad + 10, W - pad * 2 - 20, H - pad * 2 - 20);

  const innerX = pad + (isWide ? 56 : 56);
  const innerW = W - innerX * 2;
  const topY = pad + (isWide ? 44 : isStory ? 68 : 50);
  const bottomY = H - pad - (isWide ? 42 : isStory ? 60 : 48);

  const traj = computeTrajectory(state, 0);
  const dateStr = `${formatDayOf2027(state.currentDay).toUpperCase()}, 2027`;
  const dayStr = `DAY ${String(state.currentDay).padStart(3, '0')} / 365`;

  // 2. Top Almanac Header Plate
  drawBrandMark(ctx, innerX, topY, 34, pal);

  ctx.font = `400 32px ${fonts.display}`;
  ctx.fillStyle = pal.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Orbit', innerX + 46, topY + 18);

  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillStyle = pal.inkMuted;
  ctx.textAlign = 'right';
  ctx.fillText(`${dateStr}  ·  ${dayStr}`, innerX + innerW, topY + 18);

  // Header hairline divider
  const headerBottom = topY + 52;
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(innerX, headerBottom);
  ctx.lineTo(innerX + innerW, headerBottom);
  ctx.stroke();

  // Footer hairline divider
  const footerTop = bottomY - 38;
  ctx.strokeStyle = pal.border;
  ctx.beginPath();
  ctx.moveTo(innerX, footerTop);
  ctx.lineTo(innerX + innerW, footerTop);
  ctx.stroke();

  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = pal.inkMuted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('2027 RESOLUTION ALMANAC', innerX, bottomY - 12);

  ctx.textAlign = 'right';
  ctx.fillText(
    `${traj.sparksSoFar} SPARK  ·  ${traj.cruisesSoFar} CRUISE  ·  ${traj.fullsSoFar} FULL`,
    innerX + innerW,
    bottomY - 12
  );

  // Content area bounds
  const contentTop = headerBottom + (isWide ? 34 : isStory ? 64 : 40);
  const contentBottom = footerTop - (isWide ? 30 : 36);
  const contentH = contentBottom - contentTop;

  // =========================================================================
  // MODE A: OBSERVATORY SNAPSHOT ("Current Stats")
  // =========================================================================
  if (mode === 'observatory') {
    if (isWide) {
      // Split 2-column layout: Left = Editorial stats & orbits | Right = Astrolabe
      const leftW = innerW * 0.50;
      const rightCenterX = innerX + leftW + (innerW - leftW) * 0.54;
      const rightCenterY = contentTop + contentH * 0.5;
      const orreryR = Math.min(contentH * 0.43, (innerW - leftW) * 0.41);

      drawAstrolabe(ctx, rightCenterX, rightCenterY, orreryR, state.resolutions, state.currentDay, pal);

      // Left title
      let y = contentTop + 8;
      ctx.font = `400 44px ${fonts.display}`;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('Observatory Snapshot', innerX, y);
      y += 58;

      if (includePersonalNote && state.northStar) {
        ctx.font = `italic 400 22px ${fonts.display}`;
        ctx.fillStyle = pal.inkSecondary;
        const lines = wrapLines(ctx, `“${state.northStar}”`, leftW - 24, 2);
        lines.forEach((line) => {
          ctx.fillText(line, innerX, y);
          y += 30;
        });
        y += 14;
      } else {
        y += 8;
      }

      // 3-stat telemetry strip
      y = drawStatsStrip(ctx, innerX, y, leftW - 24, [
        { label: 'AVG ALTITUDE', value: `${traj.avgOrbitLock}%`, color: pal.sage },
        { label: 'BURNS LOGGED', value: `${traj.currentTotal}`, color: pal.ink },
        { label: '2027 PACE', value: `${traj.baselineYearEnd}`, color: pal.brass },
      ], pal);

      y += 28;
      drawOrbitRows(ctx, innerX, y, leftW - 24, state.resolutions.slice(0, 4), state.currentDay, pal, 52);
    } else {
      // Portrait / Story vertical layout: Astrolabe top, Editorial + Stats + Orbits below
      const orreryR = isStory ? 255 : 215;
      const orreryCy = contentTop + orreryR + (isStory ? 44 : 26);

      drawAstrolabe(ctx, W / 2, orreryCy, orreryR, state.resolutions, state.currentDay, pal);

      let y = orreryCy + orreryR + (isStory ? 74 : 52);

      if (includePersonalNote && state.northStar) {
        ctx.font = `italic 400 ${isStory ? 34 : 28}px ${fonts.display}`;
        ctx.fillStyle = pal.ink;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const lines = wrapLines(ctx, `“${state.northStar}”`, innerW - 40, 2);
        lines.forEach((line) => {
          ctx.fillText(line, W / 2, y);
          y += isStory ? 46 : 38;
        });
        y += isStory ? 36 : 24;
      }

      y = drawStatsStrip(ctx, innerX, y, innerW, [
        { label: 'AVG ALTITUDE', value: `${traj.avgOrbitLock}%`, color: pal.sage },
        { label: 'BURNS LOGGED', value: `${traj.currentTotal}`, color: pal.ink },
        { label: '2027 PACE', value: `${traj.baselineYearEnd}`, color: pal.brass },
      ], pal);

      y += isStory ? 42 : 28;
      const maxOrbits = isStory ? 5 : 4;
      drawOrbitRows(
        ctx,
        innerX,
        y,
        innerW,
        state.resolutions.slice(0, maxOrbits),
        state.currentDay,
        pal,
        isStory ? 66 : 54
      );
    }
  }

  // =========================================================================
  // MODE B: MILESTONE CARD
  // =========================================================================
  if (mode === 'milestone') {
    const activeMilestone = milestone || detectMilestones(state)[0];
    const headline = (customHeadline || activeMilestone?.headline || 'Keeping the orbit alive').trim();
    const kicker = activeMilestone?.kicker || '2027 MILESTONE';
    const metric = activeMilestone?.metric || `${traj.currentTotal}`;
    const subline = activeMilestone?.subline || '';

    let y = contentTop + (isStory ? 84 : isWide ? 24 : 44);

    // Kicker with subtle accent dot
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(innerX + 5, y + 8, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.brass;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(kicker, innerX + 22, y + 8);

    y += isStory ? 54 : 42;

    if (isWide) {
      // Big metric on left, editorial headline on right
      ctx.font = '500 128px "IBM Plex Mono", monospace';
      ctx.fillStyle = pal.ink;
      ctx.textBaseline = 'top';
      ctx.fillText(metric, innerX, y - 6);
      const metricW = ctx.measureText(metric).width;

      const textX = innerX + Math.max(240, metricW + 48);
      const textW = innerX + innerW - textX;

      ctx.font = `400 50px ${fonts.display}`;
      ctx.fillStyle = pal.ink;
      const hLines = wrapLines(ctx, headline, textW, 2);
      let ty = y + 4;
      hLines.forEach((line) => {
        ctx.fillText(line, textX, ty);
        ty += 60;
      });

      ctx.font = `400 21px ${fonts.sans}`;
      ctx.fillStyle = pal.inkSecondary;
      const sLines = wrapLines(ctx, subline, textW, 2);
      sLines.forEach((line) => {
        ctx.fillText(line, textX, ty + 8);
        ty += 30;
      });

      y = Math.max(y + 152, ty + 32);
    } else {
      // Portrait / Story: monumental centered or left-aligned editorial stack
      ctx.font = `500 ${isStory ? 168 : 136}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = pal.ink;
      ctx.textBaseline = 'top';
      ctx.fillText(metric, innerX, y);
      y += isStory ? 194 : 156;

      ctx.font = `400 ${isStory ? 64 : 54}px ${fonts.display}`;
      ctx.fillStyle = pal.ink;
      const hLines = wrapLines(ctx, headline, innerW, 3);
      hLines.forEach((line) => {
        ctx.fillText(line, innerX, y);
        y += isStory ? 76 : 64;
      });

      y += 14;
      ctx.font = `400 ${isStory ? 26 : 22}px ${fonts.sans}`;
      ctx.fillStyle = pal.inkSecondary;
      const sLines = wrapLines(ctx, subline, innerW, 2);
      sLines.forEach((line) => {
        ctx.fillText(line, innerX, y);
        y += isStory ? 38 : 32;
      });

      y += isStory ? 72 : 48;
    }

    // Divider before Constellation Strip
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(innerX, y);
    ctx.lineTo(innerX + innerW, y);
    ctx.stroke();

    y += isWide ? 24 : 34;

    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.textBaseline = 'top';
    ctx.fillText('RECENT CONSTELLATION STRIP', innerX, y);
    y += 32;

    const stripH = drawConstellationRow(
      ctx,
      innerX,
      y,
      innerW,
      state,
      pal,
      isWide ? 21 : 14
    );
    y += stripH + (isStory ? 64 : isWide ? 26 : 42);

    if (!isWide) {
      drawStatsStrip(ctx, innerX, Math.min(y, contentBottom - 110), innerW, [
        { label: 'AVG ALTITUDE', value: `${traj.avgOrbitLock}%`, color: pal.sage },
        { label: 'ACTIVE ORBITS', value: `${state.resolutions.length}`, color: pal.ink },
        { label: '2027 PACE', value: `${traj.baselineYearEnd}`, color: pal.brass },
      ], pal);
    }
  }

  // =========================================================================
  // MODE C: SINGLE ORBIT SPOTLIGHT ("Achievement")
  // =========================================================================
  if (mode === 'spotlight') {
    const res =
      state.resolutions.find((r) => r.id === spotlightId) || state.resolutions[0];

    if (res) {
      const shielded = isShielded(res, state.currentDay);
      const zone = getOrbitZone(res.altitude, shielded);
      const stats = getResolutionStats(res.id, state.logs);
      const zoneColor =
        zone.key === 'locked'
          ? pal.sage
          : zone.key === 'shielded'
            ? pal.cobalt
            : zone.key === 'cruising'
              ? pal.brass
              : pal.alert;

      if (isWide) {
        const leftW = innerW * 0.52;
        const rightCenterX = innerX + leftW + (innerW - leftW) * 0.54;
        const rightCenterY = contentTop + contentH * 0.5;
        const orreryR = Math.min(contentH * 0.43, (innerW - leftW) * 0.41);

        drawAstrolabe(ctx, rightCenterX, rightCenterY, orreryR, state.resolutions, state.currentDay, pal, res.id);

        let y = contentTop + 14;

        // Zone tag
        ctx.fillStyle = zoneColor;
        ctx.beginPath();
        ctx.arc(innerX + 6, y + 8, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '500 16px "IBM Plex Mono", monospace';
        ctx.fillStyle = zoneColor;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(zone.label.toUpperCase(), innerX + 20, y + 8);
        y += 38;

        // Resolution title
        ctx.font = `400 50px ${fonts.display}`;
        ctx.fillStyle = pal.ink;
        ctx.textBaseline = 'top';
        const titleLines = wrapLines(ctx, res.title, leftW - 24, 2);
        titleLines.forEach((line) => {
          ctx.fillText(line, innerX, y);
          y += 58;
        });

        y += 14;
        y = drawStatsStrip(ctx, innerX, y, leftW - 24, [
          { label: 'ALTITUDE', value: `${Math.round(res.altitude)}%`, color: res.color },
          { label: 'TOTAL BURNS', value: `${stats.totalBurns}`, color: pal.ink },
          { label: 'SPARKS', value: `${stats.sparks}`, color: pal.brass },
        ], pal);

        if (includePersonalNote && res.timeCapsule?.why) {
          y += 32;
          ctx.font = `italic 400 22px ${fonts.display}`;
          ctx.fillStyle = pal.inkSecondary;
          const qLines = wrapLines(ctx, `“${res.timeCapsule.why}”`, leftW - 24, 3);
          qLines.forEach((line) => {
            ctx.fillText(line, innerX, y);
            y += 32;
          });
        }
      } else {
        const orreryR = isStory ? 245 : 205;
        const orreryCy = contentTop + orreryR + (isStory ? 44 : 24);
        drawAstrolabe(ctx, W / 2, orreryCy, orreryR, state.resolutions, state.currentDay, pal, res.id);

        let y = orreryCy + orreryR + (isStory ? 72 : 48);

        // Centered zone label
        ctx.font = '500 16px "IBM Plex Mono", monospace';
        ctx.fillStyle = zoneColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`●  ${zone.label.toUpperCase()}`, W / 2, y);
        y += 34;

        // Editorial title
        ctx.font = `400 ${isStory ? 58 : 48}px ${fonts.display}`;
        ctx.fillStyle = pal.ink;
        const titleLines = wrapLines(ctx, res.title, innerW - 20, 2);
        titleLines.forEach((line) => {
          ctx.fillText(line, W / 2, y);
          y += isStory ? 68 : 56;
        });

        y += isStory ? 34 : 24;
        y = drawStatsStrip(ctx, innerX, y, innerW, [
          { label: 'ALTITUDE', value: `${Math.round(res.altitude)}%`, color: res.color },
          { label: 'TOTAL BURNS', value: `${stats.totalBurns}`, color: pal.ink },
          { label: 'CRUISE / FULL', value: `${stats.cruises + stats.fulls}`, color: pal.sage },
        ], pal);

        if (includePersonalNote && res.timeCapsule?.why) {
          y += isStory ? 54 : 36;
          // Subtle archival quote rule
          ctx.fillStyle = pal.subtle;
          const qLines = wrapLines(
            ctx,
            `“${res.timeCapsule.why}”`,
            innerW - 64,
            isStory ? 4 : 3
          );
          const boxH = qLines.length * (isStory ? 40 : 34) + 44;
          ctx.fillRect(innerX, y, innerW, boxH);
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = 1;
          ctx.strokeRect(innerX, y, innerW, boxH);

          ctx.font = `italic 400 ${isStory ? 28 : 23}px ${fonts.display}`;
          ctx.fillStyle = pal.ink;
          ctx.textAlign = 'center';
          let qy = y + 24;
          qLines.forEach((line) => {
            ctx.fillText(line, W / 2, qy);
            qy += isStory ? 40 : 34;
          });
        }
      }
    }
  }

  ctx.restore();
}

function drawStatsStrip(ctx, x, y, width, items, pal) {
  const colW = width / items.length;
  const h = 94;

  ctx.save();
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1;
  // Top and bottom hairlines
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y);
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + width, y + h);
  ctx.stroke();

  items.forEach((item, idx) => {
    const cx = x + idx * colW;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(cx, y + 14);
      ctx.lineTo(cx, y + h - 14);
      ctx.stroke();
    }

    const padL = idx === 0 ? 0 : 24;
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(item.label, cx + padL, y + 18);

    ctx.font = '500 38px "IBM Plex Mono", monospace';
    ctx.fillStyle = item.color || pal.ink;
    ctx.fillText(item.value, cx + padL, y + 40);
  });

  ctx.restore();
  return y + h;
}

function drawOrbitRows(ctx, x, y, width, resolutions, currentDay, pal, rowH = 54) {
  ctx.save();
  resolutions.forEach((res, idx) => {
    const ry = y + idx * rowH;
    const missionMode = isMission(res);
    const missionProg = missionMode ? getMissionProgress(res) : null;
    const shielded = !missionMode && isShielded(res, currentDay);
    const alt = missionMode ? missionProg.pct : Math.round(res.altitude);

    // Pigment dot (circle for Orbit, diamond for Mission)
    ctx.fillStyle = res.color;
    if (missionMode) {
      ctx.save();
      ctx.translate(x + 6, ry + 14);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4.5, -4.5, 9, 9);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(x + 6, ry + 14, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Title
    ctx.font = '500 20px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const maxTitleW = width - 140;
    let label = res.title;
    while (ctx.measureText(label).width > maxTitleW && label.length > 4) {
      label = `${label.slice(0, -2)}…`;
    }
    ctx.fillText(label, x + 22, ry + 14);

    // Right readout
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillStyle = missionMode
      ? pal.sage
      : shielded
        ? pal.cobalt
        : alt < 50
          ? pal.alert
          : pal.inkSecondary;
    ctx.textAlign = 'right';
    ctx.fillText(
      missionMode && missionProg.total > 0
        ? `${missionProg.done}/${missionProg.total}`
        : shielded
          ? 'SHIELDED'
          : `${alt}%`,
      x + width,
      ry + 14
    );

    // Thin altitude hairline bar
    const barY = ry + 32;
    ctx.fillStyle = pal.subtle;
    ctx.fillRect(x + 22, barY, width - 22, 4);

    ctx.fillStyle = shielded ? pal.cobalt : !missionMode && alt < 50 ? pal.alert : res.color;
    ctx.fillRect(x + 22, barY, ((width - 22) * alt) / 100, 4);
  });
  ctx.restore();
}

// Core orbital mechanics, drift math, date formatting, and trajectory projections

export const STORAGE_KEY = 'orbit-state-v1';
export const LEGACY_STORAGE_KEY = 'orbit-2027-state-v1';

export const PLANET_PALETTE = [
  { id: 'verdigris', hex: '#2E8B7D', name: 'Verdigris' },
  { id: 'ochre', hex: '#B87D32', name: 'Brass Ochre' },
  { id: 'indigo', hex: '#5E669A', name: 'Slate Indigo' },
  { id: 'cerulean', hex: '#3C7294', name: 'Cerulean Ink' },
  { id: 'terracotta', hex: '#BE533C', name: 'Terracotta' },
  { id: 'moss', hex: '#5E8053', name: 'Sage Moss' },
];

export const LEGACY_COLOR_MAP = {
  '#2DD4BF': '#2E8B7D',
  '#F5B942': '#B87D32',
  '#A78BFA': '#5E669A',
  '#38BDF8': '#3C7294',
  '#FB7185': '#BE533C',
  '#34D399': '#5E8053',
};

export const CADENCE_CONFIG = {
  daily: {
    label: 'Daily Rhythm',
    short: 'Daily',
    graceDays: 1,
    decayPerDay: 8.5,
    targetPerWeek: 6,
    description: 'Drifts after 1 missed day',
  },
  '3x_week': {
    label: '3–4x / Week',
    short: '3x/wk',
    graceDays: 2,
    decayPerDay: 5.5,
    targetPerWeek: 3.5,
    description: 'Drifts after 2 quiet days',
  },
  weekly: {
    label: 'Weekly Cadence',
    short: 'Weekly',
    graceDays: 4,
    decayPerDay: 3.8,
    targetPerWeek: 1,
    description: 'Drifts after 4 quiet days',
  },
};

export const TIER_CONFIG = {
  spark: {
    label: 'Spark',
    tagline: '2-Min Minimum Viable',
    boost: 14,
    energyMatch: 'low',
    tone: 'brass',
    dotColor: '#B87D32',
  },
  cruise: {
    label: 'Cruise',
    tagline: 'Steady Target Session',
    boost: 24,
    energyMatch: 'steady',
    tone: 'sage',
    dotColor: '#2E8B7D',
  },
  full: {
    label: 'Full Burn',
    tagline: 'High-Energy Stretch',
    boost: 34,
    energyMatch: 'high',
    tone: 'accent',
    dotColor: '#B84A27',
  },
};

export function createClientId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function formatDayOf2027(dayNum) {
  const safeDay = clamp(Math.round(dayNum), 1, 365);
  const date = new Date(2027, 0, safeDay);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFullDate2027(dayNum) {
  const safeDay = clamp(Math.round(dayNum), 1, 365);
  const date = new Date(2027, 0, safeDay);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isMission(res) {
  return res?.kind === 'mission';
}

export function getMissionProgress(res) {
  const list = Array.isArray(res?.milestones) ? res.milestones : [];
  if (list.length === 0) {
    return { done: 0, total: 0, pct: clamp(Math.round(res?.altitude ?? 0), 0, 100) };
  }
  const done = list.filter((m) => m.done).length;
  const pct = Math.round((done / list.length) * 100);
  return { done, total: list.length, pct };
}

export function dateStringToDayOf2027(isoDate) {
  if (!isoDate) return null;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const start = Date.UTC(2027, 0, 1);
  const target = Date.UTC(2027, parts[1] - 1, parts[2]);
  const diff = Math.floor((target - start) / 86400000) + 1;
  return clamp(diff, 1, 365);
}

export function dayOf2027ToDateInput(dayNum) {
  if (!dayNum) return '';
  const safeDay = clamp(Math.round(dayNum), 1, 365);
  const d = new Date(Date.UTC(2027, 0, safeDay));
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `2027-${m}-${day}`;
}

export function isShielded(res, currentDay) {
  return Boolean(res.shieldUntilDay && currentDay <= res.shieldUntilDay);
}

export function getOrbitZone(altitude, shielded = false, res = null) {
  if (isMission(res)) {
    const { done, total, pct } = getMissionProgress(res);
    if (pct >= 100 && total > 0) {
      return {
        key: 'locked',
        label: 'Ready to Land',
        tone: 'sage',
        summary: 'All checkpoints complete — mark this mission achieved!',
      };
    }
    return {
      key: 'cruising',
      label: total > 0 ? `${done}/${total} Checkpoints` : 'Mission Active',
      tone: 'brass',
      summary: 'Finite mission — progress never decays between sessions.',
    };
  }
  if (shielded) {
    return {
      key: 'shielded',
      label: 'Shielded',
      tone: 'cobalt',
      summary: 'Gravitational decay paused guilt-free.',
    };
  }
  if (altitude >= 78) {
    return {
      key: 'locked',
      label: 'Locked In',
      tone: 'sage',
      summary: 'Tight, high-momentum inner orbit.',
    };
  }
  if (altitude >= 50) {
    return {
      key: 'cruising',
      label: 'Cruising',
      tone: 'brass',
      summary: 'Stable trajectory. Keep firing sparks.',
    };
  }
  if (altitude >= 26) {
    return {
      key: 'drifting',
      label: 'Drifting',
      tone: 'alert',
      summary: 'Pulling outward. A 2-min Spark arrests drift.',
    };
  }
  return {
    key: 'escape',
    label: 'Escape Rim',
    tone: 'alert',
    summary: 'Time to unseal your Rescue Letter or shrink the Spark.',
  };
}

export function getDaysSinceBurn(res, currentDay) {
  if (!res.lastBurnDay) {
    return Math.max(0, currentDay - (res.createdDay || 1));
  }
  return Math.max(0, currentDay - res.lastBurnDay);
}

/**
 * Advances simulation by `days` (1 or more), applying gentle gravitational drift
 * day-by-day so grace days and shields are respected accurately.
 */
export function advanceSimulationDays(state, daysToAdd = 1) {
  let nextDay = state.currentDay;
  let nextResolutions = state.resolutions.map((r) => ({ ...r }));

  for (let step = 0; step < daysToAdd; step++) {
    if (nextDay >= 365) break;
    nextDay += 1;

    nextResolutions = nextResolutions.map((res) => {
      // Finite missions never lose progress due to gravitational decay
      if (isMission(res) || isShielded(res, nextDay)) {
        return res;
      }

      const cfg = CADENCE_CONFIG[res.cadence] || CADENCE_CONFIG['3x_week'];
      const daysQuiet = getDaysSinceBurn(res, nextDay);

      if (daysQuiet > cfg.graceDays) {
        // Gentle non-punishing gravitational drift with floor at 8%
        const nextAlt = clamp(Math.round((res.altitude - cfg.decayPerDay) * 10) / 10, 8, 100);
        return { ...res, altitude: nextAlt };
      }

      return res;
    });
  }

  return {
    ...state,
    currentDay: nextDay,
    resolutions: nextResolutions,
  };
}

/**
 * Logs a thrust burn ('spark' | 'cruise' | 'full') on the current day.
 * Supports upgrading a lower tier burned earlier today without double-counting!
 */
export function applyThrustBurn(state, resolutionId, tier, note = '') {
  const res = state.resolutions.find((r) => r.id === resolutionId);
  if (!res) return state;

  const existingTodayLog = state.logs.find(
    (l) =>
      l.resolutionId === resolutionId &&
      l.day === state.currentDay &&
      (l.type === 'spark' || l.type === 'cruise' || l.type === 'full')
  );

  const tierRank = { spark: 1, cruise: 2, full: 3 };
  let boost = TIER_CONFIG[tier].boost;

  if (existingTodayLog) {
    if (tierRank[tier] <= tierRank[existingTodayLog.type]) {
      // Already burned at this or higher tier today; still allow updating note if provided
      boost = 0;
    } else {
      // Upgrade delta!
      boost = TIER_CONFIG[tier].boost - TIER_CONFIG[existingTodayLog.type].boost;
    }
  }

  const missionMode = isMission(res);
  const nextAltitude = missionMode
    ? res.altitude
    : clamp(Math.round(res.altitude + boost), 8, 100);
  const updatedResolutions = state.resolutions.map((r) =>
    r.id === resolutionId
      ? {
          ...r,
          altitude: nextAltitude,
          lastBurnDay: state.currentDay,
          // Burning voluntarily clears an expired or unneeded shield? Keep shield if active, or leave untouched.
        }
      : r
  );

  let nextLogs = [...state.logs];
  if (existingTodayLog && tierRank[tier] > tierRank[existingTodayLog.type]) {
    // Upgrade existing log entry for today
    nextLogs = nextLogs.map((l) =>
      l.id === existingTodayLog.id
        ? {
            ...l,
            type: tier,
            note: note.trim() || l.note,
            altitudeAfter: nextAltitude,
            upgradedFrom: existingTodayLog.type,
          }
        : l
    );
  } else if (!existingTodayLog) {
    nextLogs.unshift({
      id: createClientId(),
      resolutionId,
      resolutionTitle: res.title,
      color: res.color,
      day: state.currentDay,
      type: tier,
      note: note.trim(),
      altitudeAfter: nextAltitude,
    });
  } else if (note.trim()) {
    nextLogs = nextLogs.map((l) =>
      l.id === existingTodayLog.id ? { ...l, note: note.trim() } : l
    );
  }

  return {
    ...state,
    resolutions: updatedResolutions,
    logs: nextLogs,
  };
}

export function getResolutionStats(resolutionId, logs) {
  const resLogs = logs.filter((l) => l.resolutionId === resolutionId);
  const sparks = resLogs.filter((l) => l.type === 'spark').length;
  const cruises = resLogs.filter((l) => l.type === 'cruise').length;
  const fulls = resLogs.filter((l) => l.type === 'full').length;
  const totalBurns = sparks + cruises + fulls;
  const recalibrations = resLogs.filter((l) => l.type === 'recalibrate' || l.type === 'shield').length;
  return { sparks, cruises, fulls, totalBurns, recalibrations };
}

export function getTodayBurn(resolutionId, currentDay, logs) {
  return logs.find(
    (l) =>
      l.resolutionId === resolutionId &&
      l.day === currentDay &&
      (l.type === 'spark' || l.type === 'cruise' || l.type === 'full')
  );
}

/**
 * Computes 2027 year-end trajectory projection across all active resolutions.
 */
export function computeTrajectory(state, extraSparksPerWeek = 0) {
  const elapsedDays = Math.max(1, state.currentDay);
  const remainingDays = Math.max(0, 365 - state.currentDay);
  const remainingWeeks = remainingDays / 7;

  const burnLogs = state.logs.filter(
    (l) => l.type === 'spark' || l.type === 'cruise' || l.type === 'full'
  );

  const currentTotal = burnLogs.length;
  const sparksSoFar = burnLogs.filter((l) => l.type === 'spark').length;
  const cruisesSoFar = burnLogs.filter((l) => l.type === 'cruise').length;
  const fullsSoFar = burnLogs.filter((l) => l.type === 'full').length;

  const dailyRate = currentTotal / elapsedDays;
  const baselineProjectedRemaining = Math.round(dailyRate * remainingDays);
  const extraFromSlider = Math.round(extraSparksPerWeek * remainingWeeks);

  const projectedTotal = currentTotal + baselineProjectedRemaining + extraFromSlider;

  const avgOrbitLock =
    state.resolutions.length > 0
      ? Math.round(
          state.resolutions.reduce((acc, r) => acc + r.altitude, 0) / state.resolutions.length
        )
      : 0;

  return {
    elapsedDays,
    remainingDays,
    currentTotal,
    sparksSoFar,
    cruisesSoFar,
    fullsSoFar,
    dailyRate: Math.round(dailyRate * 100) / 100,
    baselineYearEnd: currentTotal + baselineProjectedRemaining,
    projectedTotal,
    extraFromSlider,
    avgOrbitLock,
  };
}

// Core orbital mechanics, drift math, date formatting, and trajectory projections

export const STORAGE_KEY = 'orbit-state-v1';
export const LEGACY_STORAGE_KEY = 'orbit-2027-state-v1';

export const PLANET_PALETTE = [
  { id: 'teal', hex: '#2DD4BF', name: 'Bioluminescent Teal' },
  { id: 'gold', hex: '#F5B942', name: 'Solar Brass' },
  { id: 'violet', hex: '#A78BFA', name: 'Nebula Violet' },
  { id: 'cyan', hex: '#38BDF8', name: 'Cryo Cyan' },
  { id: 'rose', hex: '#FB7185', name: 'Supernova Rose' },
  { id: 'emerald', hex: '#34D399', name: 'Aurora Emerald' },
];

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
    badgeClass:
      'text-amber-700 bg-amber-500/12 border-amber-500/30 dark:text-amber-300 dark:bg-amber-400/10 dark:border-amber-400/25',
    dotColor: '#F5B942',
  },
  cruise: {
    label: 'Cruise',
    tagline: 'Steady Target Session',
    boost: 24,
    energyMatch: 'steady',
    badgeClass:
      'text-teal-700 bg-teal-500/12 border-teal-500/30 dark:text-teal-300 dark:bg-teal-400/10 dark:border-teal-400/25',
    dotColor: '#2DD4BF',
  },
  full: {
    label: 'Full Burn',
    tagline: 'High-Energy Stretch',
    boost: 34,
    energyMatch: 'high',
    badgeClass:
      'text-violet-700 bg-violet-500/12 border-violet-500/30 dark:text-violet-300 dark:bg-violet-400/10 dark:border-violet-400/25',
    dotColor: '#A78BFA',
  },
};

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

export function isShielded(res, currentDay) {
  return Boolean(res.shieldUntilDay && currentDay <= res.shieldUntilDay);
}

export function getOrbitZone(altitude, shielded = false) {
  if (shielded) {
    return {
      key: 'shielded',
      label: 'Orbit Shielded',
      color: '#0284C7',
      badge:
        'bg-sky-500/12 text-sky-700 border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30',
      summary: 'Gravitational decay paused guilt-free.',
    };
  }
  if (altitude >= 78) {
    return {
      key: 'locked',
      label: 'Locked In',
      color: '#0D9488',
      badge:
        'bg-teal-500/12 text-teal-700 border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-400/30',
      summary: 'Tight, high-momentum inner orbit.',
    };
  }
  if (altitude >= 50) {
    return {
      key: 'cruising',
      label: 'Cruising',
      color: '#D97706',
      badge:
        'bg-amber-500/12 text-amber-700 border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/30',
      summary: 'Stable trajectory. Keep firing sparks.',
    };
  }
  if (altitude >= 26) {
    return {
      key: 'drifting',
      label: 'Drifting',
      color: '#E11D48',
      badge:
        'bg-rose-500/12 text-rose-700 border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/35',
      summary: 'Pulling outward. A 2-min Spark arrests drift.',
    };
  }
  return {
    key: 'escape',
    label: 'Escape Rim',
    color: '#E11D48',
    badge:
      'bg-rose-500/18 text-rose-800 border-rose-500/45 dark:bg-rose-600/20 dark:text-rose-200 dark:border-rose-500/50',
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
      if (isShielded(res, nextDay)) {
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

  const nextAltitude = clamp(Math.round(res.altitude + boost), 8, 100);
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
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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

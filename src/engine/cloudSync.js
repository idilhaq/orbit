import { supabase } from '../lib/supabase';
import { LEGACY_COLOR_MAP } from './orbitEngine';
import { DEFAULT_THEME_STYLE } from '../data/themes';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value) {
  return typeof value === 'string' && UUID_RE.test(value);
}

export function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // RFC 4122 v4 fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Ensures every resolution and log ID is a valid Postgres UUID while preserving
 * foreign key links from logs -> resolutions.
 */
export function normalizeStateUuids(state) {
  const idMap = new Map();

  const mapRes = (r) => {
    const nextId = isUuid(r.id) ? r.id : generateUuid();
    idMap.set(r.id, nextId);
    return {
      ...r,
      id: nextId,
      color: LEGACY_COLOR_MAP[r.color] || r.color || '#2E8B7D',
    };
  };

  const resolutions = (state.resolutions || []).map(mapRes);
  const completed = (state.completed || []).map(mapRes);
  const retired = (state.retired || []).map(mapRes);

  const logs = (state.logs || []).map((l) => ({
    ...l,
    id: isUuid(l.id) ? l.id : generateUuid(),
    resolutionId: idMap.get(l.resolutionId) || (isUuid(l.resolutionId) ? l.resolutionId : null),
    color: LEGACY_COLOR_MAP[l.color] || l.color || '#2E8B7D',
  }));

  return {
    ...state,
    resolutions,
    completed,
    retired,
    logs,
  };
}

function profileToRow(userId, state) {
  return {
    user_id: userId,
    north_star: state.northStar || 'Become someone who creates, moves & stays curious',
    current_day: Math.min(365, Math.max(1, Math.round(state.currentDay || 1))),
    energy_level: ['low', 'steady', 'high'].includes(state.energyLevel)
      ? state.energyLevel
      : 'steady',
    theme_mode: state.theme === 'dark' ? 'dark' : 'light',
    theme_style: state.themeStyle || DEFAULT_THEME_STYLE,
    sound_enabled: Boolean(state.soundEnabled ?? true),
    ambient_mood: ['observatory', 'solar_wind', 'quiet_pulse'].includes(state.ambientMood)
      ? state.ambientMood
      : 'observatory',
    ambient_volume:
      typeof state.ambientVolume === 'number'
        ? Math.min(1, Math.max(0, Number(state.ambientVolume.toFixed(2))))
        : 0.55,
  };
}

function resolutionToRow(userId, res, status = 'active') {
  return {
    id: res.id,
    user_id: userId,
    kind: res.kind === 'mission' ? 'mission' : 'habit',
    title: res.title,
    category: res.category || 'custom',
    color: res.color || '#2E8B7D',
    cadence: ['daily', '3x_week', 'weekly'].includes(res.cadence) ? res.cadence : 'daily',
    altitude: Math.min(100, Math.max(0, Number(res.altitude ?? 65))),
    target_day: res.targetDay ?? null,
    milestones: Array.isArray(res.milestones) ? res.milestones : [],
    tier_spark: res.tiers?.spark || '',
    tier_cruise: res.tiers?.cruise || '',
    tier_full: res.tiers?.full || '',
    anchor_cue: res.anchorCue || '',
    capsule_why: res.timeCapsule?.why || '',
    capsule_rescue_note: res.timeCapsule?.rescueNote || '',
    capsule_sealed_date: res.timeCapsule?.sealedDate || 'Dec 31, 2026',
    shield_until_day: res.shieldUntilDay ?? null,
    shield_reason: res.shieldReason ?? null,
    last_burn_day: res.lastBurnDay ?? null,
    orbit_angle: typeof res.orbitAngle === 'number' ? res.orbitAngle : 0,
    orbit_speed: typeof res.orbitSpeed === 'number' ? res.orbitSpeed : 0.16,
    created_day: Math.min(365, Math.max(1, Math.round(res.createdDay || 1))),
    status,
    completed_day: status === 'completed' ? res.completedDay ?? null : null,
    victory_note: status === 'completed' ? res.victoryNote ?? null : null,
    retired_day: status === 'retired' ? res.retiredDay ?? null : null,
    lesson_learned: status === 'retired' ? res.lessonLearned ?? null : null,
  };
}

function rowToResolution(row) {
  const base = {
    id: row.id,
    kind: row.kind === 'mission' ? 'mission' : 'habit',
    title: row.title,
    category: row.category,
    color: LEGACY_COLOR_MAP[row.color] || row.color,
    cadence: row.cadence,
    altitude: Number(row.altitude),
    targetDay: row.target_day ?? null,
    milestones: Array.isArray(row.milestones) ? row.milestones : [],
    tiers: {
      spark: row.tier_spark,
      cruise: row.tier_cruise,
      full: row.tier_full,
    },
    anchorCue: row.anchor_cue || '',
    timeCapsule: {
      why: row.capsule_why || '',
      rescueNote: row.capsule_rescue_note || '',
      sealedDate: row.capsule_sealed_date || 'Dec 31, 2026',
    },
    shieldUntilDay: row.shield_until_day,
    shieldReason: row.shield_reason,
    lastBurnDay: row.last_burn_day,
    orbitAngle: Number(row.orbit_angle),
    orbitSpeed: Number(row.orbit_speed),
    createdDay: row.created_day,
  };

  if (row.status === 'completed') {
    return {
      ...base,
      completedDay: row.completed_day,
      victoryNote: row.victory_note,
    };
  }
  if (row.status === 'retired') {
    return {
      ...base,
      retiredDay: row.retired_day,
      lessonLearned: row.lesson_learned,
    };
  }
  return base;
}

function logToRow(userId, log) {
  return {
    id: log.id,
    user_id: userId,
    resolution_id: isUuid(log.resolutionId) ? log.resolutionId : null,
    resolution_title: log.resolutionTitle || 'Orbit',
    color: log.color || '#2E8B7D',
    day: Math.min(365, Math.max(1, Math.round(log.day || 1))),
    log_type: log.type,
    note: log.note || '',
    altitude_after:
      typeof log.altitudeAfter === 'number' ? Number(log.altitudeAfter) : null,
    upgraded_from: log.upgradedFrom || null,
  };
}

function rowToLog(row) {
  return {
    id: row.id,
    resolutionId: row.resolution_id,
    resolutionTitle: row.resolution_title,
    color: LEGACY_COLOR_MAP[row.color] || row.color,
    day: row.day,
    type: row.log_type,
    note: row.note || '',
    altitudeAfter: row.altitude_after !== null ? Number(row.altitude_after) : undefined,
    upgradedFrom: row.upgraded_from || undefined,
  };
}

/**
 * Loads the authenticated user's profile, active/retired resolutions, and logs.
 */
export async function fetchCloudState(userId) {
  if (!supabase || !userId) return { exists: false, state: null };

  const [profileRes, resolutionsRes, logsRes] = await Promise.all([
    supabase
      .from('orbit_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('orbit_resolutions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true }),
    supabase
      .from('orbit_logs')
      .select('*')
      .eq('user_id', userId)
      .order('day', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(500),
  ]);

  if (profileRes.error) throw profileRes.error;
  if (resolutionsRes.error) throw resolutionsRes.error;
  if (logsRes.error) throw logsRes.error;

  if (!profileRes.data) {
    return { exists: false, state: null };
  }

  const profile = profileRes.data;
  const allRows = resolutionsRes.data || [];
  const logs = (logsRes.data || []).map(rowToLog);

  const resolutions = allRows
    .filter((r) => r.status === 'active')
    .map(rowToResolution);

  const completed = allRows
    .filter((r) => r.status === 'completed')
    .map((r) => {
      const parsed = rowToResolution(r);
      const totalBurns = logs.filter(
        (l) =>
          l.resolutionId === r.id &&
          (l.type === 'spark' || l.type === 'cruise' || l.type === 'full')
      ).length;
      return { ...parsed, totalBurns };
    });

  const retired = allRows
    .filter((r) => r.status === 'retired')
    .map((r) => {
      const parsed = rowToResolution(r);
      const totalBurns = logs.filter(
        (l) =>
          l.resolutionId === r.id &&
          (l.type === 'spark' || l.type === 'cruise' || l.type === 'full')
      ).length;
      return { ...parsed, totalBurns };
    });

  return {
    exists: true,
    state: {
      isDemo: false,
      northStar: profile.north_star,
      currentDay: profile.current_day,
      energyLevel: profile.energy_level,
      theme: profile.theme_mode,
      themeStyle: profile.theme_style || DEFAULT_THEME_STYLE,
      soundEnabled: profile.sound_enabled,
      ambientMood: profile.ambient_mood,
      ambientVolume: Number(profile.ambient_volume),
      resolutions,
      completed,
      retired,
      logs,
    },
  };
}

/**
 * Replaces the user's cloud snapshot with a normalized Orbit state (used when
 * seeding a brand-new account, importing JSON, or resetting to demo/fresh).
 */
export async function pushFullStateToCloud(userId, rawState) {
  if (!supabase || !userId) return rawState;

  const normalized = normalizeStateUuids({ ...rawState, isDemo: false });

  // 1. Upsert profile
  const { error: profileErr } = await supabase
    .from('orbit_profiles')
    .upsert(profileToRow(userId, normalized), { onConflict: 'user_id' });
  if (profileErr) throw profileErr;

  // 2. Clear existing logs & resolutions for clean replacement
  const { error: delLogsErr } = await supabase
    .from('orbit_logs')
    .delete()
    .eq('user_id', userId);
  if (delLogsErr) throw delLogsErr;

  const { error: delResErr } = await supabase
    .from('orbit_resolutions')
    .delete()
    .eq('user_id', userId);
  if (delResErr) throw delResErr;

  // 3. Insert active + completed + retired resolutions
  const resRows = [
    ...normalized.resolutions.map((r) => resolutionToRow(userId, r, 'active')),
    ...(normalized.completed || []).map((r) => resolutionToRow(userId, r, 'completed')),
    ...normalized.retired.map((r) => resolutionToRow(userId, r, 'retired')),
  ];

  if (resRows.length > 0) {
    const { error: insResErr } = await supabase
      .from('orbit_resolutions')
      .insert(resRows);
    if (insResErr) throw insResErr;
  }

  // 4. Insert logs
  const logRows = normalized.logs.map((l) => logToRow(userId, l));
  if (logRows.length > 0) {
    const { error: insLogsErr } = await supabase
      .from('orbit_logs')
      .insert(logRows);
    if (insLogsErr) throw insLogsErr;
  }

  return normalized;
}

export async function syncProfile(userId, state) {
  if (!supabase || !userId) return;
  const { error } = await supabase
    .from('orbit_profiles')
    .upsert(profileToRow(userId, state), { onConflict: 'user_id' });
  if (error) throw error;
}

export async function syncResolution(userId, res, status = 'active') {
  if (!supabase || !userId || !res || !isUuid(res.id)) return;
  const { error } = await supabase
    .from('orbit_resolutions')
    .upsert(resolutionToRow(userId, res, status), { onConflict: 'id' });
  if (error) throw error;
}

export async function syncResolutionsBatch(userId, resolutions) {
  if (!supabase || !userId || !resolutions?.length) return;
  const rows = resolutions
    .filter((r) => isUuid(r.id))
    .map((r) => resolutionToRow(userId, r, 'active'));
  if (rows.length === 0) return;
  const { error } = await supabase
    .from('orbit_resolutions')
    .upsert(rows, { onConflict: 'id' });
  if (error) throw error;
}

export async function syncLog(userId, log) {
  if (!supabase || !userId || !log || !isUuid(log.id)) return;
  const { error } = await supabase
    .from('orbit_logs')
    .upsert(logToRow(userId, log), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteResolutionFromCloud(userId, resolutionId) {
  if (!supabase || !userId || !isUuid(resolutionId)) return;
  const { error } = await supabase
    .from('orbit_resolutions')
    .delete()
    .eq('id', resolutionId)
    .eq('user_id', userId);
  if (error) throw error;
}

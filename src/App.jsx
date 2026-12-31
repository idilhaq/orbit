import React, { useState, useEffect, useRef, useCallback } from 'react';
import TopBar from './components/TopBar';
import MobileBottomNav from './components/MobileBottomNav';
import OrbitalCanvas from './components/OrbitalCanvas';
import ResolutionDeck from './components/ResolutionDeck';
import RescueModal from './components/RescueModal';
import CreateResolutionModal from './components/CreateResolutionModal';
import EditResolutionModal from './components/EditResolutionModal';
import HorizonView from './components/HorizonView';
import VaultView from './components/VaultView';
import ShareModal from './components/ShareModal';
import AuthModal from './components/AuthModal';
import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  LEGACY_COLOR_MAP,
  advanceSimulationDays,
  applyThrustBurn,
  clamp,
  createClientId,
  getMissionProgress,
  getResolutionStats,
  isMission,
  isShielded,
} from './engine/orbitEngine';
import {
  createDemoState,
  hasDemoData,
  removeDemoData,
} from './data/presets';
import { DEFAULT_THEME_STYLE, getThemeMeta } from './data/themes';
import { supabase } from './lib/supabase';
import {
  deleteResolutionFromCloud,
  fetchCloudState,
  pushFullStateToCloud,
  syncLog,
  syncProfile,
  syncResolution,
  syncResolutionsBatch,
} from './engine/cloudSync';
import {
  playBurnSound,
  playCapsuleSound,
  playShieldSound,
  startAmbient,
  stopAmbient,
  setAmbientVolume,
} from './engine/soundEngine';

function loadInitialState() {
  try {
    const saved =
      localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.resolutions)) {
        // Gently harmonize legacy neon palette hexes into the mineral pigment palette
        const mapColor = (c) => LEGACY_COLOR_MAP[c] || c;
        return {
          ...parsed,
          resolutions: parsed.resolutions.map((r) => ({ ...r, color: mapColor(r.color) })),
          completed: Array.isArray(parsed.completed)
            ? parsed.completed.map((r) => ({ ...r, color: mapColor(r.color) }))
            : [],
          retired: Array.isArray(parsed.retired)
            ? parsed.retired.map((r) => ({ ...r, color: mapColor(r.color) }))
            : [],
          logs: Array.isArray(parsed.logs)
            ? parsed.logs.map((l) => ({ ...l, color: mapColor(l.color) }))
            : [],
        };
      }
    }
  } catch {
    // Fallback to demo state
  }
  return createDemoState();
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [activeView, setActiveView] = useState('observatory');
  const [selectedId, setSelectedId] = useState(() => {
    const init = loadInitialState();
    // Highlight the drifting resolution first in demo mode so user sees rescue magic immediately!
    const drifting = init.resolutions.find((r) => r.altitude < 50);
    return drifting?.id || init.resolutions[0]?.id || null;
  });

  const [rescueTargetId, setRescueTargetId] = useState(null);
  const [editTargetId, setEditTargetId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [shareConfig, setShareConfig] = useState(null);
  const [burstEvent, setBurstEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  // Supabase Auth & Cloud Sync state
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'error'
  const [syncError, setSyncError] = useState(null);
  const stateRef = useRef(state);
  const hydratedUserIdRef = useRef(null);
  const profileSyncTimerRef = useRef(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const runCloudTask = useCallback(async (task) => {
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const result = await task();
      setSyncStatus('synced');
      return result;
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err?.message || 'Could not sync with Postgres.');
      return null;
    }
  }, []);

  const hydrateFromCloud = useCallback(
    async (authUser) => {
      if (!authUser || !supabase) return;
      if (hydratedUserIdRef.current === authUser.id) return;
      hydratedUserIdRef.current = authUser.id;

      await runCloudTask(async () => {
        const res = await fetchCloudState(authUser.id);
        if (res.exists && res.state) {
          setState(res.state);
        } else {
          // Brand-new cloud account: upload current local state cleanly with UUIDs
          const seeded = await pushFullStateToCloud(authUser.id, stateRef.current);
          setState(seeded);
        }
      });
    },
    [runCloudTask]
  );

  // Listen to Supabase Auth session changes
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const nextUser = data.session?.user || null;
      setUser(nextUser);
      if (nextUser) {
        hydrateFromCloud(nextUser);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      setUser(nextUser);
      if (nextUser) {
        hydrateFromCloud(nextUser);
      } else {
        hydratedUserIdRef.current = null;
        setSyncStatus('idle');
        setSyncError(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [hydrateFromCloud]);

  // Debounced sync for profile/preference edits when signed in
  const scheduleProfileSync = useCallback(
    (nextState) => {
      if (!user || !supabase) return;
      if (profileSyncTimerRef.current) {
        clearTimeout(profileSyncTimerRef.current);
      }
      profileSyncTimerRef.current = setTimeout(() => {
        runCloudTask(() => syncProfile(user.id, nextState));
      }, 400);
    },
    [user, runCloudTask]
  );

  // Stop ambient audio cleanly on unmount
  useEffect(() => {
    return () => {
      stopAmbient(true);
      if (profileSyncTimerRef.current) clearTimeout(profileSyncTimerRef.current);
    };
  }, []);

  // Sync theme mode, style & browser theme-color meta tag
  const activeTheme = state.theme || 'light';
  const activeStyle = state.themeStyle || DEFAULT_THEME_STYLE;
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.documentElement.setAttribute('data-style', activeStyle);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const themeMeta = getThemeMeta(activeStyle);
      meta.setAttribute(
        'content',
        themeMeta.metaColor[activeTheme === 'dark' ? 'dark' : 'light']
      );
    }
  }, [activeTheme, activeStyle]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Keep selectedId valid if resolutions change
  useEffect(() => {
    if (
      state.resolutions.length > 0 &&
      !state.resolutions.some((r) => r.id === selectedId)
    ) {
      setSelectedId(state.resolutions[0].id);
    }
  }, [state.resolutions, selectedId]);

  const showToast = (msg, action = null) => {
    const id = Date.now();
    setToast({ id, msg, action });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, action ? 4800 : 3000);
  };

  const openShareStudio = (mode = 'observatory', spotlightId = null) => {
    setShareConfig({ mode, spotlightId: spotlightId || selectedId });
  };

  const handleBurn = (resolutionId, tier, note = '') => {
    const target = state.resolutions.find((r) => r.id === resolutionId);
    const prevBurns = state.logs.filter(
      (l) => l.type === 'spark' || l.type === 'cruise' || l.type === 'full'
    ).length;

    const nextState = applyThrustBurn(state, resolutionId, tier, note);
    setState(nextState);
    playBurnSound(tier, state.soundEnabled);

    if (user) {
      const updatedRes = nextState.resolutions.find((r) => r.id === resolutionId);
      const todayLog = nextState.logs.find(
        (l) =>
          l.resolutionId === resolutionId &&
          l.day === nextState.currentDay &&
          (l.type === 'spark' || l.type === 'cruise' || l.type === 'full')
      );
      runCloudTask(async () => {
        if (updatedRes) await syncResolution(user.id, updatedRes, 'active');
        if (todayLog) await syncLog(user.id, todayLog);
      });
    }

    if (target) {
      setBurstEvent({
        id: Date.now(),
        resolutionId,
        color: target.color,
        tier,
      });

      const updated = nextState.resolutions.find((r) => r.id === resolutionId);
      const nextBurns = nextState.logs.filter(
        (l) => l.type === 'spark' || l.type === 'cruise' || l.type === 'full'
      ).length;

      const crossedLock = target.altitude < 78 && updated && updated.altitude >= 78;
      const hitBurnMilestone =
        nextBurns > prevBurns && [5, 10, 15, 25, 50, 100, 200, 365].includes(nextBurns);

      if (crossedLock) {
        showToast(`Locked in on "${target.title}" (${Math.round(updated.altitude)}%)`, {
          label: 'Share card',
          onClick: () => openShareStudio('spotlight', resolutionId),
        });
      } else if (hitBurnMilestone) {
        showToast(`Milestone reached: ${nextBurns} burns logged in 2027`, {
          label: 'Share milestone',
          onClick: () => openShareStudio('milestone', resolutionId),
        });
      }
    }
  };

  const handleAdvanceDays = (days) => {
    const nextState = advanceSimulationDays(state, days);
    setState(nextState);
    if (user) {
      runCloudTask(async () => {
        await syncProfile(user.id, nextState);
        await syncResolutionsBatch(user.id, nextState.resolutions);
      });
    }
    showToast(`Fast-forwarded +${days} day${days > 1 ? 's' : ''} — gravity applied.`);
  };

  const handleCreateResolution = (payload) => {
    const baseState = payload.clearDemo ? removeDemoData(state) : state;
    const newId = createClientId();
    const isMissionItem = payload.kind === 'mission';
    const newRes = {
      id: newId,
      kind: isMissionItem ? 'mission' : 'habit',
      title: payload.title,
      category: 'custom',
      color: payload.color,
      cadence: payload.cadence,
      altitude: isMissionItem ? 0 : 65,
      targetDay: isMissionItem ? payload.targetDay ?? null : null,
      milestones: isMissionItem ? payload.milestones || [] : [],
      tiers: payload.tiers,
      anchorCue: payload.anchorCue,
      timeCapsule: payload.timeCapsule,
      shieldUntilDay: null,
      shieldReason: null,
      lastBurnDay: baseState.currentDay,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitSpeed: 0.14 + Math.random() * 0.08,
      createdDay: baseState.currentDay,
    };

    const nextState = {
      ...baseState,
      isDemo: false,
      resolutions: [...baseState.resolutions, newRes],
    };

    setState(nextState);
    if (user) {
      if (payload.clearDemo) {
        runCloudTask(async () => {
          const synced = await pushFullStateToCloud(user.id, nextState);
          setState(synced);
        });
      } else {
        runCloudTask(() => syncResolution(user.id, newRes, 'active'));
      }
    }
    setSelectedId(newId);
    playBurnSound('cruise', state.soundEnabled);
    showToast(
      payload.clearDemo
        ? `Demo cleared — launched "${payload.title}"!`
        : isMissionItem
          ? `Launched mission "${payload.title}"!`
          : `Launched "${payload.title}" into 2027 orbit!`
    );
  };

  const handleToggleMilestone = (resolutionId, milestoneId) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    if (!res) return;

    let toggledTitle = '';
    let nowDone = false;
    const nextMilestones = (res.milestones || []).map((ms) => {
      if (ms.id !== milestoneId) return ms;
      nowDone = !ms.done;
      toggledTitle = ms.title;
      return {
        ...ms,
        done: nowDone,
        completedDay: nowDone ? state.currentDay : null,
      };
    });

    const nextPct = getMissionProgress({ ...res, milestones: nextMilestones }).pct;
    const updatedRes = {
      ...res,
      milestones: nextMilestones,
      altitude: nextPct,
      lastBurnDay: nowDone ? state.currentDay : res.lastBurnDay,
    };

    const newLog = nowDone
      ? {
          id: createClientId(),
          resolutionId,
          resolutionTitle: res.title,
          color: res.color,
          day: state.currentDay,
          type: 'milestone',
          note: `Completed checkpoint: ${toggledTitle}`,
          altitudeAfter: nextPct,
        }
      : null;

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId ? updatedRes : r
      ),
      logs: newLog ? [newLog, ...prev.logs] : prev.logs,
    }));

    if (nowDone) {
      playBurnSound(nextPct >= 100 ? 'full' : 'cruise', state.soundEnabled);
      setBurstEvent({
        id: Date.now(),
        resolutionId,
        color: res.color,
        tier: nextPct >= 100 ? 'full' : 'cruise',
      });
    }

    if (user) {
      runCloudTask(async () => {
        await syncResolution(user.id, updatedRes, 'active');
        if (newLog) await syncLog(user.id, newLog);
      });
    }
  };

  const handleAddMilestone = (resolutionId, title) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    if (!res) return;

    const nextMilestones = [
      ...(res.milestones || []),
      { id: createClientId(), title, done: false, completedDay: null },
    ];
    const nextPct = getMissionProgress({ ...res, milestones: nextMilestones }).pct;
    const updatedRes = { ...res, milestones: nextMilestones, altitude: nextPct };

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId ? updatedRes : r
      ),
    }));
    if (user) {
      runCloudTask(() => syncResolution(user.id, updatedRes, 'active'));
    }
    showToast('Checkpoint added.');
  };

  const handleCompleteMission = (resolutionId, victoryNote) => {
    const target = state.resolutions.find((r) => r.id === resolutionId);
    if (!target) return;

    const stats = getResolutionStats(resolutionId, state.logs);
    const completedItem = {
      ...target,
      altitude: 100,
      completedDay: state.currentDay,
      victoryNote,
      totalBurns: stats.totalBurns,
    };

    const completeLog = {
      id: createClientId(),
      resolutionId: target.id,
      resolutionTitle: target.title,
      color: target.color,
      day: state.currentDay,
      type: 'complete',
      note: victoryNote,
      altitudeAfter: 100,
    };

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.filter((r) => r.id !== resolutionId),
      completed: [completedItem, ...(prev.completed || [])],
      logs: [completeLog, ...prev.logs],
    }));

    if (selectedId === resolutionId) {
      const remaining = state.resolutions.filter((r) => r.id !== resolutionId);
      setSelectedId(remaining[0]?.id || null);
    }

    playBurnSound('full', state.soundEnabled);
    if (user) {
      runCloudTask(async () => {
        await syncResolution(user.id, completedItem, 'completed');
        await syncLog(user.id, completeLog);
      });
    }

    showToast(`Mission achieved: "${target.title}"!`, {
      label: 'Share achievement',
      onClick: () => openShareStudio('milestone', null),
    });
  };

  const handleReopenMission = (completedId) => {
    const item = (state.completed || []).find((r) => r.id === completedId);
    if (!item) return;

    const reopened = {
      ...item,
      altitude: getMissionProgress(item).pct,
    };
    delete reopened.completedDay;
    delete reopened.victoryNote;
    delete reopened.totalBurns;

    setState((prev) => ({
      ...prev,
      completed: (prev.completed || []).filter((r) => r.id !== completedId),
      resolutions: [...prev.resolutions, reopened],
    }));
    if (user) {
      runCloudTask(() => syncResolution(user.id, reopened, 'active'));
    }
    setSelectedId(reopened.id);
    setActiveView('observatory');
    showToast(`Reopened mission "${reopened.title}".`);
  };

  const handleUpdateResolution = (resolutionId, updates) => {
    const existing = state.resolutions.find((r) => r.id === resolutionId);
    if (!existing) return;
    const updatedRes = {
      ...existing,
      ...updates,
      tiers: { ...existing.tiers, ...updates.tiers },
      timeCapsule: { ...existing.timeCapsule, ...updates.timeCapsule },
    };

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId ? updatedRes : r
      ),
      logs: prev.logs.map((l) =>
        l.resolutionId === resolutionId
          ? { ...l, resolutionTitle: updatedRes.title, color: updatedRes.color }
          : l
      ),
    }));
    if (user) {
      runCloudTask(() => syncResolution(user.id, updatedRes, 'active'));
    }
    showToast(`Updated "${updatedRes.title}".`);
  };

  const handleDeleteResolution = (resolutionId) => {
    const activeTarget = state.resolutions.find((r) => r.id === resolutionId);
    const completedTarget = (state.completed || []).find((r) => r.id === resolutionId);
    const retiredTarget = state.retired.find((r) => r.id === resolutionId);
    const title =
      activeTarget?.title || completedTarget?.title || retiredTarget?.title || 'Orbit';

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.filter((r) => r.id !== resolutionId),
      completed: (prev.completed || []).filter((r) => r.id !== resolutionId),
      retired: prev.retired.filter((r) => r.id !== resolutionId),
    }));
    if (selectedId === resolutionId) {
      const remaining = state.resolutions.filter((r) => r.id !== resolutionId);
      setSelectedId(remaining[0]?.id || null);
    }
    if (user) {
      runCloudTask(() => deleteResolutionFromCloud(user.id, resolutionId));
    }
    showToast(`Deleted "${title}".`);
  };

  const handleShrinkSpark = (resolutionId, newSpark) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    const updatedRes = res
      ? {
          ...res,
          altitude: clamp(Math.round(res.altitude + 10), 8, 100),
          tiers: { ...res.tiers, spark: newSpark },
        }
      : null;
    const newLog = {
      id: createClientId(),
      resolutionId,
      resolutionTitle: res?.title || 'Orbit',
      color: res?.color || '#2E8B7D',
      day: state.currentDay,
      type: 'recalibrate',
      note: `Shrank 2-min Spark to: "${newSpark}"`,
      altitudeAfter: clamp(Math.round((res?.altitude || 30) + 10), 8, 100),
    };

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId && updatedRes ? updatedRes : r
      ),
      logs: [newLog, ...prev.logs],
    }));
    if (user && updatedRes) {
      runCloudTask(async () => {
        await syncResolution(user.id, updatedRes, 'active');
        await syncLog(user.id, newLog);
      });
    }
    playBurnSound('spark', state.soundEnabled);
    showToast('Spark shrunk & orbit stabilized (+10%).');
  };

  const handleUpdateCue = (resolutionId, newCue) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    const updatedRes = res ? { ...res, anchorCue: newCue } : null;
    const newLog = {
      id: createClientId(),
      resolutionId,
      resolutionTitle: res?.title || 'Orbit',
      color: res?.color || '#2E8B7D',
      day: state.currentDay,
      type: 'recalibrate',
      note: `Updated Anchor Cue: "${newCue}"`,
      altitudeAfter: res?.altitude,
    };

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId && updatedRes ? updatedRes : r
      ),
      logs: [newLog, ...prev.logs],
    }));
    if (user && updatedRes) {
      runCloudTask(async () => {
        await syncResolution(user.id, updatedRes, 'active');
        await syncLog(user.id, newLog);
      });
    }
    showToast('New Anchor Cue locked in.');
  };

  const handleActivateShield = (resolutionId, days, reason) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    const updatedRes = res
      ? {
          ...res,
          shieldUntilDay: state.currentDay + days,
          shieldReason: reason || `Paused decay for ${days} days`,
        }
      : null;
    const newLog = {
      id: createClientId(),
      resolutionId,
      resolutionTitle: res?.title || 'Orbit',
      color: res?.color || '#3C7294',
      day: state.currentDay,
      type: 'shield',
      note: `Engaged ${days}-day Orbit Shield${reason ? `: ${reason}` : ''}`,
      altitudeAfter: res?.altitude,
    };

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId && updatedRes ? updatedRes : r
      ),
      logs: [newLog, ...prev.logs],
    }));
    if (user && updatedRes) {
      runCloudTask(async () => {
        await syncResolution(user.id, updatedRes, 'active');
        await syncLog(user.id, newLog);
      });
    }
    playShieldSound(state.soundEnabled);
    showToast(`Orbit Shield active for ${days} days — guilt-free.`);
  };

  const handleRemoveShield = (resolutionId) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    const updatedRes = res ? { ...res, shieldUntilDay: null, shieldReason: null } : null;
    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId && updatedRes ? updatedRes : r
      ),
    }));
    if (user && updatedRes) {
      runCloudTask(() => syncResolution(user.id, updatedRes, 'active'));
    }
    showToast('Orbit Shield disengaged.');
  };

  const handleRetire = (resolutionId, lessonLearned) => {
    const target = state.resolutions.find((r) => r.id === resolutionId);
    if (!target) return;
    const stats = getResolutionStats(resolutionId, state.logs);
    const retiredItem = {
      ...target,
      retiredDay: state.currentDay,
      lessonLearned,
      totalBurns: stats.totalBurns,
    };

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.filter((r) => r.id !== resolutionId),
      retired: [retiredItem, ...prev.retired],
    }));
    if (user) {
      runCloudTask(() => syncResolution(user.id, retiredItem, 'retired'));
    }
    showToast(`"${target.title}" retired with honor to your Vault.`);
  };

  const handleRestoreRetired = (retiredId) => {
    const item = state.retired.find((r) => r.id === retiredId);
    if (!item) return;

    const restored = {
      ...item,
      altitude: 60,
      lastBurnDay: state.currentDay,
      shieldUntilDay: null,
      shieldReason: null,
    };
    delete restored.retiredDay;
    delete restored.lessonLearned;
    delete restored.totalBurns;

    setState((prev) => ({
      ...prev,
      retired: prev.retired.filter((r) => r.id !== retiredId),
      resolutions: [...prev.resolutions, restored],
    }));
    if (user) {
      runCloudTask(() => syncResolution(user.id, restored, 'active'));
    }
    setSelectedId(restored.id);
    setActiveView('observatory');
    showToast(`Re-launched "${restored.title}" into orbit!`);
  };

  const handleRemoveDemoData = () => {
    const cleaned = removeDemoData(state);
    setState(cleaned);
    setSelectedId(cleaned.resolutions[0]?.id || null);
    if (user) {
      runCloudTask(async () => {
        const synced = await pushFullStateToCloud(user.id, cleaned);
        setState(synced);
      });
    }
    setActiveView('observatory');
    showToast(
      cleaned.resolutions.length > 0
        ? 'Sample demo orbits removed — your custom orbits were kept.'
        : 'Demo data cleared — ready for your first orbit.'
    );
  };

  const handleLoadDemo = () => {
    const demo = { ...createDemoState(), theme: activeTheme, themeStyle: activeStyle };
    if (user) {
      runCloudTask(async () => {
        const synced = await pushFullStateToCloud(user.id, demo);
        setState(synced);
        setSelectedId(synced.resolutions[2]?.id || synced.resolutions[0]?.id || null);
      });
    } else {
      setState(demo);
      setSelectedId('res-read');
    }
    setActiveView('observatory');
    showToast('Loaded Jan 14 ("Quitter’s Day") interactive demo.');
  };

  const handleChangeThemeMode = (mode) => {
    const nextState = { ...state, theme: mode };
    setState(nextState);
    scheduleProfileSync(nextState);
  };

  const handleChangeThemeStyle = (themeStyle) => {
    const meta = getThemeMeta(themeStyle);
    const nextState = { ...state, themeStyle };
    setState(nextState);
    scheduleProfileSync(nextState);
    showToast(`Theme switched to ${meta.name}.`);
  };

  const handleForceSync = async () => {
    if (!user || !supabase) return;
    await runCloudTask(async () => {
      const synced = await pushFullStateToCloud(user.id, stateRef.current);
      setState(synced);
    });
    showToast('Synced with Supabase Postgres.');
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    showToast('Signed out — local mode active.');
  };

  const handleToggleAmbient = () => {
    if (ambientPlaying) {
      stopAmbient();
      setAmbientPlaying(false);
    } else {
      const mood = state.ambientMood || 'observatory';
      const vol = typeof state.ambientVolume === 'number' ? state.ambientVolume : 0.55;
      const started = startAmbient(mood, vol);
      if (started) {
        setAmbientPlaying(true);
      }
    }
  };

  const handleChangeAmbientMood = (mood) => {
    const vol = typeof state.ambientVolume === 'number' ? state.ambientVolume : 0.55;
    const nextState = { ...state, ambientMood: mood };
    setState(nextState);
    scheduleProfileSync(nextState);
    // Start or crossfade immediately into the selected soundscape
    const started = startAmbient(mood, vol);
    if (started) {
      setAmbientPlaying(true);
    }
  };

  const handleChangeAmbientVolume = (vol) => {
    const nextState = { ...state, ambientVolume: vol };
    setState(nextState);
    scheduleProfileSync(nextState);
    setAmbientVolume(vol);
  };

  const demoPresent = hasDemoData(state);
  const rescueTarget = state.resolutions.find((r) => r.id === rescueTargetId) || null;
  const editTarget = state.resolutions.find((r) => r.id === editTargetId) || null;
  const driftingCount = state.resolutions.filter(
    (r) => !isMission(r) && !isShielded(r, state.currentDay) && r.altitude < 50
  ).length;

  return (
    <div className="min-h-[100dvh] flex flex-col transition-colors">
      <TopBar
        state={state}
        ambientPlaying={ambientPlaying}
        activeView={activeView}
        onChangeView={setActiveView}
        onChangeEnergy={(energyLevel) => {
          const nextState = { ...state, energyLevel };
          setState(nextState);
          scheduleProfileSync(nextState);
        }}
        onAdvanceDays={handleAdvanceDays}
        onToggleSound={() => {
          const nextState = { ...state, soundEnabled: !state.soundEnabled };
          setState(nextState);
          scheduleProfileSync(nextState);
        }}
        onChangeThemeMode={handleChangeThemeMode}
        onChangeThemeStyle={handleChangeThemeStyle}
        onToggleAmbient={handleToggleAmbient}
        onChangeAmbientMood={handleChangeAmbientMood}
        onChangeAmbientVolume={handleChangeAmbientVolume}
        onOpenShare={() => openShareStudio('observatory', selectedId)}
        onOpenAuth={() => setShowAuthModal(true)}
        onCreateNew={() => setShowCreateModal(true)}
        user={user}
        syncStatus={syncStatus}
        hasDemo={demoPresent}
        onRemoveDemo={handleRemoveDemoData}
        onLoadDemo={handleLoadDemo}
        onUpdateNorthStar={(northStar) => {
          const nextState = { ...state, northStar };
          setState(nextState);
          scheduleProfileSync(nextState);
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 md:pb-8">
        {demoPresent && (
          <div className="surface-inset mb-4 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--ink-secondary)]">
              Sample demo data is loaded so you can explore Orbit.
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="font-medium text-[var(--ink)] underline underline-offset-2 cursor-pointer"
              >
                Add your orbit
              </button>
              <button
                type="button"
                onClick={handleRemoveDemoData}
                className="font-medium cursor-pointer"
                style={{ color: 'var(--alert)' }}
              >
                Remove demo data
              </button>
            </div>
          </div>
        )}

        {activeView === 'observatory' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 xl:col-span-8">
              <OrbitalCanvas
                resolutions={state.resolutions}
                currentDay={state.currentDay}
                selectedId={selectedId}
                onSelect={setSelectedId}
                burstEvent={burstEvent}
                northStar={state.northStar}
                theme={activeTheme}
                themeStyle={activeStyle}
                onCreateNew={() => setShowCreateModal(true)}
              />
            </div>

            <div className="lg:col-span-5 xl:col-span-4">
              <ResolutionDeck
                resolutions={state.resolutions}
                selectedId={selectedId}
                onSelect={setSelectedId}
                currentDay={state.currentDay}
                energyLevel={state.energyLevel}
                logs={state.logs}
                onBurn={handleBurn}
                onToggleMilestone={handleToggleMilestone}
                onAddMilestone={handleAddMilestone}
                onCompleteMission={handleCompleteMission}
                onOpenRescue={(id) => {
                  setRescueTargetId(id);
                  playCapsuleSound(state.soundEnabled);
                }}
                onOpenEdit={(id) => setEditTargetId(id)}
                onOpenShare={(id) => openShareStudio('spotlight', id)}
                onRemoveShield={handleRemoveShield}
                onCreateNew={() => setShowCreateModal(true)}
              />
            </div>
          </div>
        )}

        {activeView === 'horizon' && (
          <HorizonView
            state={state}
            onOpenShare={() => openShareStudio('milestone', selectedId)}
          />
        )}

        {activeView === 'vault' && (
          <VaultView
            state={state}
            onRestoreRetired={handleRestoreRetired}
            onReopenMission={handleReopenMission}
            onShareAchievement={() => openShareStudio('milestone', null)}
            onEditActive={(id) => setEditTargetId(id)}
            onDeleteResolution={handleDeleteResolution}
            onImportState={(imported) => {
              if (user) {
                runCloudTask(async () => {
                  const synced = await pushFullStateToCloud(user.id, imported);
                  setState(synced);
                });
              } else {
                setState(imported);
              }
              showToast('Imported 2027 Orbit backup successfully.');
            }}
          />
        )}
      </main>

      {/* Modals */}
      {rescueTarget && (
        <RescueModal
          resolution={rescueTarget}
          currentDay={state.currentDay}
          onClose={() => setRescueTargetId(null)}
          onQuickSpark={(id) => handleBurn(id, 'spark', 'Rescued orbit after reading Dec 31 letter!')}
          onShrinkSpark={handleShrinkSpark}
          onUpdateCue={handleUpdateCue}
          onActivateShield={handleActivateShield}
          onRetire={handleRetire}
        />
      )}

      {showCreateModal && (
        <CreateResolutionModal
          hasDemo={demoPresent}
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateResolution}
        />
      )}

      {editTarget && (
        <EditResolutionModal
          resolution={editTarget}
          onClose={() => setEditTargetId(null)}
          onSave={handleUpdateResolution}
          onDelete={handleDeleteResolution}
          onOpenTriage={(id) => {
            setRescueTargetId(id);
            playCapsuleSound(state.soundEnabled);
          }}
        />
      )}

      {showAuthModal && (
        <AuthModal
          user={user}
          syncStatus={syncStatus}
          syncError={syncError}
          resolutionsCount={state.resolutions.length}
          onClose={() => setShowAuthModal(false)}
          onForceSync={handleForceSync}
          onSignOut={handleSignOut}
          onNotify={(msg) => showToast(msg)}
        />
      )}

      {shareConfig && (
        <ShareModal
          state={state}
          initialMode={shareConfig.mode}
          initialSpotlightId={shareConfig.spotlightId}
          onClose={() => setShareConfig(null)}
          onNotify={(msg) => showToast(msg)}
        />
      )}

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeView={activeView}
        onChangeView={setActiveView}
        onCreateNew={() => setShowCreateModal(true)}
        driftingCount={driftingCount}
      />

      {/* Subtle Toast (positioned safely above mobile bottom nav) */}
      {toast && (
        <div
          className="fixed bottom-20 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 px-4 py-2.5 rounded-md text-xs font-medium flex items-center justify-between sm:justify-start gap-3"
          style={{
            backgroundColor: 'var(--ink)',
            color: 'var(--bg-surface)',
            boxShadow: 'var(--shadow-popover)',
          }}
        >
          <span>{toast.msg}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                const fn = toast.action.onClick;
                setToast(null);
                fn();
              }}
              className="underline underline-offset-2 font-semibold shrink-0 cursor-pointer"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

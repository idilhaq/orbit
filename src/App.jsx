import React, { useState, useEffect } from 'react';
import TopBar from './components/TopBar';
import MobileBottomNav from './components/MobileBottomNav';
import OrbitalCanvas from './components/OrbitalCanvas';
import ResolutionDeck from './components/ResolutionDeck';
import RescueModal from './components/RescueModal';
import CreateResolutionModal from './components/CreateResolutionModal';
import HorizonView from './components/HorizonView';
import VaultView from './components/VaultView';
import ShareModal from './components/ShareModal';
import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  LEGACY_COLOR_MAP,
  advanceSimulationDays,
  applyThrustBurn,
  clamp,
  getResolutionStats,
  isShielded,
} from './engine/orbitEngine';
import { createDemoState, createFreshState } from './data/presets';
import { DEFAULT_THEME_STYLE, getThemeMeta } from './data/themes';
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
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [shareConfig, setShareConfig] = useState(null);
  const [burstEvent, setBurstEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  // Stop ambient audio cleanly on unmount
  useEffect(() => {
    return () => stopAmbient(true);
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
    setState((prev) => advanceSimulationDays(prev, days));
    showToast(`Fast-forwarded +${days} day${days > 1 ? 's' : ''} — gravity applied.`);
  };

  const handleCreateResolution = (payload) => {
    const newId = `res-${Date.now()}`;
    const newRes = {
      id: newId,
      title: payload.title,
      category: 'custom',
      color: payload.color,
      cadence: payload.cadence,
      altitude: 65,
      tiers: payload.tiers,
      anchorCue: payload.anchorCue,
      timeCapsule: payload.timeCapsule,
      shieldUntilDay: null,
      shieldReason: null,
      lastBurnDay: state.currentDay,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitSpeed: 0.14 + Math.random() * 0.08,
      createdDay: state.currentDay,
    };

    setState((prev) => ({
      ...prev,
      resolutions: [...prev.resolutions, newRes],
    }));
    setSelectedId(newId);
    playBurnSound('cruise', state.soundEnabled);
    showToast(`Launched "${payload.title}" into 2027 orbit!`);
  };

  const handleShrinkSpark = (resolutionId, newSpark) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId
          ? {
              ...r,
              altitude: clamp(Math.round(r.altitude + 10), 8, 100),
              tiers: { ...r.tiers, spark: newSpark },
            }
          : r
      ),
      logs: [
        {
          id: `log-${Date.now()}`,
          resolutionId,
          resolutionTitle: res?.title || 'Orbit',
          color: res?.color || '#2E8B7D',
          day: prev.currentDay,
          type: 'recalibrate',
          note: `Shrank 2-min Spark to: "${newSpark}"`,
          altitudeAfter: clamp(Math.round((res?.altitude || 30) + 10), 8, 100),
        },
        ...prev.logs,
      ],
    }));
    playBurnSound('spark', state.soundEnabled);
    showToast('Spark shrunk & orbit stabilized (+10%).');
  };

  const handleUpdateCue = (resolutionId, newCue) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId ? { ...r, anchorCue: newCue } : r
      ),
      logs: [
        {
          id: `log-${Date.now()}`,
          resolutionId,
          resolutionTitle: res?.title || 'Orbit',
          color: res?.color || '#2E8B7D',
          day: prev.currentDay,
          type: 'recalibrate',
          note: `Updated Anchor Cue: "${newCue}"`,
          altitudeAfter: res?.altitude,
        },
        ...prev.logs,
      ],
    }));
    showToast('New Anchor Cue locked in.');
  };

  const handleActivateShield = (resolutionId, days, reason) => {
    const res = state.resolutions.find((r) => r.id === resolutionId);
    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId
          ? {
              ...r,
              shieldUntilDay: prev.currentDay + days,
              shieldReason: reason || `Paused decay for ${days} days`,
            }
          : r
      ),
      logs: [
        {
          id: `log-${Date.now()}`,
          resolutionId,
          resolutionTitle: res?.title || 'Orbit',
          color: res?.color || '#3C7294',
          day: prev.currentDay,
          type: 'shield',
          note: `Engaged ${days}-day Orbit Shield${reason ? `: ${reason}` : ''}`,
          altitudeAfter: res?.altitude,
        },
        ...prev.logs,
      ],
    }));
    playShieldSound(state.soundEnabled);
    showToast(`Orbit Shield active for ${days} days — guilt-free.`);
  };

  const handleRemoveShield = (resolutionId) => {
    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.map((r) =>
        r.id === resolutionId
          ? { ...r, shieldUntilDay: null, shieldReason: null }
          : r
      ),
    }));
    showToast('Orbit Shield disengaged.');
  };

  const handleRetire = (resolutionId, lessonLearned) => {
    const target = state.resolutions.find((r) => r.id === resolutionId);
    if (!target) return;
    const stats = getResolutionStats(resolutionId, state.logs);

    setState((prev) => ({
      ...prev,
      resolutions: prev.resolutions.filter((r) => r.id !== resolutionId),
      retired: [
        {
          ...target,
          retiredDay: prev.currentDay,
          lessonLearned,
          totalBurns: stats.totalBurns,
        },
        ...prev.retired,
      ],
    }));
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
    setSelectedId(restored.id);
    setActiveView('observatory');
    showToast(`Re-launched "${restored.title}" into orbit!`);
  };

  const handleStartFresh = () => {
    const fresh = { ...createFreshState(), theme: activeTheme, themeStyle: activeStyle };
    setState(fresh);
    setSelectedId(null);
    setActiveView('observatory');
    setShowCreateModal(true);
  };

  const handleLoadDemo = () => {
    const demo = { ...createDemoState(), theme: activeTheme, themeStyle: activeStyle };
    setState(demo);
    setSelectedId('res-read');
    setActiveView('observatory');
    showToast('Loaded Jan 14 ("Quitter’s Day") interactive demo.');
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: (prev.theme || 'light') === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleChangeThemeMode = (mode) => {
    setState((prev) => ({ ...prev, theme: mode }));
  };

  const handleChangeThemeStyle = (themeStyle) => {
    const meta = getThemeMeta(themeStyle);
    setState((prev) => ({ ...prev, themeStyle }));
    showToast(`Theme switched to ${meta.name}.`);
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
    setState((prev) => ({ ...prev, ambientMood: mood }));
    // Start or crossfade immediately into the selected soundscape
    const started = startAmbient(mood, vol);
    if (started) {
      setAmbientPlaying(true);
    }
  };

  const handleChangeAmbientVolume = (vol) => {
    setState((prev) => ({ ...prev, ambientVolume: vol }));
    setAmbientVolume(vol);
  };

  const rescueTarget = state.resolutions.find((r) => r.id === rescueTargetId) || null;
  const driftingCount = state.resolutions.filter(
    (r) => !isShielded(r, state.currentDay) && r.altitude < 50
  ).length;

  return (
    <div className="min-h-[100dvh] flex flex-col transition-colors">
      <TopBar
        state={state}
        ambientPlaying={ambientPlaying}
        activeView={activeView}
        onChangeView={setActiveView}
        onChangeEnergy={(energyLevel) =>
          setState((prev) => ({ ...prev, energyLevel }))
        }
        onAdvanceDays={handleAdvanceDays}
        onToggleSound={() =>
          setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
        onToggleTheme={handleToggleTheme}
        onChangeThemeMode={handleChangeThemeMode}
        onChangeThemeStyle={handleChangeThemeStyle}
        onToggleAmbient={handleToggleAmbient}
        onChangeAmbientMood={handleChangeAmbientMood}
        onChangeAmbientVolume={handleChangeAmbientVolume}
        onOpenShare={() => openShareStudio('observatory', selectedId)}
        onCreateNew={() => setShowCreateModal(true)}
        onStartFresh={handleStartFresh}
        onLoadDemo={handleLoadDemo}
        onUpdateNorthStar={(northStar) =>
          setState((prev) => ({ ...prev, northStar }))
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 md:pb-8">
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
                onOpenRescue={(id) => {
                  setRescueTargetId(id);
                  playCapsuleSound(state.soundEnabled);
                }}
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
            onImportState={(imported) => {
              setState(imported);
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
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateResolution}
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

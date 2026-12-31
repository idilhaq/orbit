import React, { useState, useEffect } from 'react';
import TopBar from './components/TopBar';
import MobileBottomNav from './components/MobileBottomNav';
import OrbitalCanvas from './components/OrbitalCanvas';
import ResolutionDeck from './components/ResolutionDeck';
import RescueModal from './components/RescueModal';
import CreateResolutionModal from './components/CreateResolutionModal';
import HorizonView from './components/HorizonView';
import VaultView from './components/VaultView';
import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  advanceSimulationDays,
  applyThrustBurn,
  clamp,
  getResolutionStats,
  isShielded,
} from './engine/orbitEngine';
import { createDemoState, createFreshState } from './data/presets';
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
        return parsed;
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
  const [burstEvent, setBurstEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  // Stop ambient audio cleanly on unmount
  useEffect(() => {
    return () => stopAmbient(true);
  }, []);

  // Sync theme attribute & browser theme-color meta tag
  const activeTheme = state.theme || 'dark';
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', activeTheme === 'light' ? '#f4f1ea' : '#060913');
    }
  }, [activeTheme]);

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

  const showToast = (msg) => {
    setToast({ id: Date.now(), msg });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  const handleBurn = (resolutionId, tier, note = '') => {
    const target = state.resolutions.find((r) => r.id === resolutionId);
    setState((prev) => applyThrustBurn(prev, resolutionId, tier, note));
    playBurnSound(tier, state.soundEnabled);
    if (target) {
      setBurstEvent({
        id: Date.now(),
        resolutionId,
        color: target.color,
        tier,
      });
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
          color: res?.color || '#2DD4BF',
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
          color: res?.color || '#2DD4BF',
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
          color: res?.color || '#38BDF8',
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
    const fresh = { ...createFreshState(), theme: activeTheme };
    setState(fresh);
    setSelectedId(null);
    setActiveView('observatory');
    setShowCreateModal(true);
  };

  const handleLoadDemo = () => {
    const demo = { ...createDemoState(), theme: activeTheme };
    setState(demo);
    setSelectedId('res-read');
    setActiveView('observatory');
    showToast('Loaded Jan 14 ("Quitter’s Day") interactive demo.');
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: (prev.theme || 'dark') === 'dark' ? 'light' : 'dark',
    }));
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
        onToggleAmbient={handleToggleAmbient}
        onChangeAmbientMood={handleChangeAmbientMood}
        onChangeAmbientVolume={handleChangeAmbientVolume}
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
                onRemoveShield={handleRemoveShield}
                onCreateNew={() => setShowCreateModal(true)}
              />
            </div>
          </div>
        )}

        {activeView === 'horizon' && <HorizonView state={state} />}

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

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeView={activeView}
        onChangeView={setActiveView}
        onCreateNew={() => setShowCreateModal(true)}
        driftingCount={driftingCount}
      />

      {/* Subtle Toast (positioned safely above mobile bottom nav) */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 px-4 py-2.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-amber-500/40 dark:border-amber-400/35 text-xs font-medium text-slate-900 dark:text-amber-100 text-center sm:text-left shadow-xl shadow-slate-900/15 dark:shadow-black/50 backdrop-blur-md">
          {toast.msg}
        </div>
      )}
    </div>
  );
}

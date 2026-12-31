import React, { useState, useRef, useEffect } from 'react';
import {
  Orbit,
  BatteryLow,
  Zap,
  Flame,
  FastForward,
  Plus,
  Volume2,
  VolumeX,
  Headphones,
  Compass,
  TrendingUp,
  Archive,
  RotateCcw,
  Pencil,
  Check,
  Sun,
  Moon,
  Calendar,
} from 'lucide-react';
import { formatDayOf2027 } from '../engine/orbitEngine';
import { AMBIENT_MOODS } from '../engine/soundEngine';

export default function TopBar({
  state,
  ambientPlaying,
  activeView,
  onChangeView,
  onChangeEnergy,
  onAdvanceDays,
  onToggleSound,
  onToggleTheme,
  onToggleAmbient,
  onChangeAmbientMood,
  onChangeAmbientVolume,
  onCreateNew,
  onStartFresh,
  onLoadDemo,
  onUpdateNorthStar,
}) {
  const [editingStar, setEditingStar] = useState(false);
  const [starDraft, setStarDraft] = useState(state.northStar);
  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [dayMenuOpen, setDayMenuOpen] = useState(false);

  const audioMenuRef = useRef(null);
  const dayMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (audioMenuRef.current && !audioMenuRef.current.contains(e.target)) {
        setAudioMenuOpen(false);
      }
      if (dayMenuRef.current && !dayMenuRef.current.contains(e.target)) {
        setDayMenuOpen(false);
      }
    };
    if (audioMenuOpen || dayMenuOpen) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('touchstart', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [audioMenuOpen, dayMenuOpen]);

  const saveStar = () => {
    if (starDraft.trim()) {
      onUpdateNorthStar(starDraft.trim());
    }
    setEditingStar(false);
  };

  const navItems = [
    { id: 'observatory', label: 'Observatory', icon: Compass },
    { id: 'horizon', label: 'Horizon', icon: TrendingUp },
    { id: 'vault', label: 'Vault', icon: Archive },
  ];

  const energies = [
    { id: 'low', label: 'Low', icon: BatteryLow },
    { id: 'steady', label: 'Steady', icon: Zap },
    { id: 'high', label: 'High', icon: Flame },
  ];

  const currentMood = state.ambientMood || 'observatory';
  const currentVolume = typeof state.ambientVolume === 'number' ? state.ambientVolume : 0.55;
  const isDark = (state.theme || 'dark') === 'dark';

  return (
    <header
      className="sticky top-0 z-30 border-b border-slate-900/10 dark:border-slate-800/80 backdrop-blur-xl transition-colors"
      style={{ backgroundColor: 'var(--bg-header)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-2.5">
        {/* Row 1: Clean Brand + Desktop Nav + Minimal Utility Icons */}
        <div className="flex items-center justify-between gap-3">
          {/* Brand (subtitle only on desktop so mobile never collides!) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Orbit className="w-4 h-4 text-amber-600 dark:text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold tracking-tight text-base text-slate-900 dark:text-white">
                  Orbit
                </span>
              </div>

              {/* North Star subtitle shown cleanly on lg+ desktop only */}
              <div className="hidden lg:block">
                {editingStar ? (
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <input
                      autoFocus
                      value={starDraft}
                      onChange={(e) => setStarDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveStar();
                        if (e.key === 'Escape') setEditingStar(false);
                      }}
                      className="bg-white dark:bg-slate-900 border border-amber-500/50 rounded px-2 py-0.5 text-xs text-slate-900 dark:text-white w-64 focus:outline-none"
                    />
                    <button
                      onClick={saveStar}
                      className="p-1 rounded bg-amber-500 dark:bg-amber-400 text-slate-950 cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setStarDraft(state.northStar);
                      setEditingStar(true);
                    }}
                    className="group flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-200 transition truncate max-w-xs cursor-pointer"
                    title="Click to edit your 2027 North Star"
                  >
                    <span className="truncate">{state.northStar}</span>
                    <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-100 transition shrink-0" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Center Nav (Tablet & Desktop) */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-900/5 dark:bg-slate-900/80 border border-slate-900/10 dark:border-slate-800/90">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onChangeView(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Compact Theme + Audio + Desktop New Orbit */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle color theme"
              className="h-9 w-9 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/10 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 flex items-center justify-center transition cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Single Clean Audio Mixer Button */}
            <div ref={audioMenuRef} className="relative">
              <button
                onClick={() => setAudioMenuOpen((o) => !o)}
                title="Observatory Audio & Ambient Soundscape"
                className={`h-9 px-2.5 sm:px-3 rounded-xl border inline-flex items-center gap-2 text-xs font-medium transition cursor-pointer ${
                  ambientPlaying
                    ? 'bg-teal-500/12 border-teal-600/35 text-teal-800 dark:bg-teal-400/12 dark:border-teal-400/40 dark:text-teal-200'
                    : 'bg-white/80 dark:bg-slate-900/80 border-slate-900/10 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-900/25 dark:hover:border-slate-700'
                }`}
              >
                {ambientPlaying ? (
                  <span className="inline-flex items-end gap-[2px] h-3.5 w-3.5 justify-center">
                    <span className="w-[2.5px] h-full rounded-full bg-teal-600 dark:bg-teal-300 origin-bottom sound-bar-1" />
                    <span className="w-[2.5px] h-full rounded-full bg-amber-600 dark:bg-amber-300 origin-bottom sound-bar-2" />
                    <span className="w-[2.5px] h-full rounded-full bg-teal-600 dark:bg-teal-300 origin-bottom sound-bar-3" />
                  </span>
                ) : (
                  <Headphones className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                )}
                <span className="hidden sm:inline">
                  {ambientPlaying ? 'Sound On' : 'Audio'}
                </span>
              </button>

              {/* Audio Mixer Popover */}
              {audioMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] glass-panel rounded-2xl border border-slate-900/15 dark:border-slate-700/80 shadow-2xl p-4 space-y-4 z-50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      Background Audio
                    </span>
                    <button
                      onClick={onToggleAmbient}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        ambientPlaying
                          ? 'bg-teal-500/15 text-teal-800 border border-teal-600/30 dark:bg-teal-400/20 dark:text-teal-200 dark:border-teal-400/35'
                          : 'bg-amber-500 dark:bg-amber-400 text-slate-950'
                      }`}
                    >
                      {ambientPlaying ? 'Pause' : 'Play'}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {AMBIENT_MOODS.map((m) => {
                      const active = currentMood === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => onChangeAmbientMood(m.id)}
                          className={`w-full text-left px-3 py-2 rounded-xl border transition cursor-pointer ${
                            active
                              ? 'bg-teal-500/10 border-teal-600/40 text-slate-900 dark:bg-slate-800/90 dark:border-teal-400/50 dark:text-white'
                              : 'bg-white/70 dark:bg-slate-950/60 border-slate-900/10 dark:border-slate-800/80 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">{m.label}</span>
                            {active && (
                              <span className="h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-300" />
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {m.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">Volume</span>
                      <span className="font-mono-tech text-slate-800 dark:text-slate-200">
                        {Math.round(currentVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(currentVolume * 100)}
                      onChange={(e) => onChangeAmbientVolume(Number(e.target.value) / 100)}
                      className="w-full accent-teal-600 dark:accent-teal-400 cursor-pointer h-2"
                    />
                  </div>

                  <div className="pt-3 border-t border-slate-900/10 dark:border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                      {state.soundEnabled ? (
                        <Volume2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-300" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>UI Chimes</span>
                    </div>
                    <button
                      onClick={onToggleSound}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        state.soundEnabled
                          ? 'bg-teal-500/12 border-teal-600/30 text-teal-800 dark:bg-teal-400/15 dark:border-teal-400/35 dark:text-teal-200'
                          : 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {state.soundEnabled ? 'On' : 'Muted'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* New Orbit button shown on md+ (mobile already has it in bottom bar!) */}
            <button
              onClick={onCreateNew}
              className="hidden md:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300 text-slate-950 font-semibold text-xs transition shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Orbit</span>
            </button>
          </div>
        </div>

        {/* Row 2: Calm Energy Dial + Compact Date/Lab Trigger (ZERO clipping!) */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-900/10 dark:border-slate-800/60">
          {/* Energy Segmented Control */}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-xs text-slate-500">Energy:</span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-900/5 dark:bg-slate-900 border border-slate-900/10 dark:border-slate-800">
              {energies.map((e) => {
                const Icon = e.icon;
                const active = state.energyLevel === e.id;
                return (
                  <button
                    key={e.id}
                    onClick={() => onChangeEnergy(e.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                      active
                        ? e.id === 'low'
                          ? 'bg-amber-500/18 text-amber-900 border border-amber-500/35 dark:bg-amber-400/20 dark:text-amber-200 dark:border-amber-400/35'
                          : e.id === 'steady'
                            ? 'bg-teal-500/18 text-teal-900 border border-teal-600/35 dark:bg-teal-400/20 dark:text-teal-200 dark:border-teal-400/35'
                            : 'bg-violet-500/18 text-violet-900 border border-violet-600/35 dark:bg-violet-400/20 dark:text-violet-200 dark:border-violet-400/35'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{e.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time-Simulator Popover Trigger */}
          <div ref={dayMenuRef} className="relative flex items-center gap-2">
            {/* Desktop inline shortcuts */}
            <div className="hidden md:flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg bg-white/80 dark:bg-slate-900 border border-slate-900/10 dark:border-slate-800 overflow-hidden">
                <button
                  onClick={() => onAdvanceDays(1)}
                  title="Simulate +1 day"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <FastForward className="w-3 h-3 text-amber-600 dark:text-amber-300" /> +1d
                </button>
                <div className="w-px h-4 bg-slate-900/10 dark:bg-slate-800" />
                <button
                  onClick={() => onAdvanceDays(4)}
                  title="Simulate +4 days"
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  +4d
                </button>
              </div>
              {state.isDemo ? (
                <button
                  onClick={onStartFresh}
                  className="px-2.5 py-1 rounded-lg bg-teal-500/12 hover:bg-teal-500/20 border border-teal-600/30 dark:bg-teal-400/10 dark:border-teal-400/30 text-teal-800 dark:text-teal-200 text-xs font-medium transition cursor-pointer"
                >
                  Start My 2027
                </button>
              ) : (
                <button
                  onClick={onLoadDemo}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900 border border-slate-900/10 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Demo
                </button>
              )}
            </div>

            {/* Clean Date Pill (toggles Time Lab popover on mobile, shows date cleanly on desktop) */}
            <button
              onClick={() => setDayMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/90 border border-slate-900/10 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
              title="Time simulator & demo options"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
              <span className="tabular-nums">{formatDayOf2027(state.currentDay)}</span>
            </button>

            {dayMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 glass-panel rounded-2xl border border-slate-900/15 dark:border-slate-700/80 shadow-2xl p-3.5 space-y-3 z-50">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Time Simulator
                  </span>
                  <span className="font-mono-tech text-slate-500">Day {state.currentDay}/365</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Fast-forward days to test orbital drift, shields, and rescue letters.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onAdvanceDays(1)}
                    className="py-2 rounded-xl bg-slate-900/5 dark:bg-slate-800 hover:bg-slate-900/10 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <FastForward className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" /> +1 Day
                  </button>
                  <button
                    onClick={() => onAdvanceDays(4)}
                    className="py-2 rounded-xl bg-slate-900/5 dark:bg-slate-800 hover:bg-slate-900/10 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    +4 Days
                  </button>
                </div>
                <div className="pt-2 border-t border-slate-900/10 dark:border-slate-800">
                  {state.isDemo ? (
                    <button
                      onClick={() => {
                        setDayMenuOpen(false);
                        onStartFresh();
                      }}
                      className="w-full py-2 rounded-xl bg-teal-500/15 border border-teal-600/30 dark:bg-teal-400/15 dark:border-teal-400/30 text-teal-800 dark:text-teal-200 text-xs font-semibold cursor-pointer"
                    >
                      Start My Real 2027
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setDayMenuOpen(false);
                        onLoadDemo();
                      }}
                      className="w-full py-2 rounded-xl bg-slate-900/5 dark:bg-slate-900 border border-slate-900/10 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reload Demo
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

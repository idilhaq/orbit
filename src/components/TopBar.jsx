import React, { useState, useRef, useEffect } from 'react';
import {
  BatteryLow,
  Zap,
  Flame,
  FastForward,
  Plus,
  Volume2,
  VolumeX,
  Headphones,
  RotateCcw,
  Pencil,
  Check,
  Sun,
  Moon,
  Calendar,
  Share2,
  Palette,
  User,
  Cloud,
} from 'lucide-react';
import { formatDayOf2027 } from '../engine/orbitEngine';
import { AMBIENT_MOODS } from '../engine/soundEngine';
import { DEFAULT_THEME_STYLE, THEMES, getThemeMeta } from '../data/themes';

export default function TopBar({
  state,
  ambientPlaying,
  activeView,
  onChangeView,
  onChangeEnergy,
  onAdvanceDays,
  onToggleSound,
  onToggleTheme,
  onChangeThemeMode,
  onChangeThemeStyle,
  onToggleAmbient,
  onChangeAmbientMood,
  onChangeAmbientVolume,
  onOpenShare,
  onOpenAuth,
  onCreateNew,
  user,
  syncStatus,
  onStartFresh,
  onLoadDemo,
  onUpdateNorthStar,
}) {
  const [editingStar, setEditingStar] = useState(false);
  const [starDraft, setStarDraft] = useState(state.northStar);
  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [dayMenuOpen, setDayMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const audioMenuRef = useRef(null);
  const dayMenuRef = useRef(null);
  const themeMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (audioMenuRef.current && !audioMenuRef.current.contains(e.target)) {
        setAudioMenuOpen(false);
      }
      if (dayMenuRef.current && !dayMenuRef.current.contains(e.target)) {
        setDayMenuOpen(false);
      }
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
        setThemeMenuOpen(false);
      }
    };
    if (audioMenuOpen || dayMenuOpen || themeMenuOpen) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('touchstart', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [audioMenuOpen, dayMenuOpen, themeMenuOpen]);

  const saveStar = () => {
    if (starDraft.trim()) {
      onUpdateNorthStar(starDraft.trim());
    }
    setEditingStar(false);
  };

  const navItems = [
    { id: 'observatory', label: 'Observatory' },
    { id: 'horizon', label: 'Horizon' },
    { id: 'vault', label: 'Vault' },
  ];

  const energies = [
    { id: 'low', label: 'Low', icon: BatteryLow },
    { id: 'steady', label: 'Steady', icon: Zap },
    { id: 'high', label: 'High', icon: Flame },
  ];

  const currentMood = state.ambientMood || 'observatory';
  const currentVolume = typeof state.ambientVolume === 'number' ? state.ambientVolume : 0.55;
  const isDark = (state.theme || 'light') === 'dark';
  const currentStyle = state.themeStyle || DEFAULT_THEME_STYLE;
  const currentThemeMeta = getThemeMeta(currentStyle);

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        {/* Row 1: Editorial Wordmark + Underlined Nav + Utility Controls */}
        <div className="flex items-center justify-between gap-3 h-14">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-[var(--ink)]"
              >
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.35" />
                <ellipse
                  cx="12"
                  cy="12"
                  rx="9"
                  ry="4"
                  transform="rotate(-28 12 12)"
                  stroke="currentColor"
                  strokeWidth="1.35"
                />
                <circle cx="12" cy="12" r="2.2" fill="var(--accent)" />
                <circle cx="19.3" cy="8.1" r="1.6" fill="currentColor" />
              </svg>
              <span className="font-editorial text-[22px] leading-none tracking-[-0.02em] text-[var(--ink)]">
                Orbit
              </span>
            </div>

            {/* Subtle divider + North Star on desktop */}
            <div
              className="hidden lg:flex items-center gap-3 pl-3 border-l min-w-0"
              style={{ borderColor: 'var(--border)' }}
            >
              {editingStar ? (
                <div className="flex items-center gap-1.5">
                  <input
                    autoFocus
                    value={starDraft}
                    onChange={(e) => setStarDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveStar();
                      if (e.key === 'Escape') setEditingStar(false);
                    }}
                    className="field-input rounded px-2 py-0.5 text-xs w-64"
                  />
                  <button
                    onClick={saveStar}
                    className="btn-ink p-1 rounded cursor-pointer"
                    aria-label="Save North Star"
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
                  className="group flex items-center gap-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] transition truncate max-w-[270px] cursor-pointer"
                  title="Click to edit your 2027 North Star"
                >
                  <span className="truncate font-editorial italic text-[13.5px]">
                    {state.northStar}
                  </span>
                  <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-70 transition shrink-0" />
                </button>
              )}
            </div>
          </div>

          {/* Center Nav (Tablet & Desktop — clean editorial underline tabs) */}
          <nav className="hidden md:flex items-center gap-6 h-full">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onChangeView(item.id)}
                  className={`relative h-full inline-flex items-center text-[13px] font-medium transition cursor-pointer ${
                    active
                      ? 'text-[var(--ink)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="absolute bottom-0 inset-x-0 h-[2px]"
                      style={{ backgroundColor: 'var(--ink)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Appearance / Theme Studio Menu */}
            <div ref={themeMenuRef} className="sm:relative">
              <button
                onClick={() => {
                  setThemeMenuOpen((o) => !o);
                  setAudioMenuOpen(false);
                  setDayMenuOpen(false);
                }}
                title={`Theme: ${currentThemeMeta.name}`}
                aria-label="Theme settings"
                className="btn-ghost h-8 px-2 sm:px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{currentThemeMeta.name}</span>
              </button>

              {themeMenuOpen && (
                <div className="surface-popover absolute inset-x-4 top-[58px] sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 rounded-lg p-4 space-y-3.5 z-50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ink)]">
                      Appearance
                    </span>
                    <div className="surface-inset inline-flex p-0.5 rounded-md">
                      {[
                        { id: 'light', label: 'Light', icon: Sun },
                        { id: 'dark', label: 'Dark', icon: Moon },
                      ].map((m) => {
                        const Icon = m.icon;
                        const active = (isDark ? 'dark' : 'light') === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onChangeThemeMode?.(m.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-[4px] text-[11px] font-medium transition cursor-pointer"
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--bg-elevated)',
                                    color: 'var(--ink)',
                                  }
                                : { color: 'var(--ink-muted)' }
                            }
                          >
                            <Icon className="w-3 h-3" />
                            <span>{m.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 max-h-[320px] overflow-y-auto pr-0.5">
                    {THEMES.map((t) => {
                      const active = currentStyle === t.id;
                      const swatches = t.swatches[isDark ? 'dark' : 'light'];
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onChangeThemeStyle?.(t.id)}
                          className="w-full text-left px-3 py-2 rounded-md border flex items-center justify-between gap-3 transition cursor-pointer"
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--bg-subtle)',
                                  borderColor: 'var(--ink)',
                                }
                              : {
                                  backgroundColor: 'transparent',
                                  borderColor: 'var(--border)',
                                }
                          }
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-medium text-[var(--ink)]">
                                {t.name}
                              </span>
                              {active && (
                                <Check className="w-3 h-3 text-[var(--accent)] shrink-0" />
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                              {t.tagline}
                            </div>
                          </div>

                          {/* 3-dot miniature palette preview */}
                          <div
                            className="inline-flex items-center gap-1 px-1.5 py-1 rounded border shrink-0"
                            style={{
                              backgroundColor: swatches[0],
                              borderColor: 'rgba(128,128,128,0.22)',
                            }}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: swatches[1] }}
                            />
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: swatches[2] }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Light/Dark Toggle */}
            <button
              onClick={onToggleTheme}
              title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
              aria-label="Toggle light or dark mode"
              className="btn-ghost h-8 w-8 rounded-md flex items-center justify-center cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {/* Audio Mixer */}
            <div ref={audioMenuRef} className="sm:relative">
              <button
                onClick={() => {
                  setAudioMenuOpen((o) => !o);
                  setThemeMenuOpen(false);
                  setDayMenuOpen(false);
                }}
                title="Ambient Soundscape & Chimes"
                className="h-8 px-2.5 rounded-md border inline-flex items-center gap-2 text-xs font-medium transition cursor-pointer"
                style={
                  ambientPlaying
                    ? {
                        backgroundColor: 'var(--sage-soft)',
                        borderColor: 'var(--sage-border)',
                        color: 'var(--sage)',
                      }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border)',
                        color: 'var(--ink-secondary)',
                      }
                }
              >
                {ambientPlaying ? (
                  <span className="inline-flex items-end gap-[2px] h-3 w-3 justify-center">
                    <span
                      className="w-[2px] h-full origin-bottom sound-bar-1"
                      style={{ backgroundColor: 'var(--sage)' }}
                    />
                    <span
                      className="w-[2px] h-full origin-bottom sound-bar-2"
                      style={{ backgroundColor: 'var(--sage)' }}
                    />
                    <span
                      className="w-[2px] h-full origin-bottom sound-bar-3"
                      style={{ backgroundColor: 'var(--sage)' }}
                    />
                  </span>
                ) : (
                  <Headphones className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">
                  {ambientPlaying ? 'Sound On' : 'Audio'}
                </span>
              </button>

              {audioMenuOpen && (
                <div className="surface-popover absolute inset-x-4 top-[58px] sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72 rounded-lg p-4 space-y-4 z-50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ink)]">
                      Background Audio
                    </span>
                    <button
                      onClick={onToggleAmbient}
                      className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                        ambientPlaying ? 'btn-ghost' : 'btn-ink'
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
                          className="w-full text-left px-3 py-2 rounded-md border transition cursor-pointer"
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--bg-subtle)',
                                  borderColor: 'var(--border-strong)',
                                  color: 'var(--ink)',
                                }
                              : {
                                  backgroundColor: 'transparent',
                                  borderColor: 'var(--border)',
                                  color: 'var(--ink-secondary)',
                                }
                          }
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-[var(--ink)]">
                              {m.label}
                            </span>
                            {active && (
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: 'var(--accent)' }}
                              />
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                            {m.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-secondary)]">Volume</span>
                      <span className="font-mono-tech text-[var(--ink)]">
                        {Math.round(currentVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(currentVolume * 100)}
                      onChange={(e) => onChangeAmbientVolume(Number(e.target.value) / 100)}
                      className="instrument-slider"
                    />
                  </div>

                  <div
                    className="pt-3 border-t flex items-center justify-between"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
                      {state.soundEnabled ? (
                        <Volume2 className="w-3.5 h-3.5 text-[var(--ink)]" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                      )}
                      <span>Interaction Chimes</span>
                    </div>
                    <button
                      onClick={onToggleSound}
                      className="btn-ghost px-2.5 py-1 rounded text-xs font-medium cursor-pointer"
                    >
                      {state.soundEnabled ? 'On' : 'Muted'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Share Snapshot */}
            <button
              onClick={onOpenShare}
              title="Share stats or milestone card"
              className="btn-ghost h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>

            {/* Account & Cloud Sync */}
            <button
              onClick={onOpenAuth}
              title={
                user
                  ? `Synced as ${user.email}`
                  : 'Sign in for cloud sync'
              }
              aria-label="Account and cloud sync"
              className="h-8 px-2 sm:px-2.5 rounded-md border inline-flex items-center gap-1.5 text-xs font-medium transition cursor-pointer"
              style={
                user
                  ? {
                      backgroundColor:
                        syncStatus === 'error'
                          ? 'var(--alert-soft)'
                          : 'var(--sage-soft)',
                      borderColor:
                        syncStatus === 'error'
                          ? 'var(--alert-border)'
                          : 'var(--sage-border)',
                      color:
                        syncStatus === 'error' ? 'var(--alert)' : 'var(--sage)',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--ink-secondary)',
                    }
              }
            >
              {user ? (
                <Cloud className="w-3.5 h-3.5" />
              ) : (
                <User className="w-3.5 h-3.5" />
              )}
              <span className="hidden xl:inline">
                {user
                  ? syncStatus === 'syncing'
                    ? 'Syncing'
                    : 'Synced'
                  : 'Sign In'}
              </span>
            </button>

            {/* New Orbit CTA (md+) */}
            <button
              onClick={onCreateNew}
              className="btn-ink hidden md:inline-flex items-center gap-1.5 h-8 px-3 rounded-md font-medium text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Orbit</span>
            </button>
          </div>
        </div>

        {/* Row 2: Energy Dial + Date & Time Lab */}
        <div
          className="flex items-center justify-between gap-2 py-2 border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {/* Energy Segmented Control */}
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline text-xs text-[var(--ink-muted)]">
              Today’s energy
            </span>
            <div className="surface-inset inline-flex items-center p-0.5 rounded-md">
              {energies.map((e) => {
                const Icon = e.icon;
                const active = state.energyLevel === e.id;
                return (
                  <button
                    key={e.id}
                    onClick={() => onChangeEnergy(e.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'text-[var(--ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--bg-elevated)',
                            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06)',
                          }
                        : undefined
                    }
                  >
                    <Icon className="w-3 h-3" />
                    <span>{e.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time Simulator */}
          <div ref={dayMenuRef} className="relative flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2">
              <div
                className="inline-flex items-center rounded-md border overflow-hidden"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <button
                  onClick={() => onAdvanceDays(1)}
                  title="Simulate +1 day"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-tech text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition cursor-pointer"
                >
                  <FastForward className="w-3 h-3 text-[var(--brass)]" />
                  +1d
                </button>
                <div className="w-px h-4" style={{ backgroundColor: 'var(--border)' }} />
                <button
                  onClick={() => onAdvanceDays(4)}
                  title="Simulate +4 days"
                  className="px-2.5 py-1 text-xs font-mono-tech text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition cursor-pointer"
                >
                  +4d
                </button>
              </div>

              {state.isDemo ? (
                <button
                  onClick={onStartFresh}
                  className="btn-ghost px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer"
                  style={{ color: 'var(--sage)', borderColor: 'var(--sage-border)' }}
                >
                  Start My 2027
                </button>
              ) : (
                <button
                  onClick={onLoadDemo}
                  className="btn-ghost inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Demo
                </button>
              )}
            </div>

            <button
              onClick={() => {
                setDayMenuOpen((o) => !o);
                setThemeMenuOpen(false);
                setAudioMenuOpen(false);
              }}
              className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[var(--ink)] cursor-pointer"
              title="Time simulator & demo options"
            >
              <Calendar className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              <span className="font-mono-tech">{formatDayOf2027(state.currentDay)}</span>
            </button>

            {dayMenuOpen && (
              <div className="surface-popover absolute right-0 top-full mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-lg p-3.5 space-y-3 z-50">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">Time Simulator</span>
                  <span className="font-mono-tech text-[var(--ink-muted)]">
                    Day {state.currentDay}/365
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  Step forward in time to observe orbital drift, shields, and rescue letters.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onAdvanceDays(1)}
                    className="btn-ghost py-1.5 rounded-md text-xs font-mono-tech inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <FastForward className="w-3 h-3 text-[var(--brass)]" /> +1 Day
                  </button>
                  <button
                    onClick={() => onAdvanceDays(4)}
                    className="btn-ghost py-1.5 rounded-md text-xs font-mono-tech cursor-pointer"
                  >
                    +4 Days
                  </button>
                </div>
                <div className="pt-2.5 border-t" style={{ borderColor: 'var(--border)' }}>
                  {state.isDemo ? (
                    <button
                      onClick={() => {
                        setDayMenuOpen(false);
                        onStartFresh();
                      }}
                      className="btn-ink w-full py-2 rounded-md text-xs font-medium cursor-pointer"
                    >
                      Start My Real 2027
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setDayMenuOpen(false);
                        onLoadDemo();
                      }}
                      className="btn-ghost w-full py-2 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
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

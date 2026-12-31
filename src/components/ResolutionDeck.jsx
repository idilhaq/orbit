import React, { useState, useEffect } from 'react';
import {
  Flame,
  Sparkles,
  Rocket,
  Shield,
  Compass,
  MailOpen,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Anchor,
  Plus,
  ChevronRight,
  MessageSquarePlus,
} from 'lucide-react';
import {
  CADENCE_CONFIG,
  TIER_CONFIG,
  getDaysSinceBurn,
  getOrbitZone,
  getResolutionStats,
  getTodayBurn,
  isShielded,
  formatDayOf2027,
} from '../engine/orbitEngine';

const ENERGY_TO_TIER = {
  low: 'spark',
  steady: 'cruise',
  high: 'full',
};

export default function ResolutionDeck({
  resolutions,
  selectedId,
  onSelect,
  currentDay,
  energyLevel,
  logs,
  onBurn,
  onOpenRescue,
  onRemoveShield,
  onCreateNew,
}) {
  const selected = resolutions.find((r) => r.id === selectedId) || resolutions[0] || null;
  const recommendedTier = ENERGY_TO_TIER[energyLevel] || 'cruise';

  const [chosenTier, setChosenTier] = useState(recommendedTier);
  const [note, setNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [justBurned, setJustBurned] = useState(null);

  useEffect(() => {
    setChosenTier(recommendedTier);
  }, [recommendedTier, selectedId]);

  if (!selected) {
    return (
      <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center text-center min-h-[380px] gap-4">
        <div className="h-12 w-12 rounded-2xl bg-amber-500/12 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
          <Compass className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
            Mission Control Ready
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
            Create your first resolution to unlock adaptive 3-gear burns and Time Capsule rescue letters.
          </p>
        </div>
        <button
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300 text-slate-950 font-semibold text-sm transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Forge Resolution
        </button>
      </div>
    );
  }

  const shielded = isShielded(selected, currentDay);
  const zone = getOrbitZone(selected.altitude, shielded);
  const daysQuiet = getDaysSinceBurn(selected, currentDay);
  const stats = getResolutionStats(selected.id, logs);
  const todayBurn = getTodayBurn(selected.id, currentDay, logs);
  const cadence = CADENCE_CONFIG[selected.cadence] || CADENCE_CONFIG['3x_week'];

  const tierRank = { spark: 1, cruise: 2, full: 3 };
  const alreadyAtOrAbove =
    todayBurn && tierRank[chosenTier] <= tierRank[todayBurn.type];

  const handleFireBurn = () => {
    onBurn(selected.id, chosenTier, note);
    setJustBurned({ tier: chosenTier, id: Date.now() });
    setNote('');
    setShowNoteInput(false);
    setTimeout(() => setJustBurned(null), 1800);
  };

  const tiers = [
    {
      key: 'spark',
      icon: Sparkles,
      title: 'Spark',
      desc: selected.tiers.spark,
      boost: TIER_CONFIG.spark.boost,
    },
    {
      key: 'cruise',
      icon: Flame,
      title: 'Cruise',
      desc: selected.tiers.cruise,
      boost: TIER_CONFIG.cruise.boost,
    },
    {
      key: 'full',
      icon: Rocket,
      title: 'Full Burn',
      desc: selected.tiers.full,
      boost: TIER_CONFIG.full.boost,
    },
  ];

  const isDrifting = !shielded && selected.altitude < 50;

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col gap-4 lg:h-[620px] lg:overflow-y-auto shadow-lg shadow-slate-900/5 dark:shadow-none">
      {/* Clean 2-Column Stacked Orbit Switcher (no cramped mid-word truncation) */}
      <div className="grid grid-cols-2 gap-2">
        {resolutions.map((res) => {
          const active = res.id === selected.id;
          const resShielded = isShielded(res, currentDay);
          const resDrifting = !resShielded && res.altitude < 50;
          return (
            <button
              key={res.id}
              onClick={() => onSelect(res.id)}
              className={`flex flex-col gap-1 px-3 py-2.5 rounded-xl text-left border transition cursor-pointer ${
                active
                  ? 'bg-slate-900/6 border-slate-900/25 text-slate-950 dark:bg-slate-800/95 dark:border-slate-500/80 dark:text-white shadow-sm'
                  : resDrifting
                    ? 'bg-rose-500/6 border-rose-500/25 text-slate-700 hover:border-rose-500/50 dark:text-slate-300'
                    : 'bg-white/60 border-slate-900/10 text-slate-600 hover:border-slate-900/20 dark:bg-slate-900/55 dark:border-slate-800/90 dark:text-slate-400 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: res.color,
                    boxShadow: active ? `0 0 8px ${res.color}` : 'none',
                  }}
                />
                {resShielded ? (
                  <Shield className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                ) : (
                  <span
                    className={`text-xs font-mono-tech font-semibold ${
                      resDrifting
                        ? 'text-rose-600 dark:text-rose-400'
                        : active
                          ? 'text-slate-900 dark:text-slate-200'
                          : 'text-slate-500'
                    }`}
                  >
                    {Math.round(res.altitude)}%
                  </span>
                )}
              </div>
              <span className="text-xs font-medium leading-snug line-clamp-1">
                {res.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Resolution Header */}
      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white truncate">
            {selected.title}
          </h2>
          <div className="flex items-center gap-2 mt-1 flex-wrap text-xs text-slate-500 dark:text-slate-400">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${zone.badge}`}
            >
              {zone.label}
            </span>
            <span>{cadence.short}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {daysQuiet === 0
                ? 'Today'
                : daysQuiet === 1
                  ? '1d quiet'
                  : `${daysQuiet}d quiet`}
            </span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-xl font-bold font-mono-tech text-slate-900 dark:text-white leading-tight">
            {Math.round(selected.altitude)}%
          </div>
          <div className="text-xs text-slate-500">Orbit Lock</div>
        </div>
      </div>

      {/* Orbit Lock Progress Bar + Anchor Cue */}
      <div className="space-y-1.5">
        <div className="h-1.5 w-full rounded-full bg-slate-900/8 dark:bg-slate-900 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.round(selected.altitude)}%`,
              background: isDrifting
                ? 'linear-gradient(90deg, #E11D48, #F59E0B)'
                : shielded
                  ? 'linear-gradient(90deg, #0284C7, #38BDF8)'
                  : selected.color,
            }}
          />
        </div>
        {selected.anchorCue && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Anchor className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{selected.anchorCue}</span>
          </div>
        )}
      </div>

      {/* Active Shield Notice (compact 1-row) */}
      {shielded && (
        <div className="rounded-xl bg-sky-500/10 border border-sky-500/25 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span className="text-sky-900 dark:text-sky-200 truncate">
              Shielded until {formatDayOf2027(selected.shieldUntilDay)}
            </span>
          </div>
          <button
            onClick={() => onRemoveShield(selected.id)}
            className="font-medium text-sky-700 dark:text-sky-300 hover:underline shrink-0 cursor-pointer"
          >
            End
          </button>
        </div>
      )}

      {/* Compact Single-Line Drifting Rescue Strip (replaces bulky box + duplicate button) */}
      {isDrifting && (
        <button
          onClick={() => onOpenRescue(selected.id)}
          className="w-full rounded-xl bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/30 px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span className="text-xs font-medium text-rose-900 dark:text-rose-200 truncate">
              Drifting — open Dec 31 Rescue Letter
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-rose-600 dark:text-rose-300 shrink-0" />
        </button>
      )}

      {/* Clean 3-Gear Thrust Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">Today’s Gear</span>
          <span className="capitalize">{energyLevel} energy</span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {tiers.map((t) => {
            const Icon = t.icon;
            const isPicked = chosenTier === t.key;
            const isRecommended = recommendedTier === t.key;
            const isBurnedToday = todayBurn?.type === t.key;

            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setChosenTier(t.key)}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  isPicked
                    ? 'bg-amber-500/8 border-amber-500/60 dark:bg-slate-800/90 dark:border-amber-400/60'
                    : 'bg-white/60 border-slate-900/10 hover:border-slate-900/20 dark:bg-slate-900/55 dark:border-slate-800/90 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        t.key === 'spark'
                          ? 'text-amber-600 dark:text-amber-300'
                          : t.key === 'cruise'
                            ? 'text-teal-600 dark:text-teal-300'
                            : 'text-violet-600 dark:text-violet-300'
                      }`}
                    />
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {t.title}
                    </span>
                    {isRecommended && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300 text-xs font-medium">
                        Suggested
                      </span>
                    )}
                    {isBurnedToday && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-300">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Done
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-mono-tech text-slate-500 dark:text-slate-400">
                    +{t.boost}%
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed pl-6">
                  {t.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Note Input (proportional text-sm, hidden until clicked to remove clutter) */}
      {showNoteInput && (
        <input
          autoFocus
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleFireBurn();
          }}
          placeholder="Add a quick reflection for your log..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-900/15 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400/50"
        />
      )}

      {/* Single Primary Action + Quiet Utility Row */}
      <div className="space-y-2.5 pt-0.5">
        <button
          onClick={handleFireBurn}
          disabled={alreadyAtOrAbove && !note.trim()}
          className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
            justBurned
              ? 'bg-teal-500 dark:bg-teal-400 text-white dark:text-slate-950'
              : alreadyAtOrAbove && !note.trim()
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300 text-slate-950 shadow-md shadow-amber-500/20'
          }`}
        >
          {justBurned ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Thrust Confirmed
            </>
          ) : todayBurn && tierRank[chosenTier] > tierRank[todayBurn.type] ? (
            <>
              <Rocket className="w-4 h-4" /> Upgrade to {TIER_CONFIG[chosenTier].label}
            </>
          ) : alreadyAtOrAbove ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Logged {TIER_CONFIG[todayBurn.type].label} Today
            </>
          ) : (
            <>
              <Flame className="w-4 h-4" /> Fire {TIER_CONFIG[chosenTier].label} Thrust
            </>
          )}
        </button>

        <div className="flex items-center justify-between text-xs pt-0.5">
          <button
            type="button"
            onClick={() => setShowNoteInput((v) => !v)}
            className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition cursor-pointer"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>{showNoteInput ? 'Hide note' : 'Add log note'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenRescue(selected.id)}
            className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 transition cursor-pointer"
          >
            <MailOpen className="w-3.5 h-3.5" />
            <span>Capsule & Triage</span>
          </button>
        </div>
      </div>

      {/* Clean Text-Only Stats Footer (no mismatched emojis) */}
      <div className="mt-auto pt-3 border-t border-slate-900/10 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        <span>
          <strong className="text-slate-800 dark:text-slate-200">{stats.totalBurns}</strong> total burns
        </span>
        <span>
          {stats.sparks} Spark · {stats.cruises} Cruise · {stats.fulls} Full
        </span>
      </div>
    </div>
  );
}

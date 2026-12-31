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
  Share2,
  Pencil,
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

const ZONE_COLOR_VAR = {
  shielded: 'var(--cobalt)',
  locked: 'var(--sage)',
  cruising: 'var(--brass)',
  drifting: 'var(--alert)',
  escape: 'var(--alert)',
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
  onOpenEdit,
  onOpenShare,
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
      <div className="surface-panel rounded-lg p-6 flex flex-col items-center justify-center text-center min-h-[380px] gap-4">
        <div
          className="h-11 w-11 rounded-md border flex items-center justify-center text-[var(--ink-secondary)]"
          style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-subtle)' }}
        >
          <Compass className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-editorial text-[var(--ink)]">
            Observatory Deck Ready
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-1 max-w-xs leading-relaxed">
            Add your first resolution to define 3 effort gears and seal a letter for future-you.
          </p>
        </div>
        <button
          onClick={onCreateNew}
          className="btn-ink inline-flex items-center gap-1.5 px-4 py-2 rounded-md font-medium text-xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Resolution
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
  const zoneColor = ZONE_COLOR_VAR[zone.key] || 'var(--ink-secondary)';

  return (
    <div className="surface-panel rounded-lg p-4 sm:p-5 flex flex-col gap-4 lg:h-[620px] lg:overflow-y-auto">
      {/* Compact 2-Column Orbit Switcher */}
      <div className="grid grid-cols-2 gap-1.5">
        {resolutions.map((res) => {
          const active = res.id === selected.id;
          const resShielded = isShielded(res, currentDay);
          const resDrifting = !resShielded && res.altitude < 50;
          return (
            <button
              key={res.id}
              onClick={() => onSelect(res.id)}
              className="flex flex-col gap-1 px-3 py-2 rounded-md text-left border transition cursor-pointer"
              style={
                active
                  ? {
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--ink)',
                      color: 'var(--ink)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      borderColor: resDrifting ? 'var(--alert-border)' : 'var(--border)',
                      color: 'var(--ink-secondary)',
                    }
              }
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: res.color }}
                />
                {resShielded ? (
                  <Shield className="w-3 h-3" style={{ color: 'var(--cobalt)' }} />
                ) : (
                  <span
                    className="text-[11px] font-mono-tech font-medium"
                    style={{
                      color: resDrifting
                        ? 'var(--alert)'
                        : active
                          ? 'var(--ink)'
                          : 'var(--ink-muted)',
                    }}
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
      <div
        className="flex items-start justify-between gap-3 pt-3 border-t"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <h2 className="text-xl font-editorial leading-snug text-[var(--ink)] truncate">
              {selected.title}
            </h2>
            {onOpenEdit && (
              <button
                type="button"
                onClick={() => onOpenEdit(selected.id)}
                title="Edit or delete this orbit"
                aria-label={`Edit ${selected.title}`}
                className="p-1 rounded text-[var(--ink-muted)] hover:text-[var(--ink)] transition shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap text-xs text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: zoneColor }}>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: zoneColor }}
              />
              {zone.label}
            </span>
            <span>·</span>
            <span>{cadence.short}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {daysQuiet === 0
                ? 'Today'
                : daysQuiet === 1
                  ? '1d quiet'
                  : `${daysQuiet}d quiet`}
            </span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-xl font-medium font-mono-tech text-[var(--ink)] leading-tight">
            {Math.round(selected.altitude)}%
          </div>
          <div className="text-[11px] text-[var(--ink-muted)]">Altitude</div>
        </div>
      </div>

      {/* Crisp Altitude Bar + Anchor Cue */}
      <div className="space-y-2">
        <div
          className="h-[3px] w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${Math.round(selected.altitude)}%`,
              backgroundColor: isDrifting
                ? 'var(--alert)'
                : shielded
                  ? 'var(--cobalt)'
                  : selected.color,
            }}
          />
        </div>
        {selected.anchorCue && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
            <Anchor className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
            <span className="truncate">{selected.anchorCue}</span>
          </div>
        )}
      </div>

      {/* Active Shield Notice */}
      {shielded && (
        <div
          className="rounded-md border px-3 py-2 flex items-center justify-between gap-3 text-xs"
          style={{
            backgroundColor: 'var(--cobalt-soft)',
            borderColor: 'var(--cobalt-border)',
            color: 'var(--cobalt)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              Shielded until {formatDayOf2027(selected.shieldUntilDay)}
            </span>
          </div>
          <button
            onClick={() => onRemoveShield(selected.id)}
            className="font-medium underline underline-offset-2 shrink-0 cursor-pointer"
          >
            End
          </button>
        </div>
      )}

      {/* Drifting Notice */}
      {isDrifting && (
        <button
          onClick={() => onOpenRescue(selected.id)}
          className="w-full rounded-md border px-3 py-2 flex items-center justify-between gap-2 text-left transition cursor-pointer"
          style={{
            backgroundColor: 'var(--alert-soft)',
            borderColor: 'var(--alert-border)',
            color: 'var(--alert)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-medium truncate">
              Drifting — open Dec 31 rescue letter
            </span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      )}

      {/* 3-Gear Thrust Selector (Clean Unified Radio Stack) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--ink)]">Choose today’s gear</span>
          <span className="text-[var(--ink-muted)] capitalize">{energyLevel} energy</span>
        </div>

        <div
          className="rounded-md border divide-y divide-[var(--border-subtle)] overflow-hidden"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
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
                className="w-full text-left px-3 py-2.5 transition cursor-pointer"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: isPicked ? 'var(--bg-elevated)' : 'transparent',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {/* Crisp radio dot */}
                    <span
                      className="h-3.5 w-3.5 rounded-full border flex items-center justify-center shrink-0"
                      style={{
                        borderColor: isPicked ? 'var(--ink)' : 'var(--border-strong)',
                      }}
                    >
                      {isPicked && (
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: 'var(--ink)' }}
                        />
                      )}
                    </span>
                    <Icon className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                    <span className="text-[13px] font-medium text-[var(--ink)]">
                      {t.title}
                    </span>
                    {isRecommended && (
                      <span
                        className="text-[11px] font-medium px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: 'var(--brass-soft)',
                          color: 'var(--brass)',
                        }}
                      >
                        Suggested
                      </span>
                    )}
                    {isBurnedToday && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-medium"
                        style={{ color: 'var(--sage)' }}
                      >
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-mono-tech text-[var(--ink-muted)] shrink-0">
                    +{t.boost}%
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed pl-[22px]">
                  {t.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Note Input */}
      {showNoteInput && (
        <input
          autoFocus
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleFireBurn();
          }}
          placeholder="Add a brief note for your flight log..."
          className="field-input w-full px-3 py-2 rounded-md text-sm"
        />
      )}

      {/* Primary Action + Quiet Utilities */}
      <div className="space-y-2.5">
        <button
          onClick={handleFireBurn}
          disabled={alreadyAtOrAbove && !note.trim()}
          className="btn-ink w-full min-h-[42px] py-2 px-4 rounded-md font-medium text-[13px] flex items-center justify-center gap-2 cursor-pointer"
          style={
            justBurned
              ? {
                  backgroundColor: 'var(--sage)',
                  borderColor: 'var(--sage)',
                  color: '#FAF8F2',
                }
              : undefined
          }
        >
          {justBurned ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Thrust Logged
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
              <Flame className="w-4 h-4" /> Log {TIER_CONFIG[chosenTier].label}
            </>
          )}
        </button>

        <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
          <button
            type="button"
            onClick={() => setShowNoteInput((v) => !v)}
            className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] transition cursor-pointer"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>{showNoteInput ? 'Hide note' : 'Add note'}</span>
          </button>

          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => onOpenShare?.(selected.id)}
              className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--ink)] transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenRescue(selected.id)}
              className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] transition cursor-pointer"
            >
              <MailOpen className="w-3.5 h-3.5" />
              <span>Capsule &amp; Triage</span>
            </button>
          </div>
        </div>
      </div>

      {/* Clean Tabular Footer */}
      <div
        className="mt-auto pt-3 border-t flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <span>
          <strong className="font-medium text-[var(--ink)]">{stats.totalBurns}</strong> burns
        </span>
        <span>
          {stats.sparks} Spark · {stats.cruises} Cruise · {stats.fulls} Full
        </span>
      </div>
    </div>
  );
}

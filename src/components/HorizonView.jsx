import React, { useState } from 'react';
import {
  Sparkles,
  Flame,
  Rocket,
  Shield,
  Sliders,
  Share2,
  Flag,
  Trophy,
} from 'lucide-react';
import {
  computeTrajectory,
  formatDayOf2027,
  TIER_CONFIG,
} from '../engine/orbitEngine';

export default function HorizonView({ state, onOpenShare }) {
  const [extraSparks, setExtraSparks] = useState(2);
  const traj = computeTrajectory(state, extraSparks);

  const windowSize = 21;
  const startDay = Math.max(1, state.currentDay - windowSize + 1);
  const days = Array.from(
    { length: Math.min(windowSize, state.currentDay) },
    (_, i) => startDay + i
  );

  const logLookup = {};
  state.logs.forEach((l) => {
    const key = `${l.resolutionId}-${l.day}`;
    if (!logLookup[key] || l.type === 'full' || l.type === 'cruise') {
      logLookup[key] = l.type;
    }
  });

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 2027 Trajectory Projection Band */}
      <section className="surface-panel rounded-lg p-5 sm:p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <div className="text-xs font-mono-tech text-[var(--ink-muted)]">
              2027 Projection · {traj.remainingDays} days remaining
            </div>
            <h2 className="text-2xl sm:text-[28px] font-editorial leading-tight text-[var(--ink)] mt-1">
              Where your current rhythm lands on Dec 31
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] mt-1.5 max-w-xl">
              Small 2-minute Sparks compound across the year without requiring heroic days.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div
              className="flex items-center justify-around sm:justify-start gap-6 px-5 py-3.5 rounded-md border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <div>
                <div className="text-[11px] text-[var(--ink-muted)]">Projected burns</div>
                <div className="text-3xl font-medium font-mono-tech text-[var(--ink)] mt-0.5">
                  {traj.projectedTotal}
                </div>
              </div>
              <div className="h-10 w-px" style={{ backgroundColor: 'var(--border)' }} />
              <div>
                <div className="text-[11px] text-[var(--ink-muted)]">Avg altitude</div>
                <div
                  className="text-3xl font-medium font-mono-tech mt-0.5"
                  style={{ color: 'var(--sage)' }}
                >
                  {traj.avgOrbitLock}%
                </div>
              </div>
            </div>
            {onOpenShare && (
              <button
                type="button"
                onClick={onOpenShare}
                className="btn-ghost h-10 px-3.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Share Milestone
              </button>
            )}
          </div>
        </div>

        {/* Interactive What-If Slider */}
        <div className="surface-inset rounded-md p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="text-[var(--ink-secondary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--brass)] shrink-0" />
              <span>
                Add{' '}
                <strong className="font-mono-tech font-medium text-[var(--ink)]">
                  +{extraSparks} extra 2-min Spark{extraSparks === 1 ? '' : 's'}
                </strong>{' '}
                per tired week
              </span>
            </label>
            <span className="font-mono-tech font-medium" style={{ color: 'var(--sage)' }}>
              +{traj.extraFromSlider} extra wins by year-end
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={7}
            value={extraSparks}
            onChange={(e) => setExtraSparks(Number(e.target.value))}
            className="instrument-slider"
          />
          <div className="flex justify-between text-[11px] font-mono-tech text-[var(--ink-muted)]">
            <span>Current pace ({traj.baselineYearEnd} total)</span>
            <span>
              +7/wk ({traj.baselineYearEnd + Math.round((traj.remainingDays / 7) * 7)} total)
            </span>
          </div>
        </div>

        {/* Clean 4-Column Ledger Strip (no rainbow nested cards) */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 border-t pt-4 gap-y-4 sm:gap-y-0 sm:divide-x sm:divide-[var(--border)]"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="sm:pr-4">
            <div className="text-[11px] text-[var(--ink-muted)]">
              Logged so far (Day {state.currentDay})
            </div>
            <div className="text-2xl font-medium font-mono-tech text-[var(--ink)] mt-1">
              {traj.currentTotal}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
              {traj.dailyRate}/day average
            </div>
          </div>

          <div className="sm:px-4" style={{ borderColor: 'var(--border)' }}>
            <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--brass)' }} />
              Sparks
            </div>
            <div className="text-2xl font-medium font-mono-tech text-[var(--ink)] mt-1">
              {traj.sparksSoFar}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-0.5">Low-energy saves</div>
          </div>

          <div className="sm:px-4" style={{ borderColor: 'var(--border)' }}>
            <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--sage)' }} />
              Cruises
            </div>
            <div className="text-2xl font-medium font-mono-tech text-[var(--ink)] mt-1">
              {traj.cruisesSoFar}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-0.5">Steady sessions</div>
          </div>

          <div className="sm:pl-4" style={{ borderColor: 'var(--border)' }}>
            <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
              Full Burns
            </div>
            <div className="text-2xl font-medium font-mono-tech text-[var(--ink)] mt-1">
              {traj.fullsSoFar}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-0.5">Peak stretches</div>
          </div>
        </div>
      </section>

      {/* No-Guilt Constellation Strip */}
      <section className="surface-panel rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-editorial text-[var(--ink)]">
              Constellation Strip
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Quiet days remain open space — never red X’s. Every mark counts.
            </p>
          </div>
          <div className="flex items-center gap-3.5 text-xs text-[var(--ink-secondary)]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--brass)' }} />
              Spark
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--sage)' }} />
              Cruise
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 0 0 2px var(--bg-surface), 0 0 0 3px var(--accent-border)',
                }}
              />
              Full
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full border-2"
                style={{ borderColor: 'var(--cobalt)' }}
              />
              Shield
            </span>
          </div>
        </div>

        {state.resolutions.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)] py-4">No active orbits yet.</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {state.resolutions.map((res) => (
              <div
                key={res.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 py-3 first:pt-1 last:pb-0"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-2 sm:min-w-[200px]">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: res.color }}
                  />
                  <span className="text-xs font-medium text-[var(--ink)] truncate">
                    {res.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                  {days.map((d) => {
                    const type = logLookup[`${res.id}-${d}`];
                    let style = {
                      backgroundColor: 'transparent',
                      borderColor: 'var(--border-strong)',
                    };
                    let title = `${formatDayOf2027(d)}: Open space`;

                    if (type === 'spark') {
                      style = {
                        backgroundColor: 'var(--brass)',
                        borderColor: 'var(--brass)',
                      };
                      title = `${formatDayOf2027(d)}: Spark`;
                    } else if (type === 'cruise') {
                      style = {
                        backgroundColor: 'var(--sage)',
                        borderColor: 'var(--sage)',
                      };
                      title = `${formatDayOf2027(d)}: Cruise`;
                    } else if (type === 'full') {
                      style = {
                        backgroundColor: 'var(--accent)',
                        borderColor: 'var(--accent)',
                        boxShadow: '0 0 0 2px var(--bg-surface), 0 0 0 3px var(--accent-border)',
                      };
                      title = `${formatDayOf2027(d)}: Full Burn`;
                    } else if (type === 'shield') {
                      style = {
                        backgroundColor: 'var(--cobalt-soft)',
                        borderColor: 'var(--cobalt)',
                      };
                      title = `${formatDayOf2027(d)}: Shielded`;
                    }

                    return (
                      <div
                        key={d}
                        title={title}
                        className="h-3.5 w-3.5 rounded-full border shrink-0 transition"
                        style={style}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Captain's Flight Log (Tabular Editorial Ledger) */}
      <section className="surface-panel rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-lg font-editorial text-[var(--ink)]">Flight Log</h3>
          <span className="text-xs font-mono-tech text-[var(--ink-muted)]">
            {state.logs.length} entr{state.logs.length === 1 ? 'y' : 'ies'}
          </span>
        </div>

        {state.logs.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">
            Log your first burn in the Observatory to begin your 2027 record.
          </p>
        ) : (
          <div
            className="divide-y divide-[var(--border-subtle)] max-h-[380px] overflow-y-auto pr-1"
          >
            {state.logs.slice(0, 30).map((log) => {
              const isBurn = log.type === 'spark' || log.type === 'cruise' || log.type === 'full';
              const tierInfo = isBurn ? TIER_CONFIG[log.type] : null;
              return (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-0"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 text-[var(--ink-muted)] shrink-0">
                      {log.type === 'complete' ? (
                        <Trophy className="w-3.5 h-3.5" style={{ color: 'var(--sage)' }} />
                      ) : log.type === 'milestone' ? (
                        <Flag className="w-3.5 h-3.5" style={{ color: 'var(--brass)' }} />
                      ) : log.type === 'shield' ? (
                        <Shield className="w-3.5 h-3.5" style={{ color: 'var(--cobalt)' }} />
                      ) : log.type === 'recalibrate' ? (
                        <Sliders className="w-3.5 h-3.5" />
                      ) : log.type === 'spark' ? (
                        <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--brass)' }} />
                      ) : log.type === 'cruise' ? (
                        <Flame className="w-3.5 h-3.5" style={{ color: 'var(--sage)' }} />
                      ) : (
                        <Rocket className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-[var(--ink)]">
                          {log.resolutionTitle}
                        </span>
                        <span
                          className="px-1.5 py-0.5 rounded text-[11px] font-medium border capitalize"
                          style={{
                            borderColor: 'var(--border)',
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {tierInfo ? tierInfo.label : log.type}
                        </span>
                      </div>
                      {log.note && (
                        <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                          {log.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono-tech text-[var(--ink-secondary)]">
                      {formatDayOf2027(log.day)}
                    </div>
                    {typeof log.altitudeAfter === 'number' && (
                      <div className="text-[11px] font-mono-tech text-[var(--ink-muted)] mt-0.5">
                        {Math.round(log.altitudeAfter)}%
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

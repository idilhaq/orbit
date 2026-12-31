import React, { useState } from 'react';
import {
  TrendingUp,
  Sparkles,
  Flame,
  Rocket,
  Shield,
  Sliders,
  Calendar,
} from 'lucide-react';
import {
  computeTrajectory,
  formatDayOf2027,
  TIER_CONFIG,
} from '../engine/orbitEngine';

export default function HorizonView({ state }) {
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
      {/* Top Hero: Ghost of Future-You Trajectory Simulator */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 space-y-5 sm:space-y-6 shadow-lg shadow-slate-900/5 dark:shadow-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-widest text-amber-700 dark:text-amber-300">
              <TrendingUp className="w-3.5 h-3.5" />
              2027 Trajectory Simulator
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white mt-1">
              Where your current rhythm lands on Dec 31, 2027
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Tiny 2-minute Sparks compound dramatically across {traj.remainingDays} remaining days.
            </p>
          </div>

          <div className="flex items-center justify-around sm:justify-start gap-5 px-5 py-3.5 rounded-2xl bg-white/80 dark:bg-slate-950/80 border border-amber-500/30 dark:border-amber-400/25">
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Projected Burns
              </div>
              <div className="text-3xl font-bold font-mono-tech text-amber-600 dark:text-amber-300 mt-0.5">
                {traj.projectedTotal}
              </div>
            </div>
            <div className="h-10 w-px bg-slate-900/10 dark:bg-slate-800" />
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Avg Orbit Lock
              </div>
              <div className="text-3xl font-bold font-mono-tech text-teal-600 dark:text-teal-300 mt-0.5">
                {traj.avgOrbitLock}%
              </div>
            </div>
          </div>
        </div>

        {/* Interactive "What If" Spark Slider */}
        <div className="rounded-xl bg-white/75 dark:bg-slate-950/70 border border-slate-900/10 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
              <span>
                What if you fire{' '}
                <span className="text-amber-700 dark:text-amber-300 font-mono-tech font-bold">
                  +{extraSparks} extra 2-min Spark{extraSparks === 1 ? '' : 's'}
                </span>{' '}
                on tired weeks?
              </span>
            </label>
            <span className="text-xs font-mono-tech font-semibold text-teal-700 dark:text-teal-300">
              +{traj.extraFromSlider} extra wins by Dec 31
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={7}
            value={extraSparks}
            onChange={(e) => setExtraSparks(Number(e.target.value))}
            className="w-full accent-amber-500 dark:accent-amber-400 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono-tech text-slate-500">
            <span>Current pace ({traj.baselineYearEnd} total)</span>
            <span>
              +7 Sparks/wk ({traj.baselineYearEnd + Math.round((traj.remainingDays / 7) * 7)} total)
            </span>
          </div>
        </div>

        {/* Tier Breakdown Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="glass-card rounded-xl p-3.5">
            <div className="text-[11px] font-mono-tech text-slate-500 dark:text-slate-400">
              SO FAR (DAY {state.currentDay})
            </div>
            <div className="text-2xl font-bold font-mono-tech text-slate-900 dark:text-white mt-1">
              {traj.currentTotal}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {traj.dailyRate}/day avg
            </div>
          </div>
          <div className="glass-card rounded-xl p-3.5">
            <div className="text-[11px] font-mono-tech text-amber-700 dark:text-amber-300/90 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> SPARKS
            </div>
            <div className="text-2xl font-bold font-mono-tech text-amber-700 dark:text-amber-200 mt-1">
              {traj.sparksSoFar}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Low-energy saves</div>
          </div>
          <div className="glass-card rounded-xl p-3.5">
            <div className="text-[11px] font-mono-tech text-teal-700 dark:text-teal-300/90 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> CRUISES
            </div>
            <div className="text-2xl font-bold font-mono-tech text-teal-700 dark:text-teal-200 mt-1">
              {traj.cruisesSoFar}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Steady sessions</div>
          </div>
          <div className="glass-card rounded-xl p-3.5">
            <div className="text-[11px] font-mono-tech text-violet-700 dark:text-violet-300/90 flex items-center gap-1">
              <Rocket className="w-3.5 h-3.5" /> FULL BURNS
            </div>
            <div className="text-2xl font-bold font-mono-tech text-violet-700 dark:text-violet-200 mt-1">
              {traj.fullsSoFar}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Peak stretches</div>
          </div>
        </div>
      </div>

      {/* No-Guilt Constellation Strip */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 space-y-4 shadow-lg shadow-slate-900/5 dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600 dark:text-teal-300" />
              No-Guilt Constellation Strip
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Quiet days are simply open space — never angry red X’s. Every glowing star counts.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500 dark:bg-amber-400" /> Spark
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-500 dark:bg-teal-400" /> Cruise
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500 dark:bg-violet-400" /> Full
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500 dark:bg-sky-400/80" /> Shield
            </span>
          </div>
        </div>

        {state.resolutions.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No active orbits yet.</p>
        ) : (
          <div className="space-y-2">
            {state.resolutions.map((res) => (
              <div
                key={res.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 py-2.5 border-b border-slate-900/8 dark:border-slate-800/60 last:border-0"
              >
                <div className="flex items-center gap-2 sm:min-w-[180px]">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: res.color }}
                  />
                  <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                    {res.title}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {days.map((d) => {
                    const type = logLookup[`${res.id}-${d}`];
                    let dotClass =
                      'bg-slate-900/8 border-slate-900/12 dark:bg-slate-800/80 dark:border-slate-700/60';
                    let title = `${formatDayOf2027(d)}: Quiet space`;

                    if (type === 'spark') {
                      dotClass =
                        'bg-amber-500 dark:bg-amber-400 border-amber-400 dark:border-amber-300 shadow-[0_0_8px_rgba(245,185,66,0.55)]';
                      title = `${formatDayOf2027(d)}: Spark burn`;
                    } else if (type === 'cruise') {
                      dotClass =
                        'bg-teal-500 dark:bg-teal-400 border-teal-400 dark:border-teal-300 shadow-[0_0_8px_rgba(45,212,191,0.55)]';
                      title = `${formatDayOf2027(d)}: Cruise burn`;
                    } else if (type === 'full') {
                      dotClass =
                        'bg-violet-500 dark:bg-violet-400 border-violet-400 dark:border-violet-300 shadow-[0_0_10px_rgba(167,139,250,0.65)]';
                      title = `${formatDayOf2027(d)}: Full Burn`;
                    } else if (type === 'shield') {
                      dotClass =
                        'bg-sky-500/80 dark:bg-sky-400/70 border-sky-400 dark:border-sky-300';
                      title = `${formatDayOf2027(d)}: Orbit Shield engaged`;
                    }

                    return (
                      <div
                        key={d}
                        title={title}
                        className={`h-4 w-4 rounded-full border shrink-0 transition ${dotClass}`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Captain's Flight Log */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 space-y-4 shadow-lg shadow-slate-900/5 dark:shadow-none">
        <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
          Captain’s Flight Log
        </h3>
        {state.logs.length === 0 ? (
          <p className="text-sm text-slate-500">
            Fire your first thrust burn in the Observatory to begin your 2027 flight log.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {state.logs.slice(0, 30).map((log) => {
              const isBurn = log.type === 'spark' || log.type === 'cruise' || log.type === 'full';
              const tierInfo = isBurn ? TIER_CONFIG[log.type] : null;
              return (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/8 dark:border-slate-800/80"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 shrink-0">
                      {log.type === 'shield' ? (
                        <Shield className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      ) : log.type === 'recalibrate' ? (
                        <Sliders className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      ) : log.type === 'spark' ? (
                        <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-300" />
                      ) : log.type === 'cruise' ? (
                        <Flame className="w-4 h-4 text-teal-600 dark:text-teal-300" />
                      ) : (
                        <Rocket className="w-4 h-4 text-violet-600 dark:text-violet-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {log.resolutionTitle}
                        </span>
                        {tierInfo ? (
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-medium border ${tierInfo.badgeClass}`}
                          >
                            {tierInfo.label}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-sky-500/12 text-sky-800 border border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30 capitalize">
                            {log.type}
                          </span>
                        )}
                      </div>
                      {log.note && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          {log.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono-tech text-slate-600 dark:text-slate-400">
                      {formatDayOf2027(log.day)}
                    </div>
                    {typeof log.altitudeAfter === 'number' && (
                      <div className="text-[11px] font-mono-tech text-slate-500 mt-0.5">
                        {Math.round(log.altitudeAfter)}% lock
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Pencil,
  Trophy,
  Share2,
} from 'lucide-react';
import { formatDayOf2027 } from '../engine/orbitEngine';

export default function VaultView({
  state,
  onRestoreRetired,
  onReopenMission,
  onShareAchievement,
  onEditActive,
  onDeleteResolution,
  onImportState,
}) {
  const fileInputRef = useRef(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orbit-backup-day-${state.currentDay}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed && Array.isArray(parsed.resolutions)) {
          onImportState(parsed);
        }
      } catch {
        // Ignore malformed files
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const completedMissions = state.completed || [];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Hall of Achievements (Completed Finite Missions) */}
      <section className="surface-panel rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-mono-tech text-[var(--sage)] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              Hall of Achievements
            </div>
            <h2 className="text-2xl font-editorial text-[var(--ink)] mt-0.5">
              Completed 2027 Missions
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              Finite goals you landed early — permanently preserved without decay.
            </p>
          </div>
          {completedMissions.length > 0 && onShareAchievement && (
            <button
              type="button"
              onClick={onShareAchievement}
              className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" /> Share Achievement
            </button>
          )}
        </div>

        {completedMissions.length === 0 ? (
          <div className="surface-inset rounded-md p-4 text-xs text-[var(--ink-secondary)] leading-relaxed">
            No completed missions yet. Create a{' '}
            <strong className="font-medium text-[var(--ink)]">Mission (Goal)</strong> with
            checkpoints and click{' '}
            <strong className="font-medium text-[var(--ink)]">Complete Mission</strong> whenever
            you cross the finish line — even months before Dec 31.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {completedMissions.map((item) => (
              <article
                key={item.id}
                className="rounded-md border p-4 space-y-3 flex flex-col justify-between"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--sage-border)',
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0"
                        style={{
                          backgroundColor: item.color,
                          borderRadius: '2px',
                          transform: 'rotate(45deg)',
                        }}
                      />
                      <span className="text-sm font-medium text-[var(--ink)] truncate">
                        {item.title}
                      </span>
                    </div>
                    <span
                      className="text-[11px] font-mono-tech shrink-0"
                      style={{ color: 'var(--sage)' }}
                    >
                      Landed {formatDayOf2027(item.completedDay)}
                    </span>
                  </div>
                  {item.victoryNote && (
                    <p className="text-sm font-editorial italic text-[var(--ink-secondary)] leading-relaxed">
                      “{item.victoryNote}”
                    </p>
                  )}
                </div>

                <div
                  className="pt-2.5 border-t flex items-center justify-between gap-2"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span className="text-xs font-mono-tech text-[var(--ink-muted)]">
                    {(item.milestones || []).length > 0
                      ? `${(item.milestones || []).filter((m) => m.done).length}/${(item.milestones || []).length} checkpoints`
                      : `${item.totalBurns || 0} sessions`}
                  </span>
                  <div className="flex items-center gap-3">
                    {onDeleteResolution &&
                      (confirmDeleteId === item.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteResolution(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-xs font-medium underline underline-offset-2 cursor-pointer"
                            style={{ color: 'var(--alert)' }}
                          >
                            Confirm delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs text-[var(--ink-muted)] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--alert)] transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      ))}
                    {onReopenMission && (
                      <button
                        type="button"
                        onClick={() => onReopenMission(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] hover:underline underline-offset-2 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reopen
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Sealed Time Capsules */}
      <section className="surface-panel rounded-lg p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-mono-tech text-[var(--ink-muted)]">
              Time Capsule Archive
            </div>
            <h2 className="text-2xl font-editorial text-[var(--ink)] mt-0.5">
              Letters from Dec 31 You
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              Each active orbit carries your original reason and a compassionate note for hard days.
            </p>
          </div>

          {/* Export / Import */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>

        {state.resolutions.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)] py-4">
            No sealed time capsules yet. Add a resolution to seal your first letter.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.resolutions.map((res) => (
              <article key={res.id} className="capsule-letter rounded-md p-5 space-y-3.5">
                <div
                  className="flex items-center justify-between gap-2 pb-2.5 border-b"
                  style={{ borderColor: 'var(--letter-rule)' }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: res.color }}
                    />
                    <h3 className="text-sm font-medium text-[var(--ink)] truncate">
                      {res.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono-tech text-[var(--ink-muted)]">
                      {res.timeCapsule?.sealedDate || 'Dec 31, 2026'}
                    </span>
                    {onEditActive && (
                      <button
                        type="button"
                        onClick={() => onEditActive(res.id)}
                        title="Edit orbit & capsule"
                        aria-label={`Edit ${res.title}`}
                        className="p-1 rounded text-[var(--ink-muted)] hover:text-[var(--ink)] transition cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-[17px] font-editorial italic text-[var(--ink)] leading-relaxed">
                  “{res.timeCapsule?.why}”
                </p>

                <div
                  className="pt-3 border-t"
                  style={{ borderColor: 'var(--letter-rule)' }}
                >
                  <div className="text-[11px] font-mono-tech text-[var(--brass)] mb-1">
                    Rescue Note
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    {res.timeCapsule?.rescueNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Hall of Honorable Retirements */}
      <section className="surface-panel rounded-lg p-5 sm:p-6 space-y-4">
        <div>
          <div className="text-xs font-mono-tech text-[var(--ink-muted)]">
            Honorable Retirements
          </div>
          <h3 className="text-xl font-editorial text-[var(--ink)] mt-0.5">
            Consciously Released Orbits
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            Letting go of an outdated resolution on purpose is clarity, not quitting.
          </p>
        </div>

        {state.retired.length === 0 ? (
          <div className="surface-inset rounded-md p-4 text-xs text-[var(--ink-secondary)] leading-relaxed">
            No retired resolutions yet. If a goal stops fitting your season, open its{' '}
            <strong className="font-medium text-[var(--ink)]">
              Capsule &amp; Triage
            </strong>{' '}
            panel to retire it with honor and preserve what you learned here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.retired.map((item) => (
              <div
                key={item.id}
                className="rounded-md border p-4 space-y-3 flex flex-col justify-between"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full opacity-75"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm font-medium text-[var(--ink)]">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono-tech text-[var(--ink-muted)]">
                      Retired {formatDayOf2027(item.retiredDay)}
                    </span>
                  </div>
                  <p className="text-sm font-editorial italic text-[var(--ink-secondary)] leading-relaxed">
                    “{item.lessonLearned}”
                  </p>
                </div>

                <div
                  className="pt-2.5 border-t flex items-center justify-between"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span className="text-xs font-mono-tech text-[var(--ink-muted)]">
                    {item.totalBurns || 0} burns logged
                  </span>
                  <div className="flex items-center gap-3">
                    {onDeleteResolution &&
                      (confirmDeleteId === item.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteResolution(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-xs font-medium underline underline-offset-2 cursor-pointer"
                            style={{ color: 'var(--alert)' }}
                          >
                            Confirm delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs text-[var(--ink-muted)] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--alert)] transition cursor-pointer"
                          title="Delete permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      ))}
                    <button
                      onClick={() => onRestoreRetired(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] hover:underline underline-offset-2 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Re-launch Orbit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

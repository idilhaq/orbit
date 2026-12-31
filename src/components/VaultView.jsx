import React, { useRef } from 'react';
import {
  Mail,
  Award,
  Download,
  Upload,
  RotateCcw,
} from 'lucide-react';
import { formatDayOf2027 } from '../engine/orbitEngine';

export default function VaultView({
  state,
  onRestoreRetired,
  onImportState,
}) {
  const fileInputRef = useRef(null);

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

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Sealed Time Capsules */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 space-y-5 shadow-lg shadow-slate-900/5 dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono-tech uppercase tracking-widest text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> Time Capsule Archive
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white mt-1">
              Letters from Dec 31 You
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Every active orbit carries your original “Why” and compassionate rescue note.
            </p>
          </div>

          {/* Export / Import */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-900/12 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-900/12 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 transition cursor-pointer"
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
          <p className="text-sm text-slate-500 py-4">
            No sealed time capsules yet. Forge a new orbit to seal your first letter.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.resolutions.map((res) => (
              <div key={res.id} className="capsule-letter rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: res.color }}
                    />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {res.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono-tech text-amber-800/80 dark:text-amber-300/75 shrink-0">
                    {res.timeCapsule?.sealedDate || 'Dec 31, 2026'}
                  </span>
                </div>

                <p className="text-base font-editorial italic text-slate-800 dark:text-amber-50/90 leading-relaxed">
                  “{res.timeCapsule?.why}”
                </p>

                <div className="pt-2.5 border-t border-amber-700/15 dark:border-amber-400/15">
                  <div className="text-[11px] font-mono-tech uppercase tracking-wider text-amber-800 dark:text-amber-300/80 mb-1">
                    Rescue Note
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {res.timeCapsule?.rescueNote}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hall of Honorable Retirements */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 space-y-4 shadow-lg shadow-slate-900/5 dark:shadow-none">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" /> Hall of Honorable Retirements
          </div>
          <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white mt-1">
            Consciously Released Orbits
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Letting go of an outdated resolution on purpose is wisdom, not quitting.
          </p>
        </div>

        {state.retired.length === 0 ? (
          <div className="rounded-xl bg-white/60 dark:bg-slate-900/50 border border-slate-900/10 dark:border-slate-800/80 p-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            No retired resolutions yet. If a goal ever stops fitting your season of life, open its{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              Rescue → Friction Triage
            </span>{' '}
            panel to retire it with honor and keep the lesson here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.retired.map((item) => (
              <div
                key={item.id}
                className="glass-card rounded-xl p-4 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full opacity-75"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono-tech text-slate-500">
                      Retired {formatDayOf2027(item.retiredDay)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
                    “{item.lessonLearned}”
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-900/10 dark:border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs font-mono-tech text-slate-500">
                    {item.totalBurns || 0} total burns logged
                  </span>
                  <button
                    onClick={() => onRestoreRetired(item.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-300 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Re-launch Orbit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

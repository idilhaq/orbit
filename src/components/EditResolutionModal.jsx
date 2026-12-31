import React, { useState, useEffect } from 'react';
import { X, Check, Trash2, Sliders, Mail, Sparkles } from 'lucide-react';
import { CADENCE_CONFIG, PLANET_PALETTE } from '../engine/orbitEngine';

export default function EditResolutionModal({
  resolution,
  onClose,
  onSave,
  onDelete,
  onOpenTriage,
}) {
  const [tab, setTab] = useState('basics'); // 'basics' | 'gears' | 'capsule'
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [title, setTitle] = useState('');
  const [color, setColor] = useState(PLANET_PALETTE[0].hex);
  const [cadence, setCadence] = useState('daily');
  const [anchorCue, setAnchorCue] = useState('');
  const [spark, setSpark] = useState('');
  const [cruise, setCruise] = useState('');
  const [full, setFull] = useState('');
  const [why, setWhy] = useState('');
  const [rescueNote, setRescueNote] = useState('');

  useEffect(() => {
    if (!resolution) return;
    setTitle(resolution.title || '');
    setColor(resolution.color || PLANET_PALETTE[0].hex);
    setCadence(resolution.cadence || 'daily');
    setAnchorCue(resolution.anchorCue || '');
    setSpark(resolution.tiers?.spark || '');
    setCruise(resolution.tiers?.cruise || '');
    setFull(resolution.tiers?.full || '');
    setWhy(resolution.timeCapsule?.why || '');
    setRescueNote(resolution.timeCapsule?.rescueNote || '');
    setConfirmDelete(false);
  }, [resolution]);

  if (!resolution) return null;

  const canSave =
    title.trim().length >= 2 &&
    spark.trim().length >= 2 &&
    cruise.trim().length >= 2;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSave) return;
    onSave(resolution.id, {
      title: title.trim(),
      color,
      cadence,
      anchorCue: anchorCue.trim(),
      tiers: {
        spark: spark.trim(),
        cruise: cruise.trim(),
        full: full.trim() || `${cruise.trim()} (extra stretch)`,
      },
      timeCapsule: {
        ...resolution.timeCapsule,
        why: why.trim(),
        rescueNote: rescueNote.trim(),
      },
    });
    onClose();
  };

  const tabs = [
    { id: 'basics', label: 'Basics', icon: Sliders },
    { id: 'gears', label: '3 Gears', icon: Sparkles },
    { id: 'capsule', label: 'Time Capsule', icon: Mail },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: 'var(--bg-scrim)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="surface-popover w-full max-w-xl rounded-t-2xl sm:rounded-lg overflow-hidden max-h-[92dvh] flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0"
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: color }}
            />
            <div className="min-w-0">
              <h3 className="text-lg font-editorial text-[var(--ink)] truncate">
                Manage Orbit
              </h3>
              <p className="text-xs text-[var(--ink-secondary)] truncate">
                Update details, gears, cadence, or your sealed capsule.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost p-1.5 rounded-md cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Underline Tabs */}
        <div
          className="px-5 flex gap-6 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className="relative py-3 text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
                style={{ color: active ? 'var(--ink)' : 'var(--ink-muted)' }}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {active && (
                  <span
                    className="absolute bottom-0 inset-x-0 h-[2px]"
                    style={{ backgroundColor: 'var(--ink)' }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {tab === 'basics' && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Resolution name *
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Resolution title"
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Chart pigment
                </label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {PLANET_PALETTE.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setColor(p.hex)}
                      title={p.name}
                      className="h-7 w-7 rounded-full transition cursor-pointer flex items-center justify-center"
                      style={{
                        backgroundColor: p.hex,
                        boxShadow:
                          color === p.hex
                            ? '0 0 0 2px var(--bg-elevated), 0 0 0 3.5px var(--ink)'
                            : 'none',
                        opacity: color === p.hex ? 1 : 0.8,
                      }}
                    >
                      {color === p.hex && <Check className="w-3.5 h-3.5 text-[#FAF8F2]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Natural cadence
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {Object.entries(CADENCE_CONFIG).map(([key, cfg]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCadence(key)}
                      className="p-3 rounded-md border text-left transition cursor-pointer"
                      style={
                        cadence === key
                          ? {
                              backgroundColor: 'var(--bg-subtle)',
                              borderColor: 'var(--ink)',
                            }
                          : {
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border)',
                            }
                      }
                    >
                      <div className="text-xs font-medium text-[var(--ink)]">{cfg.label}</div>
                      <div className="text-[11px] text-[var(--ink-muted)] mt-1 leading-snug">
                        {cfg.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Anchor cue
                </label>
                <input
                  value={anchorCue}
                  onChange={(e) => setAnchorCue(e.target.value)}
                  placeholder="e.g., Right after pouring morning coffee"
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>
            </>
          )}

          {tab === 'gears' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  1. Spark — 2-minute minimum *
                </label>
                <input
                  value={spark}
                  onChange={(e) => setSpark(e.target.value)}
                  placeholder="Your low-energy fallback"
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  2. Cruise — standard session *
                </label>
                <input
                  value={cruise}
                  onChange={(e) => setCruise(e.target.value)}
                  placeholder="Your steady session"
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  3. Full Burn — high-energy stretch
                </label>
                <input
                  value={full}
                  onChange={(e) => setFull(e.target.value)}
                  placeholder="Your peak stretch"
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>
            </div>
          )}

          {tab === 'capsule' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Why this orbit matters
                </label>
                <textarea
                  rows={3}
                  value={why}
                  onChange={(e) => setWhy(e.target.value)}
                  placeholder="Why you chose this resolution for 2027..."
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Rescue note for hard days
                </label>
                <textarea
                  rows={3}
                  value={rescueNote}
                  onChange={(e) => setRescueNote(e.target.value)}
                  placeholder="A compassionate nudge to read if this orbit drifts..."
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>

              {onOpenTriage && (
                <div className="surface-inset rounded-md p-3.5 flex items-center justify-between gap-3">
                  <span className="text-xs text-[var(--ink-secondary)]">
                    Need to pause decay or retire this orbit with honor?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTriage(resolution.id);
                    }}
                    className="btn-ghost px-2.5 py-1.5 rounded-md text-xs font-medium shrink-0 cursor-pointer"
                  >
                    Open Shield &amp; Retire
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer: Safe Delete + Save */}
        <div
          className="px-5 py-3.5 border-t flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition cursor-pointer"
                style={{ color: 'var(--alert)' }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Orbit
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onDelete(resolution.id);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: 'var(--alert)', color: '#FAF8F2' }}
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="btn-ghost px-2.5 py-1.5 rounded-md text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost px-3 py-2 rounded-md text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="btn-ink inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" /> Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

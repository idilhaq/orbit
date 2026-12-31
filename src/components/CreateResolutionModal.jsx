import React, { useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Check,
  Mail,
  Plus,
  Trash2,
  Repeat,
  Flag,
} from 'lucide-react';
import {
  CADENCE_CONFIG,
  PLANET_PALETTE,
  createClientId,
  dateStringToDayOf2027,
  dayOf2027ToDateInput,
} from '../engine/orbitEngine';
import { MISSION_TEMPLATES, RESOLUTION_TEMPLATES } from '../data/presets';

export default function CreateResolutionModal({
  onClose,
  onCreate,
  hasDemo = false,
}) {
  const [step, setStep] = useState(1);
  const [kind, setKind] = useState('habit'); // 'habit' | 'mission'
  const [clearDemoOnCreate, setClearDemoOnCreate] = useState(hasDemo);

  const [title, setTitle] = useState('');
  const [color, setColor] = useState(PLANET_PALETTE[0].hex);
  const [cadence, setCadence] = useState('daily');
  const [targetDate, setTargetDate] = useState('');
  const [milestones, setMilestones] = useState(['', '', '']);

  const [spark, setSpark] = useState('');
  const [cruise, setCruise] = useState('');
  const [full, setFull] = useState('');
  const [anchorCue, setAnchorCue] = useState('');
  const [why, setWhy] = useState('');
  const [rescueNote, setRescueNote] = useState('');

  const isMissionMode = kind === 'mission';

  const applyHabitTemplate = (tpl) => {
    setTitle(tpl.title);
    setColor(tpl.color);
    setCadence(tpl.cadence);
    setSpark(tpl.tiers.spark);
    setCruise(tpl.tiers.cruise);
    setFull(tpl.tiers.full);
    setAnchorCue(tpl.anchorCue);
    setWhy(tpl.why);
    setRescueNote(tpl.rescueNote);
  };

  const applyMissionTemplate = (tpl) => {
    setTitle(tpl.title);
    setColor(tpl.color);
    setTargetDate(dayOf2027ToDateInput(tpl.targetDay));
    setMilestones([...tpl.milestones]);
    setSpark(tpl.tiers.spark);
    setCruise(tpl.tiers.cruise);
    setFull(tpl.tiers.full);
    setAnchorCue(tpl.anchorCue);
    setWhy(tpl.why);
    setRescueNote(tpl.rescueNote);
  };

  const cleanedMilestones = milestones.map((m) => m.trim()).filter(Boolean);
  const canNext1 = title.trim().length >= 2;
  const canNext2 = isMissionMode
    ? cleanedMilestones.length >= 1
    : spark.trim().length >= 2 && cruise.trim().length >= 2;

  const handleSubmit = () => {
    const cleanTitle = title.trim();
    const formattedMilestones = isMissionMode
      ? cleanedMilestones.map((m) => ({
          id: createClientId(),
          title: m,
          done: false,
          completedDay: null,
        }))
      : [];

    onCreate({
      kind,
      title: cleanTitle,
      color,
      cadence,
      targetDay: isMissionMode ? dateStringToDayOf2027(targetDate) : null,
      milestones: formattedMilestones,
      tiers: {
        spark:
          spark.trim() ||
          `Spend 5 minutes advancing the next checkpoint on "${cleanTitle}"`,
        cruise:
          cruise.trim() || `30-minute focused session on "${cleanTitle}"`,
        full:
          full.trim() ||
          (isMissionMode
            ? `Complete a full checkpoint on "${cleanTitle}"`
            : `${cruise.trim()} (extra stretch)`),
      },
      anchorCue: anchorCue.trim(),
      timeCapsule: {
        why:
          why.trim() ||
          `I chose "${cleanTitle}" because it moves me closer to who I want to become in 2027.`,
        rescueNote:
          rescueNote.trim() ||
          (isMissionMode
            ? 'Lower the scope, not the finish line. Move the next checkpoint forward by one tiny step today.'
            : `Forget perfection today. Just do your 2-min Spark ("${spark.trim()}") to keep the orbit alive.`),
        sealedDate: 'Dec 31, 2026',
      },
      clearDemo: hasDemo && clearDemoOnCreate,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: 'var(--bg-scrim)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="surface-popover w-full max-w-xl rounded-t-2xl sm:rounded-lg overflow-hidden max-h-[92dvh] flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0">
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <div className="text-[11px] font-mono-tech text-[var(--ink-muted)]">
              Step {step} of 3 · {isMissionMode ? 'Mission' : 'Orbit'}
            </div>
            <h3 className="text-xl font-editorial text-[var(--ink)] mt-0.5">
              {step === 1
                ? isMissionMode
                  ? 'Chart a Finite 2027 Mission'
                  : 'Chart a New 2027 Orbit'
                : step === 2
                  ? isMissionMode
                    ? 'Map Your Checkpoints'
                    : 'Define Your Three Gears'
                  : 'Seal Your Time Capsule'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost p-1.5 rounded-md cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {step === 1 && (
            <>
              {hasDemo && (
                <label className="surface-inset flex items-start gap-2.5 p-3 rounded-md cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clearDemoOnCreate}
                    onChange={(e) => setClearDemoOnCreate(e.target.checked)}
                    className="mt-0.5 accent-[var(--btn-bg)] cursor-pointer"
                  />
                  <div className="text-xs leading-snug">
                    <div className="font-medium text-[var(--ink)]">
                      Remove sample demo data when adding this
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                      Clears starter sample items so your observatory starts fresh with your own goals.
                    </div>
                  </div>
                </label>
              )}

              {/* Kind Selector: Ongoing Orbit vs Finite Mission */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    id: 'habit',
                    icon: Repeat,
                    title: 'Orbit (Habit)',
                    sub: 'Ongoing rhythm practiced all year',
                  },
                  {
                    id: 'mission',
                    icon: Flag,
                    title: 'Mission (Goal)',
                    sub: 'Finish line & checkpoints you can complete early',
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = kind === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setKind(opt.id)}
                      className="p-3 rounded-md border text-left transition cursor-pointer"
                      style={
                        active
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
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink)]">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{opt.title}</span>
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] mt-1 leading-snug">
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick-fill templates */}
              <div className="space-y-2">
                <div className="text-xs text-[var(--ink-muted)]">
                  Start from a blueprint (optional)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(isMissionMode ? MISSION_TEMPLATES : RESOLUTION_TEMPLATES).map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() =>
                        isMissionMode
                          ? applyMissionTemplate(tpl)
                          : applyHabitTemplate(tpl)
                      }
                      className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: tpl.color }}
                      />
                      {tpl.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  {isMissionMode ? 'Mission title' : 'Resolution name'}
                </label>
                <input
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isMissionMode
                      ? 'e.g., Ship v1 Product, Finish a Half-Marathon, Pass Certification'
                      : 'e.g., Write Consistently, Move Every Morning, Read Daily'
                  }
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>

              {/* Planet Pigment */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Chart pigment
                </label>
                <div className="flex items-center gap-2.5">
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

              {/* Cadence (Habit) OR Target Date (Mission) */}
              {isMissionMode ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--ink)] block">
                    Target completion date in 2027 (optional)
                  </label>
                  <input
                    type="date"
                    min="2027-01-01"
                    max="2027-12-31"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="field-input w-full px-3 py-2 rounded-md text-sm"
                  />
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Missions do not lose progress on quiet days and can be completed anytime before Dec 31.
                  </p>
                </div>
              ) : (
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
                                color: 'var(--ink)',
                              }
                            : {
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border)',
                                color: 'var(--ink-secondary)',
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
              )}
            </>
          )}

          {step === 2 &&
            (isMissionMode ? (
              <div className="space-y-4">
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  Break this mission into concrete checkpoints. Each one moves you closer to
                  landing — you can always add or adjust checkpoints later.
                </p>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-[var(--ink)] block">
                    Mission checkpoints *
                  </label>
                  {milestones.map((ms, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-[11px] font-mono-tech text-[var(--ink-muted)] w-5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <input
                        value={ms}
                        onChange={(e) =>
                          setMilestones((prev) =>
                            prev.map((item, i) => (i === idx ? e.target.value : item))
                          )
                        }
                        placeholder={
                          idx === 0
                            ? 'e.g., Lock scope & first draft'
                            : idx === 1
                              ? 'e.g., Complete core milestone'
                              : 'e.g., Ship / finish line'
                        }
                        className="field-input flex-1 px-3 py-2 rounded-md text-sm"
                      />
                      {milestones.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setMilestones((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="btn-ghost p-2 rounded-md text-[var(--ink-muted)] hover:text-[var(--alert)] cursor-pointer"
                          aria-label="Remove checkpoint"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setMilestones((prev) => [...prev, ''])}
                    className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Checkpoint
                  </button>
                </div>

                <div className="space-y-1.5 pt-1">
                  <label className="text-xs font-medium text-[var(--ink-secondary)] block">
                    Work rhythm cue (optional — when will you chip away at this?)
                  </label>
                  <input
                    value={anchorCue}
                    onChange={(e) => setAnchorCue(e.target.value)}
                    placeholder="e.g., Sunday mornings with coffee"
                    className="field-input w-full px-3 py-2 rounded-md text-xs"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  Resolutions collapse under all-or-nothing rules. Define three scales so you can
                  keep your orbit intact even on low-energy days:
                </p>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--ink)] block">
                    1. Spark — 2-minute minimum *
                  </label>
                  <input
                    value={spark}
                    onChange={(e) => setSpark(e.target.value)}
                    placeholder="e.g., Put on running shoes & walk for 5 minutes"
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
                    placeholder="e.g., Run 3 km or 30-min focused workout"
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
                    placeholder="e.g., Run 5 km+ or hit a personal milestone"
                    className="field-input w-full px-3 py-2 rounded-md text-sm"
                  />
                </div>

                <div className="space-y-1.5 pt-1">
                  <label className="text-xs font-medium text-[var(--ink-secondary)] block">
                    Anchor cue (when will this happen?)
                  </label>
                  <input
                    value={anchorCue}
                    onChange={(e) => setAnchorCue(e.target.value)}
                    placeholder="e.g., Right after pouring morning coffee"
                    className="field-input w-full px-3 py-2 rounded-md text-xs"
                  />
                </div>
              </div>
            ))}

          {step === 3 && (
            <div className="space-y-4">
              <div
                className="rounded-md border p-3.5 flex items-start gap-3"
                style={{
                  backgroundColor: 'var(--brass-soft)',
                  borderColor: 'var(--brass-border)',
                }}
              >
                <Mail className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--brass)' }} />
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  On a tired week later this year, it is easy to forget why this mattered today.
                  Seal a short reminder for future-you.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Why does “{title}” matter to you?
                </label>
                <textarea
                  rows={3}
                  value={why}
                  onChange={(e) => setWhy(e.target.value)}
                  placeholder="What will it feel like when you achieve or sustain this?"
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Rescue note for a hard day
                </label>
                <textarea
                  rows={3}
                  value={rescueNote}
                  onChange={(e) => setRescueNote(e.target.value)}
                  placeholder="What calm reminder would bring you back without guilt?"
                  className="field-input w-full px-3 py-2 rounded-md text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="px-5 py-3.5 border-t flex items-center justify-between"
          style={{ borderColor: 'var(--border)' }}
        >
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          ) : (
            <span className="text-xs text-[var(--ink-muted)]">
              {isMissionMode ? 'Completable anytime in 2027' : 'Starts at 65% Cruise'}
            </span>
          )}

          {step < 3 ? (
            <button
              type="button"
              disabled={(step === 1 && !canNext1) || (step === 2 && !canNext2)}
              onClick={() => setStep(step + 1)}
              className="btn-ink inline-flex items-center gap-1.5 px-4 py-2 rounded-md font-medium text-xs cursor-pointer"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="btn-ink inline-flex items-center gap-1.5 px-4 py-2 rounded-md font-medium text-xs cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />{' '}
              {isMissionMode ? 'Seal & Launch Mission' : 'Seal & Chart Orbit'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

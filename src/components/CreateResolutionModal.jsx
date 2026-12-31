import React, { useState } from 'react';
import { X, Sparkles, ArrowRight, ArrowLeft, Check, Mail } from 'lucide-react';
import { CADENCE_CONFIG, PLANET_PALETTE } from '../engine/orbitEngine';
import { RESOLUTION_TEMPLATES } from '../data/presets';

export default function CreateResolutionModal({ onClose, onCreate }) {
  const [step, setStep] = useState(1);

  const [title, setTitle] = useState('');
  const [color, setColor] = useState(PLANET_PALETTE[0].hex);
  const [cadence, setCadence] = useState('daily');
  const [spark, setSpark] = useState('');
  const [cruise, setCruise] = useState('');
  const [full, setFull] = useState('');
  const [anchorCue, setAnchorCue] = useState('');
  const [why, setWhy] = useState('');
  const [rescueNote, setRescueNote] = useState('');

  const applyTemplate = (tpl) => {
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

  const canNext1 = title.trim().length >= 2;
  const canNext2 = spark.trim().length >= 2 && cruise.trim().length >= 2;

  const handleSubmit = () => {
    onCreate({
      title: title.trim(),
      color,
      cadence,
      tiers: {
        spark: spark.trim(),
        cruise: cruise.trim(),
        full: full.trim() || `${cruise.trim()} (extra stretch)`,
      },
      anchorCue: anchorCue.trim(),
      timeCapsule: {
        why:
          why.trim() ||
          `I chose "${title.trim()}" because it moves me closer to who I want to become in 2027.`,
        rescueNote:
          rescueNote.trim() ||
          `Forget perfection today. Just do your 2-min Spark ("${spark.trim()}") to keep the orbit alive.`,
        sealedDate: 'Dec 31, 2026',
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 dark:bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-xl glass-panel rounded-t-3xl sm:rounded-2xl border border-slate-900/15 dark:border-slate-700/80 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-900/10 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono-tech uppercase tracking-widest text-amber-700 dark:text-amber-300">
                Resolution Forge · Step {step}/3
              </span>
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white mt-0.5">
              {step === 1
                ? 'Launch a New 2027 Orbit'
                : step === 2
                  ? 'Design Your 3 Effort Gears'
                  : 'Seal Your Anti-Drift Time Capsule'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {step === 1 && (
            <>
              {/* Quick-fill templates */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Quick-Start Blueprints (Optional)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RESOLUTION_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/80 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-900/12 dark:border-slate-800 hover:border-slate-900/25 dark:hover:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-300 transition cursor-pointer"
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

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Resolution Name
                </label>
                <input
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Write Consistently, Learn Guitar, Run 500km"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/15 dark:border-slate-700 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
                />
              </div>

              {/* Planet Color */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Orbital Signature Color
                </label>
                <div className="flex items-center gap-2.5">
                  {PLANET_PALETTE.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setColor(p.hex)}
                      title={p.name}
                      className={`h-8 w-8 rounded-full transition cursor-pointer flex items-center justify-center ${
                        color === p.hex
                          ? 'ring-2 ring-slate-900 dark:ring-white ring-offset-2 ring-offset-[#faf8f4] dark:ring-offset-slate-900 scale-110'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: p.hex,
                        boxShadow: color === p.hex ? `0 0 12px ${p.hex}` : 'none',
                      }}
                    >
                      {color === p.hex && <Check className="w-4 h-4 text-slate-950" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cadence */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Natural Gravity Cadence
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {Object.entries(CADENCE_CONFIG).map(([key, cfg]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCadence(key)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        cadence === key
                          ? 'bg-amber-500/12 border-amber-500/50 text-slate-900 dark:bg-amber-400/10 dark:border-amber-400/50 dark:text-white'
                          : 'bg-white/60 dark:bg-slate-900/60 border-slate-900/10 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-900/20 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-semibold">{cfg.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        {cfg.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Resolutions die from all-or-nothing thinking. Define three versions so you can still
                keep your orbit alive on exhausted days:
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> 1. Spark (2-Minute Minimum Viable) *
                </label>
                <input
                  value={spark}
                  onChange={(e) => setSpark(e.target.value)}
                  placeholder="e.g., Put on running shoes & walk for 5 minutes"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-amber-500/45 dark:border-amber-400/35 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-teal-700 dark:text-teal-300 block">
                  2. Cruise (Your Standard Session) *
                </label>
                <input
                  value={cruise}
                  onChange={(e) => setCruise(e.target.value)}
                  placeholder="e.g., Run 3 km or 30-min focused workout"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/15 dark:border-slate-700 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-violet-700 dark:text-violet-300 block">
                  3. Full Burn (High-Energy Stretch)
                </label>
                <input
                  value={full}
                  onChange={(e) => setFull(e.target.value)}
                  placeholder="e.g., Run 5 km+ or hit a personal milestone"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/15 dark:border-slate-700 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-violet-600 dark:focus:border-violet-400"
                />
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Anchor Cue (When will this happen?)
                </label>
                <input
                  value={anchorCue}
                  onChange={(e) => setAnchorCue(e.target.value)}
                  placeholder="e.g., Right after pouring morning coffee"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/12 dark:border-slate-800 text-base sm:text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-slate-500"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-500/10 dark:bg-amber-400/8 border border-amber-600/25 dark:border-amber-400/20 p-3.5 flex items-start gap-3">
                <Mail className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-950/85 dark:text-amber-100/85 leading-relaxed">
                  On a tired Tuesday in March, you will forget why you cared today. Seal a short
                  note from Dec 31 You — Orbit will unseal it automatically if this planet ever
                  starts to drift.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Why does “{title}” truly matter to you?
                </label>
                <textarea
                  rows={3}
                  value={why}
                  onChange={(e) => setWhy(e.target.value)}
                  placeholder="What will your life feel like in December 2027 if you keep this promise?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/15 dark:border-slate-700 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-amber-800 dark:text-amber-200 block">
                  Rescue Note for Future-You on a bad day
                </label>
                <textarea
                  rows={3}
                  value={rescueNote}
                  onChange={(e) => setRescueNote(e.target.value)}
                  placeholder="What compassionate nudge would get you back on track without guilt?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-amber-500/40 dark:border-amber-400/30 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-4 border-t border-slate-900/10 dark:border-slate-800/80 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-900/12 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          ) : (
            <span className="text-xs text-slate-500">Starts at 65% Cruise Orbit</span>
          )}

          {step < 3 ? (
            <button
              type="button"
              disabled={(step === 1 && !canNext1) || (step === 2 && !canNext2)}
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-semibold text-xs transition cursor-pointer"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-teal-500 dark:from-amber-400 dark:to-teal-300 hover:opacity-95 text-slate-950 font-semibold text-xs transition cursor-pointer shadow-lg shadow-amber-500/20"
            >
              <Check className="w-4 h-4" /> Seal & Launch into Orbit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import {
  X,
  MailOpen,
  Sliders,
  Sparkles,
  Anchor,
  Shield,
  Award,
  Check,
  Flame,
} from 'lucide-react';
import { formatDayOf2027 } from '../engine/orbitEngine';

export default function RescueModal({
  resolution,
  currentDay,
  onClose,
  onQuickSpark,
  onShrinkSpark,
  onUpdateCue,
  onActivateShield,
  onRetire,
}) {
  const [tab, setTab] = useState('letter');
  const [unsealed, setUnsealed] = useState(false);

  const [activeAction, setActiveAction] = useState('shrink');
  const [sparkDraft, setSparkDraft] = useState(resolution?.tiers?.spark || '');
  const [cueDraft, setCueDraft] = useState(resolution?.anchorCue || '');
  const [shieldDays, setShieldDays] = useState(4);
  const [shieldReason, setShieldReason] = useState('');
  const [lessonLearned, setLessonLearned] = useState('');

  useEffect(() => {
    if (resolution) {
      setSparkDraft(resolution.tiers.spark);
      setCueDraft(resolution.anchorCue || '');
      setUnsealed(false);
    }
  }, [resolution]);

  if (!resolution) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 dark:bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-xl glass-panel rounded-t-3xl sm:rounded-2xl border border-slate-900/15 dark:border-slate-700/80 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-900/10 dark:border-slate-800/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-3 w-3 rounded-full shrink-0"
              style={{
                backgroundColor: resolution.color,
                boxShadow: `0 0 10px ${resolution.color}`,
              }}
            />
            <div className="min-w-0">
              <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white truncate">
                Course Correction · {resolution.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Missing days is data, not failure. Recalibrate your orbit.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4 sm:px-6 pt-3 sm:pt-4 flex gap-2">
          <button
            onClick={() => setTab('letter')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 border transition cursor-pointer ${
              tab === 'letter'
                ? 'bg-amber-500/12 border-amber-500/40 text-amber-900 dark:bg-amber-400/15 dark:border-amber-400/40 dark:text-amber-200'
                : 'bg-white/60 dark:bg-slate-900/60 border-slate-900/10 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <MailOpen className="w-4 h-4" />
            Letter from Past-You
          </button>
          <button
            onClick={() => setTab('triage')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 border transition cursor-pointer ${
              tab === 'triage'
                ? 'bg-teal-500/12 border-teal-600/40 text-teal-900 dark:bg-teal-400/15 dark:border-teal-400/40 dark:text-teal-200'
                : 'bg-white/60 dark:bg-slate-900/60 border-slate-900/10 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Friction Triage
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {tab === 'letter' ? (
            !unsealed ? (
              <div className="capsule-letter rounded-2xl p-7 sm:p-8 text-center space-y-5">
                <div className="mx-auto h-16 w-16 rounded-full bg-amber-500/15 border-2 border-amber-500/50 dark:border-amber-400/50 flex items-center justify-center shadow-[0_0_30px_rgba(245,185,66,0.2)]">
                  <MailOpen className="w-7 h-7 text-amber-700 dark:text-amber-300" />
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono-tech uppercase tracking-widest text-amber-700 dark:text-amber-300/80">
                    Sealed on {resolution.timeCapsule?.sealedDate || 'Dec 31, 2026'}
                  </div>
                  <h4 className="text-2xl font-editorial italic text-slate-900 dark:text-amber-50 leading-snug">
                    “Open on the day you feel like drifting away.”
                  </h4>
                </div>
                <button
                  onClick={() => setUnsealed(true)}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300 text-slate-950 font-semibold text-sm transition shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  Break Wax Seal & Read
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="capsule-letter rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between text-[11px] font-mono-tech uppercase tracking-widest text-amber-800/80 dark:text-amber-300/75 border-b border-amber-700/15 dark:border-amber-400/15 pb-3">
                    <span>From Past-You</span>
                    <span>{resolution.timeCapsule?.sealedDate || 'Dec 31, 2026'}</span>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Why You Chose This Orbit
                    </div>
                    <p className="text-lg font-editorial leading-relaxed text-slate-900 dark:text-amber-50/95">
                      “{resolution.timeCapsule?.why || 'Because this matters deeply to who I want to become in 2027.'}”
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-500/10 dark:bg-amber-400/8 border border-amber-600/20 dark:border-amber-400/20 space-y-1.5">
                    <div className="text-[11px] font-mono-tech uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Your Rescue Note for Today
                    </div>
                    <p className="text-sm text-slate-800 dark:text-amber-100/90 leading-relaxed">
                      {resolution.timeCapsule?.rescueNote ||
                        'Do not aim for perfection today. Just do the 2-minute Spark and keep your promise alive.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    onClick={() => {
                      onQuickSpark(resolution.id);
                      onClose();
                    }}
                    className="flex-1 min-h-[44px] py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 dark:from-amber-400 dark:to-amber-300 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-amber-500/20"
                  >
                    <Flame className="w-4 h-4" />
                    Okay — Fire 2-Min Spark Now
                  </button>
                  <button
                    onClick={() => setTab('triage')}
                    className="min-h-[44px] py-3 px-4 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-900/12 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition cursor-pointer"
                  >
                    Still Stuck? Adjust Orbit →
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="space-y-4">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                What’s creating friction right now? Pick the real cause:
              </div>

              {/* 4 Friction Options */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    id: 'shrink',
                    icon: Sparkles,
                    title: 'Too intimidating',
                    sub: 'Shrink the 2-min Spark',
                  },
                  {
                    id: 'cue',
                    icon: Anchor,
                    title: 'Keep forgetting',
                    sub: 'Attach an Anchor Cue',
                  },
                  {
                    id: 'shield',
                    icon: Shield,
                    title: 'Life got chaotic',
                    sub: 'Activate Orbit Shield',
                  },
                  {
                    id: 'retire',
                    icon: Award,
                    title: 'Priorities changed',
                    sub: 'Retire with Honor',
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = activeAction === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setActiveAction(opt.id)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-teal-500/10 border-teal-600/45 text-slate-900 dark:bg-slate-800/90 dark:border-teal-400/50 dark:text-white'
                          : 'bg-white/60 dark:bg-slate-900/50 border-slate-900/10 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-900/20 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 mb-1.5 ${
                          active ? 'text-teal-600 dark:text-teal-300' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <div className="text-xs font-semibold">{opt.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.sub}</div>
                    </button>
                  );
                })}
              </div>

              {/* Active Triage Editor */}
              {activeAction === 'shrink' && (
                <div className="glass-card rounded-xl p-4 space-y-3">
                  <div className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                    Make your Spark ridiculously small (under 2 minutes)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    When resistance is high, shrinking the entry barrier restarts momentum faster than willpower.
                  </p>
                  <input
                    value={sparkDraft}
                    onChange={(e) => setSparkDraft(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/15 dark:border-slate-700 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
                    placeholder="e.g., Read 1 paragraph or open the doc for 60 seconds"
                  />
                  <button
                    onClick={() => {
                      if (sparkDraft.trim()) {
                        onShrinkSpark(resolution.id, sparkDraft.trim());
                        onClose();
                      }
                    }}
                    className="w-full min-h-[44px] py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Save Smaller Spark (+10% Orbit Stabilization)
                  </button>
                </div>
              )}

              {activeAction === 'cue' && (
                <div className="glass-card rounded-xl p-4 space-y-3">
                  <div className="text-sm font-semibold text-teal-800 dark:text-teal-200">
                    Anchor this habit to something you ALREADY do daily
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Formula: “Right after I [existing automatic habit], I will [do my Spark].”
                  </p>
                  <input
                    value={cueDraft}
                    onChange={(e) => setCueDraft(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/15 dark:border-slate-700 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                    placeholder="e.g., Right after brushing my teeth at night"
                  />
                  <button
                    onClick={() => {
                      if (cueDraft.trim()) {
                        onUpdateCue(resolution.id, cueDraft.trim());
                        onClose();
                      }
                    }}
                    className="w-full min-h-[44px] py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 dark:bg-teal-400 dark:hover:bg-teal-300 text-white dark:text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Lock In New Anchor Cue
                  </button>
                </div>
              )}

              {activeAction === 'shield' && (
                <div className="glass-card rounded-xl p-4 space-y-3">
                  <div className="text-sm font-semibold text-sky-800 dark:text-sky-200">
                    Activate Guilt-Free Orbit Shield
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Travel, illness, or intense deadlines shouldn’t destroy months of momentum. Freeze gravity decay until{' '}
                    <span className="text-sky-700 dark:text-sky-300 font-mono-tech font-medium">
                      {formatDayOf2027(currentDay + shieldDays)}
                    </span>
                    .
                  </p>
                  <div className="flex gap-2">
                    {[3, 5, 7].map((d) => (
                      <button
                        key={d}
                        onClick={() => setShieldDays(d)}
                        className={`flex-1 py-2 rounded-lg text-xs font-mono-tech font-semibold border cursor-pointer ${
                          shieldDays === d
                            ? 'bg-sky-500/15 border-sky-600 text-sky-900 dark:bg-sky-500/20 dark:border-sky-400 dark:text-sky-200'
                            : 'bg-white dark:bg-slate-950 border-slate-900/12 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {d} Days
                      </button>
                    ))}
                  </div>
                  <input
                    value={shieldReason}
                    onChange={(e) => setShieldReason(e.target.value)}
                    className="w-full px-3 py-2.5 sm:py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/15 dark:border-slate-700 text-base sm:text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-600 dark:focus:border-sky-400"
                    placeholder="Reason (optional, e.g., Traveling for family wedding)"
                  />
                  <button
                    onClick={() => {
                      onActivateShield(resolution.id, shieldDays, shieldReason.trim());
                      onClose();
                    }}
                    className="w-full min-h-[44px] py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Shield className="w-4 h-4" /> Engage {shieldDays}-Day Orbit Shield
                  </button>
                </div>
              )}

              {activeAction === 'retire' && (
                <div className="glass-card rounded-xl p-4 space-y-3 border-rose-500/30">
                  <div className="text-sm font-semibold text-rose-800 dark:text-rose-200">
                    Retire with Honor (No Zombie Goals)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Consciously letting go of a goal that no longer fits your season frees energy for what truly matters. Record one takeaway for your Vault:
                  </p>
                  <textarea
                    rows={3}
                    value={lessonLearned}
                    onChange={(e) => setLessonLearned(e.target.value)}
                    className="w-full px-3 py-2.5 sm:py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-900/15 dark:border-slate-700 text-base sm:text-xs text-slate-900 dark:text-white focus:outline-none focus:border-rose-500 dark:focus:border-rose-400"
                    placeholder="What did trying this teach you about yourself?"
                  />
                  <button
                    onClick={() => {
                      onRetire(
                        resolution.id,
                        lessonLearned.trim() || 'Consciously freed up focus for higher-priority orbits.'
                      );
                      onClose();
                    }}
                    className="w-full min-h-[44px] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 border border-rose-600/40 dark:border-rose-400/40 text-white dark:text-rose-100 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Award className="w-4 h-4" /> Retire to Time Vault with Honor
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

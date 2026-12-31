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
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: 'var(--bg-scrim)' }}
    >
      <div className="surface-popover relative w-full max-w-xl rounded-t-2xl sm:rounded-lg overflow-hidden max-h-[92dvh] flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0">
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: resolution.color }}
            />
            <div className="min-w-0">
              <h3 className="text-lg font-editorial text-[var(--ink)] truncate">
                {resolution.title}
              </h3>
              <p className="text-xs text-[var(--ink-secondary)]">
                Missing days is signal, not failure. Recalibrate the orbit.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost p-1.5 rounded-md cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Underline Tabs */}
        <div
          className="px-5 flex gap-6 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <button
            onClick={() => setTab('letter')}
            className="relative py-3 text-xs font-medium inline-flex items-center gap-2 transition cursor-pointer"
            style={{ color: tab === 'letter' ? 'var(--ink)' : 'var(--ink-muted)' }}
          >
            <MailOpen className="w-3.5 h-3.5" />
            Letter from Past-You
            {tab === 'letter' && (
              <span
                className="absolute bottom-0 inset-x-0 h-[2px]"
                style={{ backgroundColor: 'var(--ink)' }}
              />
            )}
          </button>
          <button
            onClick={() => setTab('triage')}
            className="relative py-3 text-xs font-medium inline-flex items-center gap-2 transition cursor-pointer"
            style={{ color: tab === 'triage' ? 'var(--ink)' : 'var(--ink-muted)' }}
          >
            <Sliders className="w-3.5 h-3.5" />
            Friction Triage
            {tab === 'triage' && (
              <span
                className="absolute bottom-0 inset-x-0 h-[2px]"
                style={{ backgroundColor: 'var(--ink)' }}
              />
            )}
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {tab === 'letter' ? (
            !unsealed ? (
              <div className="capsule-letter rounded-md p-8 text-center space-y-5">
                {/* Engraved wax seal mark */}
                <div
                  className="mx-auto h-14 w-14 rounded-full border-2 flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                    color: 'var(--accent)',
                  }}
                >
                  <MailOpen className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono-tech text-[var(--ink-muted)]">
                    Sealed {resolution.timeCapsule?.sealedDate || 'Dec 31, 2026'}
                  </div>
                  <h4 className="text-2xl font-editorial italic text-[var(--ink)] leading-snug">
                    “Open on the day you feel like drifting away.”
                  </h4>
                </div>
                <button
                  onClick={() => setUnsealed(true)}
                  className="btn-ink px-5 py-2.5 rounded-md font-medium text-xs cursor-pointer"
                >
                  Break Seal &amp; Read Letter
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="capsule-letter rounded-md p-5 sm:p-6 space-y-5">
                  <div
                    className="flex items-center justify-between text-[11px] font-mono-tech text-[var(--ink-muted)] border-b pb-2.5"
                    style={{ borderColor: 'var(--letter-rule)' }}
                  >
                    <span>From Past-You</span>
                    <span>{resolution.timeCapsule?.sealedDate || 'Dec 31, 2026'}</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono-tech text-[var(--ink-muted)]">
                      Why You Chose This Orbit
                    </div>
                    <p className="text-lg font-editorial leading-relaxed text-[var(--ink)]">
                      “{resolution.timeCapsule?.why || 'Because this matters deeply to who I want to become in 2027.'}”
                    </p>
                  </div>

                  <div
                    className="p-4 rounded-md border space-y-1.5"
                    style={{
                      backgroundColor: 'var(--brass-soft)',
                      borderColor: 'var(--brass-border)',
                    }}
                  >
                    <div className="text-[11px] font-mono-tech text-[var(--brass)]">
                      Rescue Note for Today
                    </div>
                    <p className="text-sm text-[var(--ink)] leading-relaxed">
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
                    className="btn-ink flex-1 min-h-[42px] py-2.5 px-4 rounded-md font-medium text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    Log 2-Min Spark Now
                  </button>
                  <button
                    onClick={() => setTab('triage')}
                    className="btn-ghost min-h-[42px] py-2.5 px-4 rounded-md text-xs font-medium cursor-pointer"
                  >
                    Still Stuck? Adjust Orbit →
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="space-y-4">
              <div className="text-xs text-[var(--ink-secondary)]">
                What is creating friction right now? Pick the actual cause:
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
                      className="p-3 rounded-md border text-left transition cursor-pointer"
                      style={
                        active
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
                      <Icon
                        className="w-4 h-4 mb-1.5"
                        style={{ color: active ? 'var(--ink)' : 'var(--ink-muted)' }}
                      />
                      <div className="text-xs font-medium text-[var(--ink)]">{opt.title}</div>
                      <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">{opt.sub}</div>
                    </button>
                  );
                })}
              </div>

              {/* Active Triage Editor */}
              {activeAction === 'shrink' && (
                <div className="surface-inset rounded-md p-4 space-y-3">
                  <div className="text-sm font-medium text-[var(--ink)]">
                    Make your Spark effortlessly small (under 2 minutes)
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    When resistance is high, shrinking the entry barrier restarts momentum faster than willpower.
                  </p>
                  <input
                    value={sparkDraft}
                    onChange={(e) => setSparkDraft(e.target.value)}
                    className="field-input w-full px-3 py-2 rounded-md text-sm"
                    placeholder="e.g., Read 1 paragraph or open the doc for 60 seconds"
                  />
                  <button
                    onClick={() => {
                      if (sparkDraft.trim()) {
                        onShrinkSpark(resolution.id, sparkDraft.trim());
                        onClose();
                      }
                    }}
                    className="btn-ink w-full min-h-[40px] py-2 rounded-md font-medium text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Save Smaller Spark (+10% stabilization)
                  </button>
                </div>
              )}

              {activeAction === 'cue' && (
                <div className="surface-inset rounded-md p-4 space-y-3">
                  <div className="text-sm font-medium text-[var(--ink)]">
                    Anchor this habit to something you already do daily
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    Formula: “Right after I [existing automatic habit], I will [do my Spark].”
                  </p>
                  <input
                    value={cueDraft}
                    onChange={(e) => setCueDraft(e.target.value)}
                    className="field-input w-full px-3 py-2 rounded-md text-sm"
                    placeholder="e.g., Right after brushing my teeth at night"
                  />
                  <button
                    onClick={() => {
                      if (cueDraft.trim()) {
                        onUpdateCue(resolution.id, cueDraft.trim());
                        onClose();
                      }
                    }}
                    className="btn-ink w-full min-h-[40px] py-2 rounded-md font-medium text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Lock In Anchor Cue
                  </button>
                </div>
              )}

              {activeAction === 'shield' && (
                <div className="surface-inset rounded-md p-4 space-y-3">
                  <div className="text-sm font-medium text-[var(--ink)]">
                    Activate Guilt-Free Orbit Shield
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    Travel, illness, or intense deadlines should not erase months of work. Pause drift until{' '}
                    <span className="font-mono-tech font-medium text-[var(--ink)]">
                      {formatDayOf2027(currentDay + shieldDays)}
                    </span>
                    .
                  </p>
                  <div className="flex gap-2">
                    {[3, 5, 7].map((d) => (
                      <button
                        key={d}
                        onClick={() => setShieldDays(d)}
                        className="flex-1 py-1.5 rounded-md text-xs font-mono-tech font-medium border cursor-pointer"
                        style={
                          shieldDays === d
                            ? {
                                backgroundColor: 'var(--cobalt-soft)',
                                borderColor: 'var(--cobalt)',
                                color: 'var(--cobalt)',
                              }
                            : {
                                backgroundColor: 'var(--bg-elevated)',
                                borderColor: 'var(--border)',
                                color: 'var(--ink-secondary)',
                              }
                        }
                      >
                        {d} Days
                      </button>
                    ))}
                  </div>
                  <input
                    value={shieldReason}
                    onChange={(e) => setShieldReason(e.target.value)}
                    className="field-input w-full px-3 py-2 rounded-md text-xs"
                    placeholder="Reason (optional, e.g., Traveling for family wedding)"
                  />
                  <button
                    onClick={() => {
                      onActivateShield(resolution.id, shieldDays, shieldReason.trim());
                      onClose();
                    }}
                    className="btn-ink w-full min-h-[40px] py-2 rounded-md font-medium text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--cobalt)',
                      borderColor: 'var(--cobalt)',
                      color: '#FAF8F2',
                    }}
                  >
                    <Shield className="w-3.5 h-3.5" /> Engage {shieldDays}-Day Shield
                  </button>
                </div>
              )}

              {activeAction === 'retire' && (
                <div
                  className="rounded-md border p-4 space-y-3"
                  style={{
                    backgroundColor: 'var(--alert-soft)',
                    borderColor: 'var(--alert-border)',
                  }}
                >
                  <div className="text-sm font-medium text-[var(--ink)]">
                    Retire with Honor
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    Consciously releasing a goal that no longer fits frees energy for what matters. Record one takeaway for your Vault:
                  </p>
                  <textarea
                    rows={3}
                    value={lessonLearned}
                    onChange={(e) => setLessonLearned(e.target.value)}
                    className="field-input w-full px-3 py-2 rounded-md text-xs"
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
                    className="w-full min-h-[40px] py-2 rounded-md font-medium text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                    style={{
                      backgroundColor: 'var(--alert)',
                      color: '#FAF8F2',
                    }}
                  >
                    <Award className="w-3.5 h-3.5" /> Retire to Vault with Honor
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

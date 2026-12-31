import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  Sparkles,
  Cloud,
  CloudOff,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function AuthModal({
  user,
  syncStatus,
  syncError,
  resolutionsCount,
  onClose,
  onForceSync,
  onSignOut,
  onNotify,
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'magic'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'error' | 'success', msg }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setFeedback(null);
    setBusy(true);

    const trimmedEmail = email.trim();
    const redirectTo =
      typeof window !== 'undefined' ? window.location.origin : undefined;

    try {
      if (mode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({
          email: trimmedEmail,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        setFeedback({
          type: 'success',
          msg: `Magic sign-in link sent to ${trimmedEmail}. Check your inbox to finish signing in.`,
        });
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        if (data.session) {
          onNotify?.('Account created — syncing your orbits to Postgres.');
          onClose();
        } else {
          setFeedback({
            type: 'success',
            msg: `Confirmation link sent to ${trimmedEmail}. Verify your email to activate cloud sync.`,
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) throw error;
        onNotify?.('Signed in — loading your cloud observatory.');
        onClose();
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        msg: err?.message || 'Authentication failed. Please check your details and try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: 'var(--bg-scrim)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="surface-popover w-full max-w-md rounded-t-2xl sm:rounded-lg overflow-hidden max-h-[92dvh] flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0">
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <h3 className="text-lg font-editorial text-[var(--ink)]">
              {user ? 'Cloud Sync & Account' : 'Sync Across Devices'}
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              {user
                ? 'Backed by Supabase Auth & Postgres with Row-Level Security.'
                : 'Sign in to store your orbits, letters, and flight logs in Postgres.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost p-1.5 rounded-md cursor-pointer"
            aria-label="Close account modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {!isSupabaseConfigured ? (
            <div className="space-y-3">
              <div
                className="rounded-md border p-3.5 flex items-start gap-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--brass-soft)',
                  borderColor: 'var(--brass-border)',
                  color: 'var(--ink)',
                }}
              >
                <CloudOff className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--brass)' }} />
                <div className="space-y-1">
                  <div className="font-medium">Supabase credentials not configured yet</div>
                  <p className="text-[var(--ink-secondary)] leading-relaxed">
                    Orbit is currently running in local browser mode. Add{' '}
                    <code className="font-mono-tech text-[11px]">VITE_SUPABASE_URL</code> and{' '}
                    <code className="font-mono-tech text-[11px]">
                      VITE_SUPABASE_PUBLISHABLE_KEY
                    </code>{' '}
                    to <code className="font-mono-tech text-[11px]">.env.local</code> and restart
                    Vite to enable Auth &amp; Postgres sync.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="btn-ink w-full py-2.5 rounded-md text-xs font-medium cursor-pointer"
              >
                Continue in Local Mode
              </button>
            </div>
          ) : user ? (
            <div className="space-y-4">
              <div className="surface-inset rounded-md p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--ink-muted)]">Signed in as</span>
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium"
                    style={{
                      color:
                        syncStatus === 'error'
                          ? 'var(--alert)'
                          : syncStatus === 'syncing'
                            ? 'var(--brass)'
                            : 'var(--sage)',
                    }}
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    {syncStatus === 'syncing'
                      ? 'Syncing…'
                      : syncStatus === 'error'
                        ? 'Sync issue'
                        : 'Synced to Postgres'}
                  </span>
                </div>
                <div className="text-sm font-medium text-[var(--ink)] break-all">
                  {user.email}
                </div>
                <div className="text-xs text-[var(--ink-secondary)]">
                  {resolutionsCount} active orbit{resolutionsCount === 1 ? '' : 's'} synced
                  automatically on every burn and update.
                </div>
              </div>

              {syncError && (
                <div
                  className="rounded-md border p-3 text-xs flex items-start gap-2"
                  style={{
                    backgroundColor: 'var(--alert-soft)',
                    borderColor: 'var(--alert-border)',
                    color: 'var(--alert)',
                  }}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{syncError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onForceSync}
                  disabled={syncStatus === 'syncing'}
                  className="btn-ghost py-2.5 px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                  />
                  Sync Now
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onSignOut?.();
                    onClose();
                  }}
                  className="btn-ghost py-2.5 px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ color: 'var(--alert)', borderColor: 'var(--alert-border)' }}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Auth Mode Tabs */}
              <div className="surface-inset grid grid-cols-3 p-0.5 rounded-md">
                {[
                  { id: 'signin', label: 'Sign In' },
                  { id: 'signup', label: 'Create Account' },
                  { id: 'magic', label: 'Magic Link' },
                ].map((t) => {
                  const active = mode === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setMode(t.id);
                        setFeedback(null);
                      }}
                      className="py-1.5 rounded-[4px] text-xs font-medium transition cursor-pointer"
                      style={
                        active
                          ? { backgroundColor: 'var(--bg-elevated)', color: 'var(--ink)' }
                          : { color: 'var(--ink-muted)' }
                      }
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--ink)] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="field-input w-full px-3 py-2 rounded-md text-sm"
                  />
                </div>

                {mode !== 'magic' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--ink)] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                      className="field-input w-full px-3 py-2 rounded-md text-sm"
                    />
                  </div>
                )}

                {feedback && (
                  <div
                    className="rounded-md border p-3 text-xs flex items-start gap-2 leading-relaxed"
                    style={
                      feedback.type === 'error'
                        ? {
                            backgroundColor: 'var(--alert-soft)',
                            borderColor: 'var(--alert-border)',
                            color: 'var(--alert)',
                          }
                        : {
                            backgroundColor: 'var(--sage-soft)',
                            borderColor: 'var(--sage-border)',
                            color: 'var(--sage)',
                          }
                    }
                  >
                    {feedback.type === 'error' ? (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{feedback.msg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="btn-ink w-full min-h-[42px] py-2.5 px-4 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {mode === 'magic' && <Sparkles className="w-3.5 h-3.5" />}
                  {busy
                    ? 'Working…'
                    : mode === 'magic'
                      ? 'Send Magic Link'
                      : mode === 'signup'
                        ? 'Create Account & Sync'
                        : 'Sign In'}
                </button>
              </form>

              <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                Guest mode works without an account. Signing in syncs your existing local orbits to
                Postgres on first login and keeps all devices up to date.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

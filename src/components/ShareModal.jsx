import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  Share2,
  Eye,
  EyeOff,
  FileText,
  ExternalLink,
} from 'lucide-react';
import {
  SHARE_FORMATS,
  SHARE_MODES,
  buildShareCaption,
  detectMilestones,
  renderShareCard,
} from '../engine/shareCardRenderer';
import { DEFAULT_THEME_STYLE, THEMES } from '../data/themes';

export default function ShareModal({
  state,
  initialMode = 'observatory',
  initialSpotlightId = null,
  onClose,
  onNotify,
}) {
  const canvasRef = useRef(null);

  const milestones = useMemo(() => detectMilestones(state), [state]);
  const [mode, setMode] = useState(initialMode);
  const [format, setFormat] = useState('feed');
  const [finish, setFinish] = useState(state.theme || 'light');
  const [cardStyle, setCardStyle] = useState(state.themeStyle || DEFAULT_THEME_STYLE);
  const [milestoneId, setMilestoneId] = useState(milestones[0]?.id || null);
  const [customHeadline, setCustomHeadline] = useState('');
  const [spotlightId, setSpotlightId] = useState(
    initialSpotlightId || state.resolutions[0]?.id || null
  );
  const [includePersonalNote, setIncludePersonalNote] = useState(true);

  const [copiedImg, setCopiedImg] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const activeMilestone = useMemo(
    () => milestones.find((m) => m.id === milestoneId) || milestones[0] || null,
    [milestones, milestoneId]
  );

  const caption = useMemo(
    () =>
      buildShareCaption(state, {
        mode,
        milestone: activeMilestone,
        customHeadline,
        spotlightId,
        includePersonalNote,
      }),
    [state, mode, activeMilestone, customHeadline, spotlightId, includePersonalNote]
  );

  useEffect(() => {
    // Check if Web Share API with files is supported (mobile Safari/Chrome, macOS)
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.canShare === 'function') {
        const probe = new File([''], 'orbit.png', { type: 'image/png' });
        setCanNativeShare(navigator.canShare({ files: [probe] }));
      }
    } catch {
      setCanNativeShare(false);
    }
  }, []);

  // Render card whenever options or fonts settle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      renderShareCard(canvas, state, {
        mode,
        format,
        finish,
        themeStyle: cardStyle,
        milestone: activeMilestone,
        customHeadline,
        spotlightId,
        includePersonalNote,
      });
    };

    draw();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(draw).catch(() => {});
    }
  }, [state, mode, format, finish, cardStyle, activeMilestone, customHeadline, spotlightId, includePersonalNote]);

  const getPngBlob = () =>
    new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) return resolve(null);
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1);
    });

  const getFilename = () => {
    const suffix = mode === 'milestone' ? 'milestone' : mode === 'spotlight' ? 'orbit' : 'stats';
    return `orbit-2027-day-${state.currentDay}-${suffix}-${format}.png`;
  };

  const handleDownload = async () => {
    const blob = await getPngBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = getFilename();
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('Saved high-res PNG card.');
  };

  const handleCopyImage = async () => {
    const blob = await getPngBlob();
    if (!blob) return;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new window.ClipboardItem({ 'image/png': blob }),
        ]);
        setCopiedImg(true);
        setTimeout(() => setCopiedImg(false), 2000);
        onNotify?.('Card image copied to clipboard — paste directly into any post.');
        return;
      }
    } catch {
      // Fallback to download if browser blocks clipboard image write
    }
    await handleDownload();
  };

  const handleNativeShare = async () => {
    const blob = await getPngBlob();
    if (!blob) return;
    try {
      const file = new File([blob], getFilename(), { type: 'image/png' });
      await navigator.share({
        title: 'Orbit — 2027 Resolution Almanac',
        text: caption,
        files: [file],
      });
    } catch (err) {
      if (err?.name !== 'AbortError') {
        await handleDownload();
      }
    }
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2000);
      onNotify?.('Post caption copied.');
    } catch {
      // Ignore clipboard failure
    }
  };

  const handlePostToX = async () => {
    // Copy image first if supported so the user can immediately paste it into X
    const blob = await getPngBlob();
    if (blob && navigator.clipboard && window.ClipboardItem) {
      try {
        await navigator.clipboard.write([
          new window.ClipboardItem({ 'image/png': blob }),
        ]);
        onNotify?.('Card copied — paste (Ctrl/Cmd+V) into your X post.');
      } catch {
        // Proceed anyway
      }
    }
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const spec = SHARE_FORMATS[format] || SHARE_FORMATS.feed;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: 'var(--bg-scrim)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="surface-popover w-full max-w-4xl rounded-t-2xl sm:rounded-lg overflow-hidden max-h-[94dvh] flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0">
        {/* Header */}
        <div
          className="px-5 py-3.5 border-b flex items-center justify-between gap-3 shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <h3 className="text-lg font-editorial text-[var(--ink)]">
              Share Snapshot &amp; Milestones
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Export a clean archival card for X, Instagram, Threads, or LinkedIn.
            </p>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost p-1.5 rounded-md cursor-pointer"
            aria-label="Close share studio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Studio Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1">
          {/* Left: Live Print Preview */}
          <div
            className="lg:col-span-7 p-4 sm:p-6 flex flex-col items-center justify-center gap-3 border-b lg:border-b-0 lg:border-r"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="w-full flex items-center justify-center">
              <canvas
                ref={canvasRef}
                className="max-w-full rounded shadow-sm border"
                style={{
                  borderColor: 'var(--border-strong)',
                  maxHeight: format === 'story' ? '430px' : format === 'wide' ? '330px' : '420px',
                  width: 'auto',
                  height: 'auto',
                  aspectRatio: `${spec.width} / ${spec.height}`,
                }}
              />
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono-tech text-[var(--ink-muted)]">
              <span>
                {spec.width} × {spec.height}px PNG
              </span>
              <span>·</span>
              <span>{spec.hint}</span>
            </div>
          </div>

          {/* Right: Editorial Controls */}
          <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col gap-4 justify-between">
            <div className="space-y-4">
              {/* 1. Card Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Card focus
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {SHARE_MODES.map((m) => {
                    const active = mode === m.id;
                    const disabled =
                      m.id === 'spotlight' && state.resolutions.length === 0;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => setMode(m.id)}
                        className="px-2 py-2 rounded-md border text-xs font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contextual Selector: Milestone Picker */}
              {mode === 'milestone' && (
                <div className="space-y-2">
                  <label className="text-xs font-medium text-[var(--ink)] block">
                    Choose milestone
                  </label>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                    {milestones.map((m) => {
                      const active = activeMilestone?.id === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setMilestoneId(m.id);
                            setCustomHeadline('');
                          }}
                          className="w-full text-left px-3 py-2 rounded-md border flex items-center justify-between gap-2 transition cursor-pointer"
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
                          <span className="text-xs font-medium text-[var(--ink)] truncate">
                            {m.headline}
                          </span>
                          <span className="text-[11px] font-mono-tech text-[var(--ink-muted)] shrink-0">
                            {m.metric}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={customHeadline}
                    onChange={(e) => setCustomHeadline(e.target.value)}
                    placeholder="Optional: customize headline..."
                    className="field-input w-full px-3 py-1.5 rounded-md text-xs"
                  />
                </div>
              )}

              {/* Contextual Selector: Spotlight Orbit Picker */}
              {mode === 'spotlight' && state.resolutions.length > 0 && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--ink)] block">
                    Spotlight resolution
                  </label>
                  <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
                    {state.resolutions.map((res) => {
                      const active =
                        (spotlightId || state.resolutions[0]?.id) === res.id;
                      return (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => setSpotlightId(res.id)}
                          className="w-full text-left px-3 py-2 rounded-md border flex items-center justify-between gap-2 transition cursor-pointer"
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
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: res.color }}
                            />
                            <span className="text-xs font-medium text-[var(--ink)] truncate">
                              {res.title}
                            </span>
                          </span>
                          <span className="text-[11px] font-mono-tech text-[var(--ink-muted)] shrink-0">
                            {Math.round(res.altitude)}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Format / Aspect Ratio */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Aspect ratio
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {Object.values(SHARE_FORMATS).map((f) => {
                    const active = format === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFormat(f.id)}
                        className="px-2 py-2 rounded-md border text-left transition cursor-pointer"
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
                        <div className="text-xs font-medium text-[var(--ink)]">
                          {f.label}
                        </div>
                        <div className="text-[10px] text-[var(--ink-muted)] truncate mt-0.5">
                          {f.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Card Theme Style */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink)] block">
                  Card theme
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {THEMES.map((t) => {
                    const active = cardStyle === t.id;
                    const sw = t.swatches[finish === 'dark' ? 'dark' : 'light'];
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setCardStyle(t.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition cursor-pointer"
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
                        <span
                          className="h-2.5 w-2.5 rounded-full border"
                          style={{
                            backgroundColor: sw[2],
                            borderColor: 'rgba(128,128,128,0.25)',
                          }}
                        />
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Mode & Privacy */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--ink)] block">
                    Color mode
                  </label>
                  <div className="surface-inset inline-flex w-full p-0.5 rounded-md">
                    {[
                      { id: 'light', label: 'Light' },
                      { id: 'dark', label: 'Dark' },
                    ].map((opt) => {
                      const active = finish === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFinish(opt.id)}
                          className="flex-1 py-1.5 rounded-[4px] text-xs font-medium transition cursor-pointer"
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--bg-elevated)',
                                  color: 'var(--ink)',
                                }
                              : {
                                  color: 'var(--ink-muted)',
                                }
                          }
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {mode !== 'milestone' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--ink)] block">
                      Personal quote
                    </label>
                    <button
                      type="button"
                      onClick={() => setIncludePersonalNote((v) => !v)}
                      className="btn-ghost w-full h-[34px] px-2.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {includePersonalNote ? (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> Hidden
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Export & Social Actions */}
            <div
              className="pt-4 border-t space-y-2"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex gap-2">
                {canNativeShare && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="btn-ink flex-1 py-2.5 px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share Card
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownload}
                  className={`${
                    canNativeShare ? 'btn-ghost' : 'btn-ink flex-1'
                  } py-2.5 px-3.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer`}
                >
                  <Download className="w-3.5 h-3.5" /> Download PNG
                </button>
                <button
                  type="button"
                  onClick={handleCopyImage}
                  className="btn-ghost py-2.5 px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Copy PNG image to clipboard"
                >
                  {copiedImg ? (
                    <>
                      <Check className="w-3.5 h-3.5" style={{ color: 'var(--sage)' }} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Image
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="btn-ghost py-2 px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedCaption ? (
                    <>
                      <Check className="w-3.5 h-3.5" style={{ color: 'var(--sage)' }} />
                      Caption Copied
                    </>
                  ) : (
                    <>
                      <FileText className="w-3.5 h-3.5" /> Copy Caption
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handlePostToX}
                  className="btn-ghost py-2 px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Post on X
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

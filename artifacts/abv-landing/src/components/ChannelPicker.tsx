import React, { useState, useRef, useEffect, useCallback } from 'react';

export interface ConfirmedChannel {
  channelId: string;
  title: string;
  handle: string;
  thumbnailUrl: string;
  subscriberCount: string;
  videoCount: string;
  canonicalUrl: string;
}

interface ChannelPickerProps {
  onConfirm: (channel: ConfirmedChannel | null) => void;
  onNoChannel: (v: boolean) => void;
  baseInput: React.CSSProperties;
  activeInput: React.CSSProperties;
}

type PickerState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'results'; channels: ConfirmedChannel[] }
  | { kind: 'confirmed'; channel: ConfirmedChannel }
  | { kind: 'error'; message: string }
  | { kind: 'degraded' };

// Detect YouTube video links (not channel links)
function isVideoLink(s: string) {
  return (
    /youtube\.com\/watch\?v=/.test(s) ||
    /youtube\.com\/shorts\//.test(s) ||
    /youtu\.be\/[\w-]{11}/.test(s)
  );
}

// Detect if input looks like a URL or @handle (should resolve, not search)
function looksLikeChannelRef(s: string) {
  const t = s.trim();
  if (/^@[\w.-]+$/.test(t)) return true;
  try {
    const url = new URL(t.includes('://') ? t : `https://${t}`);
    return url.hostname.includes('youtube.com') || url.hostname.includes('youtu.be');
  } catch {
    return false;
  }
}

const LOOKUP_URL = '/api/channel-lookup';

export function ChannelPicker({ onConfirm, onNoChannel, baseInput, activeInput }: ChannelPickerProps) {
  const [inputValue, setInputValue] = useState('');
  const [state, setState] = useState<PickerState>({ kind: 'idle' });
  const [focused, setFocused] = useState(false);
  const [noChannel, setNoChannel] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const lookup = useCallback(async (input: string, mode: 'resolve' | 'search') => {
    if (abortRef.current) abortRef.current.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setState({ kind: 'loading' });
    try {
      const res = await fetch(LOOKUP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, mode }),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        setState({ kind: 'error', message: "We couldn't find that channel — try pasting the link from your YouTube app (Share → Copy link)." });
        return;
      }
      const data = await res.json() as {
        degraded?: boolean;
        videoLink?: boolean;
        channels?: ConfirmedChannel[];
      };
      if (data.videoLink) {
        setState({ kind: 'error', message: "That's a link to a video — we need your channel." });
        return;
      }
      if (data.degraded) {
        setState({ kind: 'degraded' });
        return;
      }
      const channels = data.channels ?? [];
      if (channels.length === 0) {
        setState({ kind: 'error', message: "We couldn't find that channel — try pasting the link from your YouTube app (Share → Copy link)." });
        return;
      }
      if (mode === 'resolve' && channels.length === 1) {
        // Auto-confirm on resolve
        setState({ kind: 'confirmed', channel: channels[0] });
        onConfirm(channels[0]);
      } else {
        setState({ kind: 'results', channels });
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setState({ kind: 'degraded' });
    }
  }, [onConfirm]);

  const handleInput = useCallback((value: string) => {
    setInputValue(value);
    setState({ kind: 'idle' });
    onConfirm(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (isVideoLink(value)) {
      setState({ kind: 'error', message: "That's a link to a video — we need your channel." });
      return;
    }

    if (!value.trim() || value.trim().length < 3) return;

    debounceRef.current = setTimeout(() => {
      if (looksLikeChannelRef(value)) {
        lookup(value, 'resolve');
      } else {
        lookup(value, 'search');
      }
    }, 500);
  }, [lookup, onConfirm]);

  const handleBlur = useCallback(() => {
    setFocused(false);
    const val = inputValue.trim();
    if (val.length >= 3 && looksLikeChannelRef(val) && state.kind === 'idle') {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (!isVideoLink(val)) lookup(val, 'resolve');
    }
    // Small delay before hiding dropdown so clicks register
    setTimeout(() => setFocused(false), 150);
  }, [inputValue, state.kind, lookup]);

  const confirmChannel = (channel: ConfirmedChannel) => {
    setState({ kind: 'confirmed', channel });
    onConfirm(channel);
    setInputValue('');
  };

  const clearConfirmed = () => {
    setState({ kind: 'idle' });
    onConfirm(null);
    setInputValue('');
  };

  const handleNoChannel = (checked: boolean) => {
    setNoChannel(checked);
    onNoChannel(checked);
    if (checked) {
      // Clear any picked channel
      if (state.kind === 'confirmed') {
        setState({ kind: 'idle' });
        onConfirm(null);
      }
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        if (state.kind === 'results') setState({ kind: 'idle' });
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [state.kind]);

  const inputStyle: React.CSSProperties = {
    ...baseInput,
    ...(focused ? activeInput : {}),
  };

  const errorStyle: React.CSSProperties = {
    marginTop: '6px',
    fontSize: '12px',
    color: '#dc2626',
    lineHeight: 1.4,
  };

  const loadingDot: React.CSSProperties = {
    display: 'inline-block',
    width: '6px', height: '6px',
    borderRadius: '50%',
    background: 'var(--accent-azure, #3DC3FF)',
    margin: '0 2px',
    animation: 'channelPickerBounce 1s ease-in-out infinite',
  };

  // Degraded mode: plain URL input with shape validation
  if (state.kind === 'degraded') {
    return (
      <div>
        <style>{`
          @keyframes channelPickerBounce {
            0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
            40% { transform: scale(1.1); opacity: 1; }
          }
        `}</style>
        <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
          Your YouTube channel <span style={{ color: '#ff0033' }}>*</span>
        </label>
        <input
          type="url"
          placeholder="https://youtube.com/@yourchannel"
          style={inputStyle}
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <p style={{ ...errorStyle, color: '#9ca3af' }}>
          Channel search is temporarily unavailable — paste your channel link directly.
        </p>
        <NoChannelCheckbox checked={noChannel} onChange={handleNoChannel} />
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <style>{`
        @keyframes channelPickerBounce {
          0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
          40% { transform: scale(1.1); opacity: 1; }
        }
        .channel-result-row:hover {
          background: #f3f4f6 !important;
        }
      `}</style>

      <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
        Your YouTube channel <span style={{ color: '#ff0033' }}>*</span>
      </label>

      {/* Confirmed card */}
      {state.kind === 'confirmed' && !noChannel ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '10px 12px',
          border: '1px solid #d1fae5',
          borderRadius: '8px',
          background: '#f0fdf4',
        }}>
          {state.channel.thumbnailUrl && (
            <img
              src={state.channel.thumbnailUrl}
              alt=""
              style={{ width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0, objectFit: 'cover' }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#1A1A1A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {state.channel.title}
            </div>
            <div style={{ fontSize: '11px', color: '#6b7280' }}>
              {state.channel.handle && `${state.channel.handle} · `}
              {state.channel.videoCount} videos · {state.channel.subscriberCount} subscribers
            </div>
          </div>
          <button
            type="button"
            onClick={clearConfirmed}
            style={{
              flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '11px', color: '#6b7280', textDecoration: 'underline',
              fontFamily: "'Satoshi', sans-serif", padding: '2px',
            }}
          >
            Not your channel?
          </button>
        </div>
      ) : !noChannel ? (
        <>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Paste your channel link or search your channel name"
              style={inputStyle}
              value={inputValue}
              onChange={e => handleInput(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={handleBlur}
              autoComplete="off"
            />
            {state.kind === 'loading' && (
              <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                {[0, 150, 300].map((delay, i) => (
                  <span key={i} style={{ ...loadingDot, animationDelay: `${delay}ms` }} />
                ))}
              </div>
            )}
          </div>

          {/* Error message */}
          {state.kind === 'error' && (
            <p style={errorStyle}>{state.message}</p>
          )}

          {/* Search results dropdown */}
          {state.kind === 'results' && state.channels.length > 0 && (
            <div style={{
              position: 'absolute', bottom: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 50,
              background: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 -4px 24px rgba(0,0,0,0.12)',
              overflow: 'hidden',
              maxHeight: '280px',
              overflowY: 'auto',
            }}>
              {state.channels.map((ch) => (
                <button
                  key={ch.channelId}
                  type="button"
                  className="channel-result-row"
                  onMouseDown={() => confirmChannel(ch)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    width: '100%', padding: '10px 12px',
                    background: 'none', border: 'none', cursor: 'pointer',
                    textAlign: 'left', transition: 'background 0.1s',
                    borderBottom: '1px solid #f3f4f6',
                    fontFamily: "'Satoshi', sans-serif",
                  }}
                >
                  {ch.thumbnailUrl && (
                    <img
                      src={ch.thumbnailUrl}
                      alt=""
                      style={{ width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0, objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A1A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ch.title}
                    </div>
                    <div style={{ fontSize: '11px', color: '#6b7280' }}>
                      {ch.handle && `${ch.handle} · `}{ch.subscriberCount} subscribers
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      ) : null}

      <NoChannelCheckbox checked={noChannel} onChange={handleNoChannel} />
    </div>
  );
}

function NoChannelCheckbox({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{
      display: 'flex', alignItems: 'center', gap: '7px',
      marginTop: '8px', cursor: 'pointer',
      fontSize: '12px', color: '#6b7280',
      fontFamily: "'Satoshi', sans-serif",
      userSelect: 'none',
    }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        style={{ width: '14px', height: '14px', accentColor: '#1A1A1A', cursor: 'pointer' }}
      />
      I don't have a YouTube channel yet
    </label>
  );
}

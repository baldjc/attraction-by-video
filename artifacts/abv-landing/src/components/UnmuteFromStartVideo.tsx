import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

/**
 * UnmuteFromStartVideo: the one way to put a video on an Attraction page.
 *
 * The video autoplays muted (browsers only allow silent autoplay) under a
 * "Click to listen" / "Tap to listen" overlay. The FIRST time the visitor
 * clicks it, the video jumps back to 0:00, unmutes and plays, so everyone
 * hears the message from the first word. After that the player's own
 * controls work normally and never jump back to the start.
 *
 * Works with Bunny Stream embeds (iframe.mediadelivery.net/embed/...),
 * YouTube, Vimeo, and plain .mp4 / .m3u8 files (native <video>).
 * The same behaviour for GHL pages is in attraction-hq:
 * Attraction/Attraction Members Site/unmute-from-start-snippet.md
 */

type Provider = 'bunny' | 'youtube' | 'vimeo' | 'native';

export interface UnmuteFromStartVideoProps {
  /** Bunny embed, YouTube, Vimeo or .mp4/.m3u8 URL. Autoplay/mute params are added for you. */
  src: string;
  /** Accessible title for the player. */
  title: string;
  /** Tracking key, rendered as data-video on the player element. */
  dataVideo?: string;
  /** Loop the muted preview (native video only; embeds follow their own settings). */
  loop?: boolean;
  /** Poster image for native video. */
  poster?: string;
  /** Called with the iframe (for embeds) when it mounts, e.g. for analytics bridges. */
  iframeRef?: (node: HTMLIFrameElement | null) => void;
  /** Wrapper class and style (the wrapper is position: relative, 16:9 by default). */
  className?: string;
  style?: React.CSSProperties;
  /** Lazy-load the embed (use for videos below the fold). */
  lazy?: boolean;
  /** Called once, when the visitor turns the sound on. */
  onUnmute?: () => void;
}

export function videoProvider(src: string): Provider {
  try {
    const { hostname, pathname } = new URL(src);
    if (/(^|\.)mediadelivery\.net$/.test(hostname)) return 'bunny';
    if (/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(hostname)) return 'youtube';
    if (/(^|\.)vimeo\.com$/.test(hostname)) return 'vimeo';
    if (/\.(mp4|m3u8|webm|mov)$/i.test(pathname)) return 'native';
  } catch { /* relative URL: treat as a file */ }
  return 'native';
}

function withParams(src: string, params: Record<string, string>): string {
  const url = new URL(src, window.location.href);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  return url.toString();
}

/** Bunny's share page (/play/) does not speak player.js; the embed path does. */
function bunnyEmbed(src: string): string {
  return src.replace('player.mediadelivery.net/play/', 'iframe.mediadelivery.net/embed/');
}

function youtubeEmbed(src: string): string {
  const url = new URL(src);
  const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v');
  return id ? `https://www.youtube.com/embed/${id}` : src;
}

export function mutedSrc(src: string, provider: Provider, sound = false): string {
  if (typeof window === 'undefined') return src;
  switch (provider) {
    case 'bunny':
      return withParams(bunnyEmbed(src), {
        autoplay: 'true', muted: sound ? 'false' : 'true', preload: 'true', playsinline: 'true', responsive: 'true', t: '0',
      });
    case 'youtube':
      return withParams(youtubeEmbed(src), {
        autoplay: '1', mute: sound ? '0' : '1', playsinline: '1', enablejsapi: '1', rel: '0', start: '0', origin: window.location.origin,
      });
    case 'vimeo':
      return withParams(src, { autoplay: '1', muted: sound ? '0' : '1', playsinline: '1' });
    default:
      return src;
  }
}

function post(frame: HTMLIFrameElement, message: unknown) {
  const win = frame.contentWindow;
  if (!win) return;
  let origin = '*';
  try { origin = new URL(frame.src).origin; } catch { /* keep * */ }
  win.postMessage(typeof message === 'string' ? message : JSON.stringify(message), origin);
}

/** Seek to 0, unmute and play, through each player's postMessage API. */
function restartWithSound(frame: HTMLIFrameElement, provider: Provider) {
  if (provider === 'bunny') {
    // Bunny Stream speaks player.js: https://docs.bunny.net/docs/playback-control-api
    for (const [method, value] of [['setCurrentTime', 0], ['unmute'], ['setVolume', 100], ['play']] as const) {
      post(frame, { context: 'player.js', version: '0.0.11', method, ...(value !== undefined ? { value } : {}) });
    }
  } else if (provider === 'youtube') {
    for (const [func, args] of [['seekTo', [0, true]], ['unMute', []], ['setVolume', [100]], ['playVideo', []]] as const) {
      post(frame, { event: 'command', func, args });
    }
  } else if (provider === 'vimeo') {
    for (const [method, value] of [['setCurrentTime', 0], ['setMuted', false], ['setVolume', 1], ['play']] as const) {
      post(frame, { method, ...(value !== undefined ? { value } : {}) });
    }
  }
}

const noSubscribe = () => () => {};

/** True once rendering in the browser (false during server rendering). */
function useIsClient() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

/** Mute and play the preview (allowed without a click, because it is silent). */
function mutePreview(frame: HTMLIFrameElement, provider: Provider) {
  if (provider === 'bunny') {
    for (const method of ['mute', 'play']) post(frame, { context: 'player.js', version: '0.0.11', method });
  } else if (provider === 'youtube') {
    post(frame, { event: 'listening' });
    for (const func of ['mute', 'playVideo']) post(frame, { event: 'command', func, args: [] });
  } else if (provider === 'vimeo') {
    post(frame, { method: 'setMuted', value: true });
    post(frame, { method: 'play' });
  }
}

function useTouchLabel() {
  const touch = useSyncExternalStore(
    noSubscribe,
    () => window.matchMedia?.('(hover: none)').matches ?? false,
    () => false,
  );
  return touch ? 'Tap to listen' : 'Click to listen';
}

type HlsInstance = { loadSource: (src: string) => void; attachMedia: (v: HTMLVideoElement) => void; on: (e: string, cb: () => void) => void; destroy: () => void };
type HlsGlobal = { new (): HlsInstance; isSupported: () => boolean; Events: { MANIFEST_PARSED: string } };

export function UnmuteFromStartVideo({
  src, title, dataVideo, loop = true, poster, iframeRef, className, style, lazy = false, onUnmute,
}: UnmuteFromStartVideoProps) {
  const provider = videoProvider(src);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Both are keyed by src, so a new video starts muted under the overlay again.
  const [listenedSrc, setListenedSrc] = useState<string | null>(null);
  const [soundSrcFor, setSoundSrcFor] = useState<string | null>(null);
  const listening = listenedSrc === src;
  const setListening = (on: boolean) => setListenedSrc(on ? src : null);
  const label = useTouchLabel();
  const isClient = useIsClient();

  // The muted-autoplay URL is built in the browser (YouTube needs window.location for its origin).
  const frameSrc = provider === 'native' || !isClient ? null : mutedSrc(src, provider, soundSrcFor === src);

  // Players can remember a visitor's last volume (Bunny does), and an unmuted autoplay is
  // blocked, so force the muted preview once the player is ready.
  useEffect(() => {
    if (provider === 'native' || listening) return;
    const frame = frameRef.current;
    if (!frame) return;
    const forceMuted = () => mutePreview(frame, provider);
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;
      let data: unknown = event.data;
      try { if (typeof data === 'string') data = JSON.parse(data); } catch { return; }
      const msg = data as { event?: unknown; info?: unknown } | null;
      if (msg?.event === 'ready' || msg?.event === 'onReady') forceMuted();
    };
    window.addEventListener('message', onMessage);
    frame.addEventListener('load', forceMuted);
    forceMuted();
    return () => {
      window.removeEventListener('message', onMessage);
      frame.removeEventListener('load', forceMuted);
    };
  }, [provider, listening, frameSrc]);

  const setFrame = useCallback((node: HTMLIFrameElement | null) => {
    frameRef.current = node;
    iframeRef?.(node);
  }, [iframeRef]);

  // Native video: attach HLS when the browser needs it.
  useEffect(() => {
    const video = videoRef.current;
    if (provider !== 'native' || !video) return;
    let hls: { destroy: () => void } | null = null;
    let active = true;
    const isHls = /\.m3u8(?:[?#]|$)/i.test(src);
    if (isHls && !video.canPlayType('application/vnd.apple.mpegurl')) {
      const w = window as Window & { Hls?: HlsGlobal };
      const start = () => {
        const Hls = w.Hls;
        if (!active || !Hls?.isSupported()) return;
        const h = new Hls();
        hls = h;
        h.loadSource(src);
        h.attachMedia(video);
        h.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
      };
      if (w.Hls) start();
      else {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
        s.onload = start;
        document.head.appendChild(s);
      }
    } else {
      video.src = src;
      video.play().catch(() => {});
    }
    return () => { active = false; hls?.destroy(); };
  }, [src, provider]);

  const listen = () => {
    if (listening) return;
    if (provider === 'native') {
      const video = videoRef.current;
      if (!video) return;
      // All inside the click handler so iOS Safari allows sound.
      video.currentTime = 0;
      video.muted = false;
      video.loop = false;
      video.controls = true;
      const played = video.play();
      played?.catch(() => { video.muted = true; video.controls = false; setListening(false); });
      setListening(true);
      onUnmute?.();
      return;
    }
    const frame = frameRef.current;
    if (!frame) return;
    restartWithSound(frame, provider);
    setListening(true);
    onUnmute?.();
    if (provider === 'bunny') verifyBunny(frame);
  };

  // If Bunny's player did not unmute (some iOS versions block it from a postMessage),
  // reload it with sound on: a fresh load starts at 0:00 and the click lets it play.
  const verifyBunny = (frame: HTMLIFrameElement) => {
    const listener = `ufs-${Math.random().toString(36).slice(2)}`;
    let answered = false;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;
      let data: unknown = event.data;
      try { if (typeof data === 'string') data = JSON.parse(data); } catch { return; }
      const msg = data as { context?: unknown; listener?: unknown; value?: unknown } | null;
      if (msg?.context !== 'player.js' || msg?.listener !== listener) return;
      answered = true;
      if (msg.value === true) setSoundSrcFor(src);
    };
    window.addEventListener('message', onMessage);
    window.setTimeout(() => post(frame, { context: 'player.js', version: '0.0.11', method: 'getMuted', listener }), 700);
    window.setTimeout(() => {
      window.removeEventListener('message', onMessage);
      if (!answered) setSoundSrcFor(src);
    }, 1800);
  };

  return (
    <div className={className} style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', background: '#1A1A1A', ...style }}>
      {provider === 'native' ? (
        <video
          ref={videoRef}
          data-video={dataVideo}
          aria-label={title}
          poster={poster}
          muted
          autoPlay
          playsInline
          loop={loop}
          preload="auto"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        frameSrc && (
          <iframe
            ref={setFrame}
            data-video={dataVideo}
            src={frameSrc}
            title={title}
            loading={lazy ? 'lazy' : 'eager'}
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, display: 'block' }}
          />
        )
      )}

      {!listening && (
        <button
          type="button"
          className="ufs-overlay"
          onClick={listen}
          aria-label={`${label}: play "${title}" with sound from the start`}
          style={overlayStyle}
        >
          <span style={pillStyle}>
            <span style={iconWrapStyle} aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M4 10v4h4l5 4V6l-5 4H4Z" fill="#1A1A1A" />
                <path d="M16.5 9.5c1.4 1.4 1.4 3.6 0 5M19 7c2.8 2.8 2.8 7.2 0 10" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <span>{label}</span>
          </span>
        </button>
      )}
      <style>{`
        .ufs-overlay:focus-visible { outline: 3px solid #3DC3FF; outline-offset: -3px; }
        .ufs-overlay:hover > span { transform: scale(1.04); }
        @media (prefers-reduced-motion: reduce) { .ufs-overlay > span { transition: none !important; } }
      `}</style>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  zIndex: 2,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  border: 0,
  cursor: 'pointer',
  background: 'linear-gradient(180deg, rgba(26,26,26,0.10), rgba(26,26,26,0.38))',
};

const pillStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '12px',
  padding: '10px 22px 10px 10px',
  borderRadius: '9999px',
  background: 'rgba(26,26,26,0.88)',
  color: '#FAFAF8',
  fontFamily: "'Cabinet Grotesk', 'Satoshi', sans-serif",
  fontWeight: 800,
  fontSize: 'clamp(15px, 2vw, 19px)',
  letterSpacing: '-0.01em',
  boxShadow: '0 10px 30px rgba(0,0,0,0.28)',
  transition: 'transform 0.2s ease',
};

const iconWrapStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '38px',
  height: '38px',
  borderRadius: '50%',
  background: '#3DC3FF',
};

import React, { useEffect, useRef, useState } from 'react';

interface VideoPlayerProps {
  /** Which slot to play: "homepage" or "audit" */
  slot: 'homepage' | 'audit';
  /** Label shown in the unmute overlay */
  unmuteLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

interface VideoConfig {
  homepage: string | null;
  audit: string | null;
}

// ── URL-type helpers ──────────────────────────────────────────────────────────

function isHLSUrl(url: string): boolean {
  return url.endsWith('.m3u8');
}

function isBunnyEmbed(url: string): boolean {
  return url.includes('mediadelivery.net');
}

function canPlayHLSNatively(): boolean {
  try {
    const v = document.createElement('video');
    return v.canPlayType('application/vnd.apple.mpegurl') !== '';
  } catch {
    return false;
  }
}

// ── hls.js CDN loader (singleton promise) ────────────────────────────────────

let hlsScriptPromise: Promise<void> | null = null;

function loadHlsScript(): Promise<void> {
  if (hlsScriptPromise) return hlsScriptPromise;
  hlsScriptPromise = new Promise<void>((resolve, reject) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).Hls) { resolve(); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/hls.js/latest/hls.min.js';
    s.onload = () => resolve();
    s.onerror = () => { hlsScriptPromise = null; reject(new Error('Failed to load hls.js')); };
    document.head.appendChild(s);
  });
  return hlsScriptPromise;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function VideoPlayer({ slot, unmuteLabel = 'Click to hear Jared', className, style }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const hlsRef = useRef<any>(null);
  const [muted, setMuted] = useState(true);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);

  // Fetch video URL from site config
  useEffect(() => {
    fetch('/api/public/video-config')
      .then(r => r.json())
      .then((d: VideoConfig) => {
        setVideoUrl(d[slot] ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slot]);

  // Set up video source (HLS or plain MP4)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl || isBunnyEmbed(videoUrl)) return;

    let cancelled = false;

    // Tear down any previous hls.js instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (isHLSUrl(videoUrl)) {
      if (canPlayHLSNatively()) {
        // Safari — native HLS
        video.src = videoUrl;
        video.play().then(() => { if (!cancelled) setPlaying(true); }).catch(() => {});
      } else {
        // Chrome / Firefox / Edge — hls.js
        loadHlsScript()
          .then(() => {
            if (cancelled) return;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const Hls = (window as any).Hls;
            if (Hls && Hls.isSupported()) {
              const hls = new Hls();
              hlsRef.current = hls;
              hls.loadSource(videoUrl);
              hls.attachMedia(video);
              hls.on(Hls.Events.MANIFEST_PARSED, () => {
                if (!cancelled) {
                  video.play().then(() => { if (!cancelled) setPlaying(true); }).catch(() => {});
                }
              });
            } else {
              // hls.js not supported — try native as last resort
              video.src = videoUrl;
              video.play().catch(() => {});
            }
          })
          .catch(() => {
            if (!cancelled) {
              video.src = videoUrl;
              video.play().catch(() => {});
            }
          });
      }
    } else {
      // Plain MP4 — set src and let IntersectionObserver trigger play
      video.src = videoUrl;
    }

    return () => {
      cancelled = true;
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [videoUrl]);

  // IntersectionObserver — autoplay/pause as video enters/leaves viewport
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl || isBunnyEmbed(videoUrl)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().then(() => setPlaying(true)).catch(() => {});
        } else {
          video.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [videoUrl]);

  const handleUnmute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setMuted(false);
    if (!playing) video.play().then(() => setPlaying(true)).catch(() => {});
  };

  // ── Loading state ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ ...wrapperStyle, ...style }} className={className}>
        <div style={centreStyle}><div style={spinnerStyle} /></div>
      </div>
    );
  }

  // ── No video configured ─────────────────────────────────────────────────────
  if (!videoUrl) {
    return (
      <div style={{ ...wrapperStyle, ...style }} className={className}>
        <div style={{ ...centreStyle, color: '#6b7280', fontSize: '13px', flexDirection: 'column', gap: '6px' }}>
          <span>No video set for this slot yet.</span>
          <a
            href="https://members.attractionbyvideo.com/admin/settings"
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--accent-azure)', fontWeight: 600 }}
          >
            Add one in Settings →
          </a>
        </div>
      </div>
    );
  }

  // ── Bunny embed iframe ──────────────────────────────────────────────────────
  if (isBunnyEmbed(videoUrl)) {
    return (
      <div
        style={{ ...wrapperStyle, aspectRatio: 'unset', paddingTop: '56.25%', ...style }}
        className={className}
      >
        <iframe
          data-video={`${slot}-vsl`}
          src={videoUrl}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
          loading="lazy"
          allowFullScreen
          allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;fullscreen"
        />
      </div>
    );
  }

  // ── HLS or plain MP4 ────────────────────────────────────────────────────────
  return (
    <div style={{ ...wrapperStyle, ...style }} className={className}>
      <video
        data-video={`${slot}-vsl`}
        ref={videoRef}
        muted
        autoPlay
        loop
        playsInline
        style={videoStyle}
      />

      {muted && (
        <button onClick={handleUnmute} style={overlayStyle} aria-label="Unmute video">
          <div style={overlayInnerStyle}>
            <span style={soundIconStyle}>🔊</span>
            <span style={overlayLabelStyle}>{unmuteLabel}</span>
          </div>
        </button>
      )}
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const wrapperStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  borderRadius: '16px',
  overflow: 'hidden',
  background: '#0d0d0d',
  aspectRatio: '16 / 9',
};

const videoStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
};

const centreStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const spinnerStyle: React.CSSProperties = {
  width: '32px',
  height: '32px',
  border: '3px solid rgba(255,255,255,0.15)',
  borderTopColor: 'var(--accent-azure)',
  borderRadius: '50%',
  animation: 'spin 0.8s linear infinite',
};

const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(0,0,0,0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: 'none',
  cursor: 'pointer',
  transition: 'background 0.2s ease',
};

const overlayInnerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '10px',
};

const soundIconStyle: React.CSSProperties = {
  fontSize: '48px',
  lineHeight: 1,
  filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))',
};

const overlayLabelStyle: React.CSSProperties = {
  color: '#fff',
  fontSize: '16px',
  fontWeight: 700,
  fontFamily: "'Cabinet Grotesk', sans-serif",
  letterSpacing: '-0.01em',
  textShadow: '0 2px 8px rgba(0,0,0,0.5)',
};

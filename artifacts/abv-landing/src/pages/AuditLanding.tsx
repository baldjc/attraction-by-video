import React, { useState, useEffect } from 'react';
import { VideoPlayer } from '../components/VideoPlayer';
import { ChannelPicker, type ConfirmedChannel } from '../components/ChannelPicker';

interface FormData {
  name: string;
  email: string;
  phone: string;
  youtubeUrl: string;
  currentCommission: string;
  desiredCommission: string;
}

const baseInput: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  border: '1px solid #d1d5db',
  borderRadius: '8px',
  fontSize: '14px',
  background: '#fff',
  fontFamily: "'Satoshi', sans-serif",
  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  outline: 'none',
  boxSizing: 'border-box',
  color: '#1A1A1A',
};

const activeInput: React.CSSProperties = {
  border: '1px solid var(--accent-azure)',
  boxShadow: '0 0 0 3px rgba(61,195,255,0.12)',
};

export function AuditLanding() {
  const [formData, setFormData] = useState<FormData>({
    name: '', email: '', phone: '', youtubeUrl: '',
    currentCommission: '', desiredCommission: '',
  });
  const [confirmedChannel, setConfirmedChannel] = useState<ConfirmedChannel | null>(null);
  const [noChannel, setNoChannel] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Get Your Free Attraction Audit — Attraction by Video';
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Guard: must have a confirmed channel or no-channel checked
    if (!noChannel && !confirmedChannel) {
      setError("Please select your YouTube channel, or check \u201cI don\u2019t have a channel yet\u201d.");
      return;
    }
    setSubmitting(true);
    setError('');
    const params = new URLSearchParams(window.location.search);
    try {
      const res = await fetch(
        'https://services.leadconnectorhq.com/hooks/vEIiKAjpBkCDrabeDre7/webhook-trigger/09f67f89-b6c3-4d2f-a66b-36936c8aad46',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            youtube_channel_url: noChannel ? '' : (confirmedChannel?.canonicalUrl ?? formData.youtubeUrl),
            youtube_channel_id: noChannel ? '' : (confirmedChannel?.channelId ?? ''),
            youtube_channel_title: noChannel ? '' : (confirmedChannel?.title ?? ''),
            no_channel_yet: noChannel ? 'true' : 'false',
            Current_YouTube_Commission: formData.currentCommission,
            Desired_YouTube_Commission: formData.desiredCommission,
            utm_source: params.get('utm_source') || '',
            utm_medium: params.get('utm_medium') || '',
            utm_campaign: params.get('utm_campaign') || '',
          }),
        }
      );
      if (res.ok) { window.location.href = '/thank-you'; }
      else { setError('Something went wrong. Please try again.'); setSubmitting(false); }
    } catch { setError('Something went wrong. Please try again.'); setSubmitting(false); }
  };

  const fieldInput = (name: string): React.CSSProperties => ({
    ...baseInput, ...(focused === name ? activeInput : {}),
  });

  const fp = (name: string) => ({
    onFocus: () => setFocused(name),
    onBlur: () => setFocused(null),
    style: fieldInput(name),
  });

  return (
    <>
      <style>{`
        .audit-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 12px;
        }
        @media (max-width: 600px) {
          .audit-form-row { grid-template-columns: 1fr; }
        }

        /* ── Header: mobile stacks logo + eyebrow vertically ── */
        .audit-header {
          position: relative;
          display: flex;
          align-items: center;
        }
        .audit-header-eyebrow {
          position: absolute; left: 0; right: 0;
          text-align: center;
          font-family: 'Cabinet Grotesk', sans-serif;
          font-size: 13px; font-weight: 800;
          text-transform: uppercase; letter-spacing: 0.1em;
          color: #1A1A1A;
        }
        @media (max-width: 699px) {
          .audit-header {
            flex-direction: column;
            align-items: center;
            gap: 4px;
            padding: 8px 16px !important;
          }
          .audit-header-eyebrow {
            position: static;
            font-size: 10px;
            letter-spacing: 0.08em;
            text-align: center;
          }
        }

        /* ── Video band: cap height on desktop, full-bleed on mobile ── */
        .audit-video-band {
          max-height: 38vh;
          overflow: hidden;
        }
        .audit-video-wrap {
          height: calc(38vh - 32px);
          width: auto;
          aspect-ratio: 16 / 9;
          margin: 0 auto;
          max-width: 100%;
        }
        @media (max-width: 699px) {
          .audit-video-band {
            max-height: none;
            overflow: visible;
            padding: 0 !important;
          }
          .audit-video-wrap {
            height: auto;
            width: 100%;
          }
        }

        /* ── Layout: mobile = stack, desktop = flex row ── */
        .audit-grid {
          display: flex;
          flex-direction: column;
          gap: clamp(16px, 2.5vw, 32px);
        }
        .audit-left  { display: flex; flex-direction: column; gap: 10px; }
        .audit-proof { /* natural height on mobile */ }

        @media (min-width: 700px) {
          .audit-grid {
            flex-direction: row;
            align-items: stretch;
            gap: clamp(16px, 2.5vw, 40px);
          }
          .audit-left  { flex: 1; }
          .audit-form  { flex: 1; display: flex; flex-direction: column; }
          .audit-proof { flex: 1; display: flex; flex-direction: column; }
        }

        /* ── No-scroll desktop layout — only on tall screens ── */
        @media (min-width: 900px) and (min-height: 760px) {
          .audit-page {
            height: 100dvh !important;
            min-height: 0 !important;
            overflow: hidden;
          }
          /* Video band expands to fill all spare space */
          .audit-video-band {
            flex: 1 !important;
            max-height: none !important;
            min-height: 0 !important;
            padding: 16px 24px !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
          }
          /* Video wrapper: sized by height, width follows 16:9 */
          .audit-video-wrap {
            height: 100% !important;
            width: auto !important;
            aspect-ratio: 16 / 9 !important;
            max-width: 100% !important;
            margin: 0 auto;
          }
          /* Content sits at natural height below the video */
          .audit-content {
            flex: 0 0 auto !important;
            overflow: visible !important;
            padding-top: clamp(10px, 1.5vh, 20px) !important;
            padding-bottom: clamp(10px, 1.5vh, 20px) !important;
          }
        }
      `}</style>

      <div className="audit-page" style={{
        background: 'var(--bg-primary)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Logo bar */}
        <div className="audit-header" style={{
          padding: '10px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-primary)',
          flexShrink: 0,
        }}>
          <img src="/images/abv-wordmark.png" alt="Attraction by Video" style={{ height: '34px', width: 'auto', flexShrink: 0, position: 'relative', zIndex: 1 }} />
          <span className="audit-header-eyebrow">
            A free YouTube channel audit for real estate agents
          </span>
        </div>

        {/* Video — full width below logo */}
        <div className="audit-video-band" style={{ background: '#0d0d0d', padding: '16px 24px' }}>
          <div className="audit-video-wrap" style={{ maxWidth: '560px', margin: '0 auto', width: '100%' }}>
            <VideoPlayer slot="audit" unmuteLabel="Click to hear Jared" />
          </div>
        </div>

        {/* Main content */}
        <div className="audit-content" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 24px 40px',
        }}>
          <div className="audit-grid" style={{ width: '100%', maxWidth: '1040px' }}>

            {/* LEFT COLUMN: copy + proof */}
            <div className="audit-left">

              {/* COPY — headline + subhead */}
              <div className="audit-copy">
                <h1 style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontWeight: 900,
                  fontSize: 'clamp(22px, 2.6vw, 36px)',
                  lineHeight: 1.1,
                  letterSpacing: '-0.025em',
                  color: 'var(--text-primary)',
                  marginBottom: '14px',
                }}>
                  Find out exactly what's{' '}
                  <span style={{ color: 'var(--accent-crimson)' }}>stopping</span>
                  {' '}your YouTube channel from{' '}
                  <span style={{ color: 'var(--accent-azure)' }}>bringing you leads.</span>
                </h1>

                <p style={{
                  fontSize: '14px', color: 'var(--text-secondary)',
                  lineHeight: 1.65, marginBottom: '4px',
                }}>
                  We score your channel against the 16 principles that turn views into real estate
                  clients, then send you a personalised report within 48 hours. No call required.
                </p>
              </div>

              {/* PROOF — mini before/after */}
              <div className="audit-proof">
                <div style={{
                  background: 'var(--bg-dark)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.07)',
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                }}>
                  {/* Label row */}
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr',
                    borderBottom: '1px solid rgba(255,255,255,0.07)',
                  }}>
                    <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-crimson)', flexShrink: 0 }} />
                      <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--accent-crimson)' }}>Without a system</span>
                    </div>
                    <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-azure)', flexShrink: 0 }} />
                      <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--accent-azure)' }}>With the system</span>
                    </div>
                  </div>

                  {/* Numbers row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                    <div style={{ padding: '16px 16px 12px', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 900, fontSize: 'clamp(22px, 3vw, 32px)', color: 'rgba(255,255,255,0.5)', lineHeight: 1, letterSpacing: '-0.02em' }}>23,200</div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', marginTop: '4px' }}>views in 2017</div>
                    </div>
                    <div style={{ padding: '16px 16px 12px' }}>
                      <div style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 900, fontSize: 'clamp(22px, 3vw, 32px)', color: '#fff', lineHeight: 1, letterSpacing: '-0.02em' }}>821,429</div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', marginTop: '4px' }}>views · past 365 days</div>
                    </div>
                  </div>

                  {/* Result badges */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ padding: '12px 16px', borderRight: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>💰 Volume sold</div>
                      <div style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 800, fontSize: '16px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.1 }}>$0</div>
                      <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.35)', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>from YouTube · 2017</div>
                    </div>
                    <div style={{ padding: '12px 16px', background: 'rgba(61,195,255,0.06)' }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(61,195,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>💰 Volume sold</div>
                      <div style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 800, fontSize: '16px', color: '#fff', lineHeight: 1.1 }}>$44M</div>
                      <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.35)', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>from YouTube only · 2025</div>
                    </div>
                  </div>

                  {/* Footer callout */}
                  <div style={{
                    marginTop: 'auto',
                    padding: '10px 16px',
                    borderTop: '1px solid rgba(255,255,255,0.07)',
                    background: 'rgba(255,255,255,0.02)',
                    textAlign: 'center',
                    fontSize: '11px',
                    color: 'rgba(255,255,255,0.3)',
                    lineHeight: 1.4,
                  }}>
                    Jared's Results with the <span style={{ color: 'var(--accent-azure)' }}>Attraction System</span>
                  </div>
                </div>
              </div>

            </div>{/* end audit-left */}

            {/* FORM */}
            <div className="audit-form">
              <div style={{
                background: '#fff',
                border: '1px solid var(--border)',
                borderRadius: '18px',
                padding: 'clamp(16px, 2vh, 24px)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
                flex: 1,
              }}>
                <p style={{
                  fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 'clamp(10px, 1.5vh, 16px)',
                }}>
                  Tell us where to send your audit. Takes seconds.
                </p>

                <form onSubmit={handleSubmit}>
                  {/* Row 1: Name + Email — Fix 2: uses .audit-form-row class */}
                  <div className="audit-form-row">
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
                        Full Name <span style={{ color: '#ff0033' }}>*</span>
                      </label>
                      {/* Fix 4: plain text input, nothing inside */}
                      <input type="text" name="name" required value={formData.name} onChange={handleChange} {...fp('name')} />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
                        Email <span style={{ color: '#ff0033' }}>*</span>
                      </label>
                      <input type="email" name="email" required value={formData.email} onChange={handleChange} {...fp('email')} />
                    </div>
                  </div>

                  {/* Row 2: Phone */}
                  <div className="audit-form-row" style={{ marginBottom: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
                        Mobile Phone <span style={{ color: '#ff0033' }}>*</span>
                      </label>
                      <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} {...fp('phone')} />
                    </div>
                  </div>

                  {/* Row 3: Channel Picker — full width */}
                  <div style={{ marginBottom: '12px' }}>
                    <ChannelPicker
                      onConfirm={setConfirmedChannel}
                      onNoChannel={setNoChannel}
                      baseInput={baseInput}
                      activeInput={activeInput}
                    />
                  </div>

                  {error && (
                    <div style={{
                      marginBottom: '12px', padding: '10px 14px',
                      background: 'rgba(255,0,51,0.06)', border: '1px solid rgba(255,0,51,0.2)',
                      borderRadius: '8px', fontSize: '13px', color: 'var(--accent-crimson)',
                    }}>{error}</div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      width: '100%', padding: '14px',
                      background: submitting ? '#666' : '#1A1A1A',
                      color: '#fff', borderRadius: '8px',
                      fontSize: '15px', fontWeight: 600, border: 'none',
                      cursor: submitting ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      fontFamily: "'Satoshi', sans-serif",
                    }}
                    onMouseOver={(e) => { if (!submitting) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; } }}
                    onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    {submitting ? 'Submitting...' : 'Send Me My Free Audit'}
                  </button>
                </form>
              </div>

            </div>

            {/* PROOF — mini before/after */}

          </div>
        </div>
      </div>
    </>
  );
}

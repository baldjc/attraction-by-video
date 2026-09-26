import React, { useState, useEffect } from 'react';
import { VideoPlayer } from '../components/VideoPlayer';
import { ChannelPicker, type ConfirmedChannel } from '../components/ChannelPicker';
import { ExpText } from '../components/ExpText';
import { getTrackingPayload, identifyLead, waitForConversion } from '../lib/tracking';
import { trackPixel } from '../lib/pixel';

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

const GCI_OPTIONS = [
  { value: '', label: 'Select…' },
  { value: 'under-50k', label: 'Under $50K' },
  { value: '50k-100k', label: '$50K – $100K' },
  { value: '100k-250k', label: '$100K – $250K' },
  { value: '250k-500k', label: '$250K – $500K' },
  { value: '500k-1m', label: '$500K – $1M' },
  { value: 'over-1m', label: 'Over $1M' },
];

export function AuditLanding() {
  const [step, setStep] = useState<1 | 2>(1);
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
    document.title = 'Get Your Free 16-Point Attraction Audit — Attraction by Video';
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noChannel && !confirmedChannel) {
      setError("Please select your YouTube channel, or check \u201cI don\u2019t have a channel yet\u201d.");
      return;
    }
    setError('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const tracking = getTrackingPayload();
      identifyLead({ email: formData.email, phone: formData.phone, name: formData.name, eventId: tracking.abv_event_id });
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
            ...tracking,
          }),
        }
      );
      if (res.ok) {
        trackPixel('Lead', { content_name: 'audit-page' }, tracking.abv_event_id);
        trackPixel('SubmitApplication', { content_name: 'audit-page' }, tracking.abv_event_id + '-sa');
        await waitForConversion();
        window.location.href = '/thank-you';
      }
      else { setError('Something went wrong. Please try again.'); setSubmitting(false); }
    } catch { setError('Something went wrong. Please try again.'); setSubmitting(false); }
  };

  const fp = (name: string) => ({
    onFocus: () => setFocused(name),
    onBlur: () => setFocused(null),
    style: { ...baseInput, ...(focused === name ? activeInput : {}) },
  });

  const selectStyle = (name: string): React.CSSProperties => ({
    ...baseInput,
    appearance: 'none' as const,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236b7280' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 14px center',
    paddingRight: '38px',
    ...(focused === name ? activeInput : {}),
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

        /* ── Header ── */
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

        /* ── Video band ── */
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

        /* ── Layout ── */
        .audit-grid {
          display: flex;
          flex-direction: column;
          gap: clamp(16px, 2.5vw, 32px);
        }
        .audit-left  { display: flex; flex-direction: column; gap: 14px; }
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

        /* ── No-scroll desktop layout ── */
        @media (min-width: 900px) and (min-height: 760px) {
          .audit-page {
            height: 100dvh !important;
            min-height: 0 !important;
            overflow: hidden;
          }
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
          .audit-video-wrap {
            height: 100% !important;
            width: auto !important;
            aspect-ratio: 16 / 9 !important;
            max-width: 100% !important;
            margin: 0 auto;
          }
          .audit-content {
            flex: 0 0 auto !important;
            overflow: visible !important;
            padding-top: clamp(10px, 1.5vh, 20px) !important;
            padding-bottom: clamp(10px, 1.5vh, 20px) !important;
          }
        }

        /* ── Progress bar ── */
        .audit-progress-track {
          height: 3px;
          background: #e5e7eb;
          border-radius: 99px;
          overflow: hidden;
          margin-bottom: 12px;
        }
        .audit-progress-fill {
          height: 100%;
          background: #1A1A1A;
          border-radius: 99px;
          transition: width 0.35s ease;
        }

        /* ── Bullet list ── */
        .audit-bullets {
          list-style: none;
          padding: 0; margin: 0;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .audit-bullets li {
          display: flex;
          gap: 9px;
          font-size: 13px;
          color: var(--text-secondary);
          line-height: 1.5;
        }
        .audit-bullets li::before {
          content: '✓';
          color: var(--accent-azure);
          font-weight: 700;
          flex-shrink: 0;
          margin-top: 1px;
        }
      `}</style>

      <div className="audit-page" style={{
        background: 'var(--bg-primary)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* A. Top bar */}
        <div className="audit-header" data-section="header" style={{
          padding: '10px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-primary)',
          flexShrink: 0,
        }}>
          <img src="/images/abv-wordmark.png" alt="Attraction by Video" style={{ height: '34px', width: 'auto', flexShrink: 0, position: 'relative', zIndex: 1 }} />
          <span className="audit-header-eyebrow">
            FREE 16‑POINT YOUTUBE CHANNEL AUDIT FOR REALTORS (US &amp; CANADA)
          </span>
        </div>

        {/* Video */}
        <div className="audit-video-band" data-section="audit-vsl" style={{ background: '#0d0d0d', padding: '16px 24px' }}>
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

            {/* B. LEFT COLUMN: copy + proof */}
            <div className="audit-left">

              {/* Copy */}
              <div className="audit-copy" data-section="audit-copy">
                {/* Eyebrow */}
                <ExpText slot="audit-eyebrow" as="p" style={{
                  fontSize: '12px', fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.1em',
                  color: 'var(--accent-azure)',
                  marginBottom: '10px',
                }}>
                  For real estate agents posting on YouTube
                </ExpText>

                {/* Headline */}
                <ExpText slot="audit-headline" as="h1" style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontWeight: 900,
                  fontSize: 'clamp(20px, 2.4vw, 34px)',
                  lineHeight: 1.12,
                  letterSpacing: '-0.025em',
                  color: 'var(--text-primary)',
                  marginBottom: '14px',
                }}>
                  Realtors who've posted 20+ YouTube videos and got 0 clients:{' '}
                  <span style={{ color: 'var(--accent-crimson)' }}>this free audit shows you exactly why.</span>
                </ExpText>

                {/* Sub-headline */}
                <ExpText slot="audit-subhead" as="p" style={{
                  fontSize: '14px', color: 'var(--text-secondary)',
                  lineHeight: 1.65, marginBottom: '12px',
                }}>
                  I'll personally score your channel against 16 proven principles and send you a personalized report in 48 hours showing:
                </ExpText>

                {/* Bullets */}
                <ul className="audit-bullets">
                  <li>why it isn't bringing you clients yet</li>
                  <li>the 3 videos to publish in the next 30 days to add 1–2 extra deals</li>
                  <li>what to stop doing so you're not wasting your next uploads</li>
                </ul>
              </div>

              {/* Proof panel */}
              <div className="audit-proof" data-section="audit-proof">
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
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-crimson)', flexShrink: 0 }} />
                      <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--accent-crimson)' }}>Before the Attraction System</span>
                    </div>
                    <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-azure)', flexShrink: 0 }} />
                      <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--accent-azure)' }}>After the Attraction System</span>
                    </div>
                  </div>

                  {/* Numbers row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                    <div style={{ padding: '16px 16px 12px', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 900, fontSize: 'clamp(20px, 2.6vw, 30px)', color: 'rgba(255,255,255,0.5)', lineHeight: 1, letterSpacing: '-0.02em' }}>23,200</div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>views (2017)</div>
                    </div>
                    <div style={{ padding: '16px 16px 12px' }}>
                      <div style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 900, fontSize: 'clamp(20px, 2.6vw, 30px)', color: '#fff', lineHeight: 1, letterSpacing: '-0.02em' }}>821,429</div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', marginTop: '4px' }}>views (last 365 days)</div>
                    </div>
                  </div>

                  {/* Sales row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ padding: '12px 16px', borderRight: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>Sales from YouTube</div>
                      <div style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 800, fontSize: '18px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.1 }}>$0</div>
                    </div>
                    <div style={{ padding: '12px 16px', background: 'rgba(61,195,255,0.06)' }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(61,195,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>Sales from YouTube</div>
                      <div style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 800, fontSize: '18px', color: '#fff', lineHeight: 1.1 }}>$44M</div>
                      <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>YouTube only · 2025</div>
                    </div>
                  </div>
                </div>

                {/* Caption below card */}
                <p style={{
                  marginTop: '10px',
                  fontSize: '11px',
                  color: 'rgba(0,0,0,0.35)',
                  lineHeight: 1.5,
                  textAlign: 'center',
                }}>
                  Same market. Same broker. Different system. Your audit shows you this system applied to your channel.
                </p>
              </div>

            </div>{/* end audit-left */}

            {/* C. FORM */}
            <div className="audit-form" data-section="audit-form">
              <div style={{
                background: '#fff',
                border: '1px solid var(--border)',
                borderRadius: '18px',
                padding: 'clamp(16px, 2vh, 24px)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
                flex: 1,
              }}>

                {/* Progress bar */}
                <div style={{ marginBottom: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      Step {step} of 2: {step === 1 ? 'Contact info' : 'Personalize your audit'}
                    </span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{step === 1 ? '50%' : '100%'}</span>
                  </div>
                  <div className="audit-progress-track">
                    <div className="audit-progress-fill" style={{ width: step === 1 ? '50%' : '100%' }} />
                  </div>
                </div>

                {/* Form title */}
                <p style={{
                  fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  marginBottom: 'clamp(10px, 1.5vh, 16px)',
                }}>
                  Tell me where to send your audit. Takes about 60 seconds.
                </p>

                {/* ── STEP 1 ── */}
                {step === 1 && (
                  <form data-form="audit-page" onSubmit={handleStep1Continue}>
                    <div className="audit-form-row">
                      <div>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
                          Full Name <span style={{ color: '#ff0033' }}>*</span>
                        </label>
                        <input type="text" name="name" required value={formData.name} onChange={handleChange} {...fp('name')} />
                      </div>
                      <div>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
                          Email <span style={{ color: '#ff0033' }}>*</span>
                        </label>
                        <input type="email" name="email" required value={formData.email} onChange={handleChange} {...fp('email')} />
                      </div>
                    </div>

                    <div className="audit-form-row" style={{ marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
                          Mobile Phone <span style={{ color: '#ff0033' }}>*</span>
                        </label>
                        <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} {...fp('phone')} />
                      </div>
                    </div>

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
                      style={{
                        width: '100%', padding: '14px',
                        background: '#1A1A1A',
                        color: '#fff', borderRadius: '8px',
                        fontSize: '15px', fontWeight: 600, border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        fontFamily: "'Satoshi', sans-serif",
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; }}
                      onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      Continue – Personalize My Audit →
                    </button>

                    <p style={{
                      fontSize: '11px', color: '#9ca3af',
                      lineHeight: 1.55, textAlign: 'center',
                      marginTop: '10px',
                    }}>
                      No sales call required. You’ll get your written audit within 48 hours. If you want help fixing it, you can book a 15‑minute walkthrough after you see your results.
                    </p>
                  </form>
                )}

                {/* ── STEP 2 ── */}
                {step === 2 && (
                  <form data-form="audit-page" onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
                        Roughly how much GCI did you earn in the last 12 months?
                      </label>
                      <select
                        name="currentCommission"
                        required
                        value={formData.currentCommission}
                        onChange={handleChange}
                        onFocus={() => setFocused('currentCommission')}
                        onBlur={() => setFocused(null)}
                        style={selectStyle('currentCommission')}
                      >
                        {GCI_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A1A', display: 'block', marginBottom: '5px' }}>
                        What GCI are you aiming for in the next 12 months?
                      </label>
                      <select
                        name="desiredCommission"
                        required
                        value={formData.desiredCommission}
                        onChange={handleChange}
                        onFocus={() => setFocused('desiredCommission')}
                        onBlur={() => setFocused(null)}
                        style={selectStyle('desiredCommission')}
                      >
                        {GCI_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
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
                        marginBottom: '8px',
                      }}
                      onMouseOver={(e) => { if (!submitting) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; } }}
                      onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      {submitting ? 'Sending…' : <ExpText slot="audit-button">Send Me My Free 16‑Point Audit</ExpText>}
                    </button>

                    {/* Trust copy */}
                    <p style={{
                      fontSize: '11px', color: '#9ca3af',
                      lineHeight: 1.55, textAlign: 'center',
                      marginBottom: '12px',
                    }}>
                      I’ll use this to tailor the 3 videos I recommend. Be honest so the plan actually fits.
                    </p>

                    <button
                      type="button"
                      onClick={() => { setStep(1); setError(''); }}
                      style={{
                        width: '100%', padding: '8px',
                        background: 'transparent', color: '#9ca3af',
                        border: 'none', fontSize: '12px',
                        cursor: 'pointer', fontFamily: "'Satoshi', sans-serif",
                      }}
                    >
                      ← Back
                    </button>
                  </form>
                )}

              </div>
            </div>

          </div>
        </div>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '6px 24px', margin: 0 }}>
          We use cookies to understand how this site is used and to measure our ads. See our <a href="/privacy" style={{ color: 'inherit', textDecoration: 'underline' }}>Privacy Policy</a>.
        </p>
      </div>
    </>
  );
}

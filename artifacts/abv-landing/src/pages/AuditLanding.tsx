import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type InvalidEvent } from 'react';
import { ExpText } from '../components/ExpText';
import { getTrackingPayload, identifyLead, waitForConversion } from '../lib/tracking';
import { trackPixel } from '../lib/pixel';
import './AuditLanding.css';

const WEBHOOK = 'https://services.leadconnectorhq.com/hooks/vEIiKAjpBkCDrabeDre7/webhook-trigger/09f67f89-b6c3-4d2f-a66b-36936c8aad46';
const ASSET = '/images/audit-v2/';

type Field = 'full_name' | 'email' | 'youtube_channel' | 'phone';
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;
type VideoConfig = { audit?: string | null };

const initialValues: Values = { full_name: '', email: '', youtube_channel: '', phone: '' };
const fieldNames: Record<Field, string> = {
  full_name: 'Enter your first and last name.',
  email: 'Enter a valid email address.',
  youtube_channel: 'Enter a YouTube URL or @handle, or select No channel yet.',
  phone: 'Enter your mobile phone number.',
};

function splitFullName(value: string) {
  const fullName = value.trim().replace(/\s+/g, ' ');
  const [firstName, ...lastParts] = fullName.split(' ');
  return { fullName, firstName, lastName: lastParts.join(' ') };
}

function isChannel(value: string) {
  const trimmed = value.trim();
  if (/^@[\w.-]+$/.test(trimmed)) return true;
  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    return /(^|\.)youtube\.com$/i.test(url.hostname)
      && /^\/(?:@[\w.-]+|channel\/[\w-]+|c\/[\w.-]+|user\/[\w.-]+)(?:\/(?:videos|featured|shorts|streams|about))?\/?$/.test(url.pathname);
  } catch { return false; }
}

function canonicalChannel(value: string) {
  const channel = value.trim();
  return channel.startsWith('@') ? `https://www.youtube.com/${channel}` : /^https?:\/\//i.test(channel) ? channel : `https://${channel}`;
}

let hlsLoader: Promise<void> | undefined;
function loadHls() {
  if (!hlsLoader) hlsLoader = new Promise<void>((resolve, reject) => {
    const Hls = (window as Window & { Hls?: unknown }).Hls;
    if (Hls) { resolve(); return; }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/hls.js/latest/hls.min.js';
    script.onload = () => resolve();
    script.onerror = () => { hlsLoader = undefined; reject(new Error('Video player unavailable.')); };
    document.head.appendChild(script);
  });
  return hlsLoader;
}

function AuditVideo() {
  const [url, setUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'playing' | 'error' | 'missing'>('loading');
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<{ destroy: () => void } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/public/video-config')
      .then(response => { if (!response.ok) throw new Error('Video config unavailable'); return response.json() as Promise<VideoConfig>; })
      .then(config => { if (active) { setUrl(config.audit || null); setStatus(config.audit ? 'ready' : 'missing'); } })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, []);

  const isEmbed = !!url && !/\.m3u8(?:[?#]|$)|\.mp4(?:[?#]|$)/i.test(url);
  useEffect(() => {
    if (status !== 'playing' || !url || isEmbed || !videoRef.current) return;
    const video = videoRef.current;
    let active = true;
    if (/\.m3u8(?:[?#]|$)/i.test(url) && !video.canPlayType('application/vnd.apple.mpegurl')) {
      loadHls().then(() => {
        if (!active) return;
        const Hls = (window as Window & { Hls?: {
          new (): { loadSource: (url: string) => void; attachMedia: (video: HTMLVideoElement) => void; on: (event: string, cb: () => void) => void; destroy: () => void };
          isSupported: () => boolean;
          Events: { MANIFEST_PARSED: string };
        } }).Hls;
        if (!Hls?.isSupported()) { setStatus('error'); return; }
        const hls = new Hls();
        hlsRef.current = hls;
        hls.loadSource(url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => { if (active) video.play().catch(() => { /* Native controls remain available. */ }); });
      }).catch(() => { if (active) setStatus('error'); });
    } else {
      video.src = url;
      video.play().catch(() => { /* Native controls remain available. */ });
    }
    return () => { active = false; hlsRef.current?.destroy(); hlsRef.current = null; };
  }, [status, url, isEmbed]);

  return (
    <div className="audit-video" data-video="audit-vsl">
      {status === 'loading' && <div className="audit-video-status" aria-label="Loading video" />}
      {status === 'missing' && <div className="audit-video-status">Video is currently unavailable.</div>}
      {status === 'error' && <div className="audit-video-status"><div>Video could not be loaded.<br /><button type="button" className="audit-video-retry" onClick={() => window.location.reload()} data-testid="button-retry-video">Retry</button></div></div>}
      {url && status === 'ready' && (
        <>
          <img className="audit-video-poster" src={`${ASSET}jared-audit-poster.jpg`} alt="" loading="lazy" decoding="async" />
          <button type="button" className="audit-video-play" onClick={() => setStatus('playing')} aria-label="Play message from Jared" data-testid="button-play-audit-video">
            <span className="audit-video-play-mark" aria-hidden="true">▶</span>
            <span className="audit-video-label" aria-hidden="true">Message from Jared</span>
          </button>
        </>
      )}
      {url && status === 'playing' && (isEmbed
        ? <iframe title="Jared's audit video" src={`${url}${url.includes('?') ? '&' : '?'}autoplay=1`} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        : <video ref={videoRef} controls playsInline preload="none" aria-label="Jared's audit video" />)}
    </div>
  );
}

const testimonials = [
  {
    name: 'Paul Wolfert', time: 'Yesterday at 10:07 AM', avatar: 'testi-paul.png',
    message: "If this continues the way I think it will, it'll change my life. Up to about 200 leads in a couple of weeks.",
    reaction: '🙌 22',
  },
  {
    name: 'Julie Roth', time: 'Yesterday at 2:48 PM', avatar: 'testi-julie.png',
    message: '…after consistently posting to YouTube my page has finally started to really takeoff with Quality leads! I have now closed over $1 million in sales volume from Youtube… the clients came in and already knew, liked, and trusted me. I currently have three active clients from Youtube.',
    reaction: '❤️ 14',
  },
  {
    name: 'Brian Block', time: '2 days ago at 8:56 AM', avatar: 'testi-brian.png',
    message: 'Top 2 videos are the newest edited videos since joining here. Huge difference!\nPlanning to film more this Thursday morning.',
    reaction: '🔥 9', image: 'testi-brian-analytics.png',
  },
];

export function AuditLanding() {
  const [values, setValues] = useState<Values>(initialValues);
  const [noChannel, setNoChannel] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fullNameRef = useRef<HTMLInputElement>(null);

  useEffect(() => { document.title = 'Free 16-Point YouTube Audit — Attraction by Video'; }, []);

  function validate(name: Field, value: string): string {
    if (name === 'youtube_channel' && noChannel) return '';
    if (!value.trim()) return fieldNames[name];
    if (name === 'full_name' && !splitFullName(value).lastName) return fieldNames.full_name;
    if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return fieldNames.email;
    if (name === 'youtube_channel' && !isChannel(value)) return fieldNames.youtube_channel;
    if (name === 'phone' && value.replace(/\D/g, '').length < 10) return fieldNames.phone;
    return '';
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const field = event.target.name as Field;
    const value = event.target.value;
    setValues(previous => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors(previous => ({ ...previous, [field]: validate(field, value) }));
  }

  function onInvalid(event: InvalidEvent<HTMLInputElement>) {
    event.preventDefault();
    const field = event.currentTarget.name as Field;
    setErrors(previous => ({ ...previous, [field]: fieldNames[field] }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const nextErrors: Errors = {};
    (Object.keys(values) as Field[]).forEach(field => {
      const error = validate(field, values[field]);
      if (error) nextErrors[field] = error;
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(nextErrors)[0];
      document.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const tracking = getTrackingPayload();
      const channel = noChannel ? '' : values.youtube_channel.trim();
      const { fullName, firstName, lastName } = splitFullName(values.full_name);
      identifyLead({ email: values.email.trim(), phone: values.phone.trim(), name: fullName, eventId: tracking.abv_event_id });
      const response = await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...tracking,
          name: fullName,
          first_name: firstName,
          last_name: lastName,
          email: values.email.trim(),
          phone: values.phone.trim(),
          youtube_channel: channel,
          youtube_channel_url: channel ? canonicalChannel(channel) : '',
          dont_have_a_youtube_channel: noChannel ? 'Yes' : '',
          no_youtube_channel: noChannel ? 'Yes' : '',
          no_channel_yet: noChannel ? 'true' : 'false',
          tags: 'attraction-audit-request',
          page: 'attraction-audit-v2',
        }),
      });
      if (!response.ok) throw new Error('Submission failed');
      trackPixel('Lead', { content_name: 'audit-page' }, tracking.abv_event_id);
      trackPixel('SubmitApplication', { content_name: 'audit-page' }, tracking.abv_event_id + '-sa');
      await waitForConversion();
      window.location.href = '/thank-you';
    } catch {
      setSubmitError('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  function backToForm() {
    document.getElementById('audit-form')?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => fullNameRef.current?.focus({ preventScroll: true }), 300);
  }

  return (
    <main className="audit-v2">
      <header className="audit-topbar" data-section="header">
        <img className="audit-logo" src={`${ASSET}logo-lockup-ink.png`} alt="Attraction by Video" />
        <span className="audit-topbar-note">FREE FOR REALTORS · US &amp; CANADA</span>
      </header>

      <section className="audit-hero" id="audit-form" data-section="audit-form">
        <div className="audit-hero-card">
          <div className="audit-intro">
            <ExpText slot="audit-eyebrow" as="span" className="audit-eyebrow">FREE 16-POINT YOUTUBE AUDIT</ExpText>
            <ExpText slot="audit-headline" as="h1" className="audit-title">20+ Videos. Zero <span className="accent">Clients</span>. Here's why.</ExpText>
            <ExpText slot="audit-subhead" as="p" className="audit-subhead">
              <span className="audit-desktop-copy">Drop your channel link. I'll score it against 16 rules and send you a written report with exactly what to fix in the next 30 days.</span>
              <span className="audit-mobile-copy">Drop your channel link. I'll score it on 16 rules and send a written report in 48 hours.</span>
            </ExpText>
          </div>
          <form className="audit-fields" data-form="audit-page" onSubmit={onSubmit} noValidate={false}>
            {(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const).map(key =>
              <input key={key} type="hidden" name={key} value={new URLSearchParams(window.location.search).get(key) || ''} readOnly />
            )}
            <input type="hidden" name="page" value="attraction-audit-v2" readOnly />
            <div className="audit-form-grid">
              <div className="audit-field">
                <label className="audit-label" htmlFor="audit-full-name">Full name</label>
                <input ref={fullNameRef} id="audit-full-name" name="full_name" type="text" autoComplete="name" required className="audit-input" value={values.full_name} onChange={onChange} onInvalid={onInvalid} onBlur={() => setErrors(previous => ({ ...previous, full_name: validate('full_name', values.full_name) }))} aria-invalid={!!errors.full_name} aria-describedby={errors.full_name ? 'audit-full-name-error' : undefined} data-testid="input-full-name" />
                {errors.full_name && <p id="audit-full-name-error" className="audit-error" role="alert">{errors.full_name}</p>}
              </div>
              <div className="audit-field">
                <label className="audit-label" htmlFor="audit-email">Email</label>
                <input id="audit-email" name="email" type="email" autoComplete="email" required className="audit-input" value={values.email} onChange={onChange} onInvalid={onInvalid} onBlur={() => setErrors(previous => ({ ...previous, email: validate('email', values.email) }))} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'audit-email-error' : undefined} data-testid="input-email" />
                {errors.email && <p id="audit-email-error" className="audit-error" role="alert">{errors.email}</p>}
              </div>
              <div className="audit-field audit-field-full">
                <div className="audit-label-row">
                  <label className="audit-label" htmlFor="audit-channel">Your YouTube channel</label>
                   <label className="audit-no-channel audit-no-channel-mobile"><input type="checkbox" name="dont_have_a_youtube_channel" value="Yes" checked={noChannel} onChange={event => { setNoChannel(event.target.checked); setErrors(previous => ({ ...previous, youtube_channel: '' })); }} data-testid="checkbox-no-channel-mobile" />No channel yet</label>
                </div>
                <input id="audit-channel" name="youtube_channel" type="text" placeholder="youtube.com/@yourchannel" required={!noChannel} disabled={noChannel} className="audit-input" value={values.youtube_channel} onChange={onChange} onInvalid={onInvalid} onBlur={() => setErrors(previous => ({ ...previous, youtube_channel: validate('youtube_channel', values.youtube_channel) }))} aria-invalid={!!errors.youtube_channel} aria-describedby={errors.youtube_channel ? 'audit-channel-error' : undefined} data-testid="input-youtube-channel" />
                {errors.youtube_channel && <p id="audit-channel-error" className="audit-error" role="alert">{errors.youtube_channel}</p>}
                 <label className="audit-no-channel audit-no-channel-desktop"><input type="checkbox" name="dont_have_a_youtube_channel" value="Yes" checked={noChannel} onChange={event => { setNoChannel(event.target.checked); setErrors(previous => ({ ...previous, youtube_channel: '' })); }} data-testid="checkbox-no-channel-desktop" />I don't have a YouTube channel yet</label>
              </div>
              <div className="audit-field audit-field-full">
                <label className="audit-label" htmlFor="audit-phone">Mobile phone <span className="audit-label-hint audit-phone-desktop">(so I can text you the link to the report)</span></label>
                <input id="audit-phone" name="phone" type="tel" autoComplete="tel" placeholder="(403) 555-0123" required className="audit-input" value={values.phone} onChange={onChange} onInvalid={onInvalid} onBlur={() => setErrors(previous => ({ ...previous, phone: validate('phone', values.phone) }))} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'audit-phone-error' : undefined} data-testid="input-phone" />
                {errors.phone && <p id="audit-phone-error" className="audit-error" role="alert">{errors.phone}</p>}
                <p className="audit-phone-mobile">Required so I can text you your audit link.</p>
              </div>
            </div>
            <button className="audit-submit" type="submit" disabled={submitting} data-testid="button-submit-audit">{submitting ? 'Sending…' : <ExpText slot="audit-button">Send me my audit →</ExpText>}</button>
            {submitError && <p className="audit-error" role="alert" data-testid="error-audit-submit">{submitError}</p>}
            <p className="audit-reassurance">No sales call. No newsletter pitch. Just your report.</p>
          </form>
          <ul className="audit-proof-list">
            <li>Built a channel that's produced $293M+ in sales from YouTube.</li>
            <li>Channel has generated weekly inbound transactions since 2020.</li>
            <li>One video produced 210 leads (name, phone, email, address) in 2 days.</li>
          </ul>
        </div>
      </section>

      <section className="audit-testimonials" data-section="testimonials">
        <h2 className="audit-section-title">What the system did for <span className="accent">them</span>.</h2>
        <div className="audit-testimonial-grid">
          {testimonials.map(person => <article className="audit-message" key={person.name}>
            <div className="audit-message-header">
              <img className="audit-message-avatar" src={`${ASSET}${person.avatar}`} alt="" loading="lazy" />
              <div><p className="audit-message-name">{person.name}</p><p className="audit-message-time">{person.time}</p></div>
            </div>
            <p className="audit-message-body" style={{ whiteSpace: 'pre-line' }}>{person.message}</p>
            {person.image && <img className="audit-message-image" src={`${ASSET}${person.image}`} alt="Brian's YouTube Studio analytics" loading="lazy" />}
            <span className="audit-reaction">{person.reaction}</span>
          </article>)}
        </div>
      </section>

      <section className="audit-dark" data-section="video-proof">
        <div className="audit-dark-inner">
          <AuditVideo />
          <div className="audit-stat-grid">
            <article className="audit-stat"><div className="audit-stat-heading"><span className="audit-stat-dot" />MY CHANNEL IN 2017</div><div className="audit-stat-values"><div><div className="audit-stat-number">23,200</div><p className="audit-stat-label">Views that year</p></div><div><div className="audit-stat-number">$0</div><p className="audit-stat-label">Sales from YouTube</p></div></div></article>
            <article className="audit-stat audit-stat-today"><div className="audit-stat-heading"><span className="audit-stat-dot" />MY CHANNEL TODAY</div><div className="audit-stat-values"><div><div className="audit-stat-number">821,429</div><p className="audit-stat-label">Views · last 365 days</p></div><div><div className="audit-stat-number">$44M</div><p className="audit-stat-label">Sales from YouTube · 2025</p></div></div></article>
          </div>
        </div>
      </section>

      <section className="audit-included" data-section="included"><div className="audit-included-inner">
        <h2 className="audit-section-title">What's in your Attraction <span className="accent">Audit</span></h2>
        <div className="audit-included-grid">
          <article className="audit-included-card"><span className="audit-index">01</span><h3>Why it isn't bringing clients</h3><p>Your channel scored against 16 principles, with the gaps named plainly.</p></article>
          <article className="audit-included-card"><span className="audit-index">02</span><h3>Your next 3 videos</h3><p>Specific topics to publish in the next 30 days, picked for your market.</p></article>
          <article className="audit-included-card"><span className="audit-index">03</span><h3>What to stop doing</h3><p>The habits wasting your uploads, so your effort goes where it pays.</p></article>
        </div>
      </div></section>

      <section className="audit-from" data-section="from-jared"><div className="audit-from-inner">
        <blockquote className="audit-quote">“I posted for years before YouTube brought me a single <span className="accent">client</span>. The audit is what I wish someone had told me.”</blockquote>
        <div className="audit-author"><img src={`${ASSET}jared.png`} alt="Jared Chamberlain" loading="lazy" /><div><strong>Jared Chamberlain</strong><p>Founder, Attraction by Video · Team Lead, Chamberlain Real Estate Group</p></div></div>
        <div className="audit-from-body">
          <p>Most realtors on YouTube aren't short on effort. They're filming the wrong videos for the wrong people, and nobody tells them.</p>
          <p><strong>The audit isn't a pitch. It's a written report, from me, on your channel.</strong></p>
          <p>I built the YouTube system that has brought in <strong className="accent">$293M in sales and $5.275M in commission since 2021</strong>. Your audit compares your channel to that system and shows you what to fix first.</p>
        </div>
        <div className="audit-cta-wrap"><button type="button" className="audit-cta" onClick={backToForm} data-testid="button-back-to-audit-form">Get my free audit →</button></div>
      </div></section>

      <footer className="audit-footer">Prepared by Jared Chamberlain · Founder of Attraction by Video · <a href="/privacy" data-testid="link-privacy">Privacy policy</a></footer>
    </main>
  );
}
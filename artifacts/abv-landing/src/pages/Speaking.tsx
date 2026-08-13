import React, { useState, useEffect } from 'react';

interface SpeakingFormData {
  name: string;
  email: string;
  organization: string;
  eventDate: string;
  locationFormat: string;
  audience: string;
  engagementType: string;
  budgetRange: string;
  eventDetails: string;
}

const EMPTY_FORM: SpeakingFormData = {
  name: '',
  email: '',
  organization: '',
  eventDate: '',
  locationFormat: 'In-person',
  audience: '',
  engagementType: 'Keynote',
  budgetRange: 'Not sure yet',
  eventDetails: '',
};

// Schema.org Person markup for Jared
const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Jared Chamberlain',
  jobTitle: 'Founder, Attraction by Video',
  description:
    'Keynote speaker on YouTube-powered client attraction for real estate and service-based businesses.',
  url: 'https://attractionbyvideo.com/speaking',
  sameAs: ['https://attractionbyvideo.com'],
  worksFor: {
    '@type': 'Organization',
    name: 'Attraction by Video',
  },
};

export function Speaking() {
  const [formData, setFormData] = useState<SpeakingFormData>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Jared Chamberlain | YouTube Client-Attraction Keynote Speaker';
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(
        `${import.meta.env.BASE_URL}api/public/speaking-inquiry`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            organization: formData.organization,
            eventDate: formData.eventDate,
            locationFormat: formData.locationFormat,
            audience: formData.audience,
            engagementType: formData.engagementType,
            budgetRange: formData.budgetRange,
            eventDetails: formData.eventDetails,
          }),
        }
      );
      if (res.ok) {
        setSubmitted(true);
        window.scrollTo({ top: document.getElementById('book')?.offsetTop ?? 0, behavior: 'smooth' });
      } else {
        setError('Something went wrong. Please try again or email speaking@attractionbyvideo.com');
        setSubmitting(false);
      }
    } catch {
      setError('Something went wrong. Please try again or email speaking@attractionbyvideo.com');
      setSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    background: '#fff',
    border: 0,
    borderRadius: '8px',
    padding: '14px 16px',
    fontSize: '16px',
    fontFamily: "'Satoshi', sans-serif",
    color: '#1A1A1A',
    width: '100%',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    fontSize: '13px',
    fontWeight: 600,
    letterSpacing: '0.04em',
    color: '#9B9B9B',
    textTransform: 'uppercase',
  };

  return (
    <>
      {/* Schema.org Person */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />

      <style>{`
        *{box-sizing:border-box}
        html{scroll-behavior:smooth}
        ::selection{background:#3DC3FF;color:#1A1A1A}
        .spk-nav a:hover{color:#1A1A1A !important}

        /* ── Tablet ── */
        @media(max-width:900px){
          .spk-section{padding-left:24px !important;padding-right:24px !important}
          .spk-hero-grid{grid-template-columns:1fr !important;gap:32px !important}
          .spk-about-grid{grid-template-columns:1fr !important;gap:32px !important}
          .spk-stats-grid{grid-template-columns:1fr 1fr !important;gap:20px !important}
          .spk-talks-card{grid-template-columns:1fr !important;gap:12px !important}
          .spk-talk-num{font-size:40px !important}
          .spk-why-grid{grid-template-columns:1fr 1fr !important}
          .spk-form-grid{grid-template-columns:1fr !important}
          .spk-form-span2{grid-column:span 1 !important}
          h1.spk-h1{font-size:48px !important}
          h2.spk-h2{font-size:36px !important}
          h3.spk-h3{font-size:24px !important}
          .spk-stat-num{font-size:40px !important}
          .spk-hero-photo{display:none !important}
          .spk-about-photo{display:none !important}
        }

        /* ── Mobile ── */
        @media(max-width:600px){
          .spk-section{padding-left:20px !important;padding-right:20px !important}
          .spk-sec-pad{padding-top:56px !important;padding-bottom:56px !important}
          .spk-hero-sec{padding-top:40px !important;padding-bottom:48px !important}
          .spk-stats-grid{grid-template-columns:1fr 1fr !important;gap:16px !important}
          .spk-why-grid{grid-template-columns:1fr !important}
          .spk-why-span2{grid-column:span 1 !important}
          /* Nav: hide links, keep CTA button */
          .spk-nav-links{display:none !important}
          .spk-nav-inner{padding:12px 20px !important}
          h1.spk-h1{font-size:36px !important;line-height:1.08 !important}
          h2.spk-h2{font-size:28px !important}
          h3.spk-h3{font-size:20px !important}
          .spk-stat-num{font-size:34px !important}
          .spk-hero-desc{font-size:16px !important}
          .spk-hero-cta-row{flex-direction:column !important}
          .spk-hero-cta-row a{text-align:center !important}
          .spk-talk-num{font-size:36px !important}
          /* Sticky bar: stack text above button on very small screens */
          .spk-sticky-bar{flex-direction:column !important;gap:10px !important;padding:12px 20px !important;text-align:center}
          .spk-sticky-text{font-size:13px !important}
          .spk-nav-cta{font-size:11px !important;padding:10px 18px !important}
        }
      `}</style>

      <div style={{ fontFamily: "'Satoshi',system-ui,sans-serif", color: '#1A1A1A', background: '#FAFAF8', paddingBottom: '72px' }}>

        {/* ── Sticky top nav ── */}
        <div className="spk-nav" style={{ position: 'sticky', top: 0, zIndex: 40, background: 'rgba(250,250,248,0.88)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
          <div className="spk-nav-inner" style={{ maxWidth: '1120px', margin: '0 auto', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <a href="/" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '18px', letterSpacing: '-0.03em', textDecoration: 'none', color: '#1A1A1A', flexShrink: 0 }}>Jared Chamberlain</a>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Links hidden on mobile via CSS */}
              <div className="spk-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <a href="#talks" style={{ fontSize: '14px', fontWeight: 500, color: '#6B6B6B', textDecoration: 'none', whiteSpace: 'nowrap' }}>Talks</a>
                <a href="#reel" style={{ fontSize: '14px', fontWeight: 500, color: '#6B6B6B', textDecoration: 'none', whiteSpace: 'nowrap' }}>Demo reel</a>
                <a href="#about" style={{ fontSize: '14px', fontWeight: 500, color: '#6B6B6B', textDecoration: 'none', whiteSpace: 'nowrap' }}>About</a>
                <a href="#kit" style={{ fontSize: '14px', fontWeight: 500, color: '#6B6B6B', textDecoration: 'none', whiteSpace: 'nowrap' }}>Speaker kit</a>
              </div>
              {/* CTA always visible */}
              <a className="spk-nav-cta" href="#book" style={{ display: 'inline-block', background: '#1A1A1A', color: '#fff', borderRadius: '9999px', padding: '12px 24px', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.48px', textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>Check availability</a>
            </div>
          </div>
        </div>

        {/* ── 1. Hero ── */}
        <section className="spk-section spk-hero-sec" style={{ background: '#FAFAF8', padding: '88px 32px 96px' }}>
          <div className="spk-hero-grid" style={{ maxWidth: '1120px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: '64px', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(61,195,255,0.10)', color: '#3DC3FF', fontWeight: 500, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.12em', padding: '6px 12px 6px 10px', borderRadius: '9999px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '9999px', background: '#3DC3FF', display: 'inline-block' }} />
                Keynotes &amp; workshops for service-based entrepreneurs
              </div>
              <h1 className="spk-h1" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '76px', letterSpacing: '-0.03em', lineHeight: 1.03, margin: '24px 0 0' }}>
                Stop chasing leads. Start <span style={{ color: '#3DC3FF' }}>attracting</span> them.
              </h1>
              <p className="spk-hero-desc" style={{ fontSize: '20px', lineHeight: 1.6, color: '#6B6B6B', margin: '20px 0 0', maxWidth: '34em' }}>
                Jared Chamberlain teaches service-based entrepreneurs — especially real estate agents — how to build a YouTube system that attracts clients instead of chasing them. Real numbers, real systems, zero guru theatrics.
              </p>
              <div className="spk-hero-cta-row" style={{ display: 'flex', gap: '12px', marginTop: '32px', flexWrap: 'wrap' }}>
                <a href="#book" style={{ background: '#1A1A1A', color: '#fff', borderRadius: '9999px', padding: '16px 32px', fontWeight: 600, fontSize: '16px', textDecoration: 'none' }}>Check Jared's availability →</a>
                <a href="#reel" style={{ background: 'transparent', color: '#1A1A1A', border: '1.5px solid rgba(0,0,0,0.10)', borderRadius: '9999px', padding: '16px 32px', fontWeight: 600, fontSize: '16px', textDecoration: 'none' }}>Watch the demo reel</a>
              </div>
            </div>
            {/* Hero photo placeholder — hidden on mobile; replace div with <img> when asset is ready */}
            <div className="spk-hero-photo" style={{ aspectRatio: '4/5', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.10)', backgroundImage: 'repeating-linear-gradient(135deg,#F5F4F0 0 10px,#EDECE7 10px 20px)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '24px' }}>
              <span style={{ fontFamily: "'Geist Mono',monospace", fontSize: '12px', lineHeight: 1.6, color: '#6B6B6B', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Studio photo:<br />Jared on camera<br /><span style={{ color: '#9B9B9B' }}>camera + lights in frame</span>
              </span>
            </div>
          </div>
        </section>

        {/* ── 2. Stats row ── */}
        <section className="spk-section spk-sec-pad" style={{ background: '#F5F4F0', padding: '80px 32px' }}>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <div className="spk-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '32px' }}>
              <div>
                <div className="spk-stat-num" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '52px', letterSpacing: '-0.03em', lineHeight: 1 }}>$4,486,808</div>
                <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6B6B6B', marginTop: '10px' }}>GCI generated from YouTube since 2021</div>
              </div>
              <div>
                <div className="spk-stat-num" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '52px', letterSpacing: '-0.03em', lineHeight: 1 }}>210</div>
                <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6B6B6B', marginTop: '10px' }}>Leads from one video, in two days</div>
              </div>
              <div>
                <div className="spk-stat-num" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '52px', letterSpacing: '-0.03em', lineHeight: 1 }}>36</div>
                <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6B6B6B', marginTop: '10px' }}>Warm appointments in January 2026 — "the month everyone calls slow"</div>
              </div>
              <div>
                <div className="spk-stat-num" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '52px', letterSpacing: '-0.03em', lineHeight: 1 }}>Weekly</div>
                <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6B6B6B', marginTop: '10px' }}>Since June 2020 — never missed</div>
              </div>
            </div>
            <p style={{ fontSize: '18px', color: '#6B6B6B', margin: '36px 0 0', maxWidth: '46em' }}>The scoreboard that matters isn't views or subscribers. It's deals, leads, and GCI.</p>
            <p style={{ fontSize: '15px', color: '#9B9B9B', margin: '32px 0 0', maxWidth: '52em' }}>Keynotes and workshops for real estate and entrepreneur audiences, including Hatch Summit.</p>
          </div>
        </section>

        {/* ── 3. Video ── */}
        <section id="reel" className="spk-section spk-sec-pad" style={{ background: '#1A1A1A', padding: '96px 32px', color: '#fff' }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
            <h2 className="spk-h2" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '56px', letterSpacing: '-0.025em', lineHeight: 1.08, margin: 0, color: '#fff' }}>
              Watch Jared <span style={{ color: '#3DC3FF' }}>teach</span>
            </h2>
            {/* Video placeholder — replace with Bunny Stream iframe when library 712748 video ID is confirmed */}
            <div style={{ marginTop: '40px', aspectRatio: '16/9', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.14)', backgroundImage: 'repeating-linear-gradient(135deg,#232323 0 10px,#1E1E1E 10px 20px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '9999px', border: '1.5px solid rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '20px' }}>▶</div>
              <span style={{ fontFamily: "'Geist Mono',monospace", fontSize: '12px', color: '#9B9B9B', textTransform: 'uppercase', letterSpacing: '0.08em' }}>studio video — Bunny Stream embed · library 712748</span>
            </div>
            <p style={{ fontSize: '18px', color: '#9B9B9B', margin: '24px 0 0' }}>90 seconds: what your audience walks away with.</p>
          </div>
        </section>

        {/* ── 4. Signature talks ── */}
        <section id="talks" className="spk-section spk-sec-pad" style={{ background: '#FAFAF8', padding: '96px 32px' }}>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <h2 className="spk-h2" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '56px', letterSpacing: '-0.025em', lineHeight: 1.08, margin: 0 }}>
              Signature <span style={{ color: '#3DC3FF' }}>talks</span>
            </h2>
            <p style={{ fontSize: '20px', color: '#6B6B6B', margin: '16px 0 0', maxWidth: '40em' }}>Every talk is customized to your room and your market. No recycled pep talks.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '48px' }}>

              {/* Talk 01 */}
              <div className="spk-talks-card" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '40px', display: 'grid', gridTemplateColumns: '96px 1fr', gap: '24px' }}>
                <div className="spk-talk-num" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '56px', letterSpacing: '-0.03em', lineHeight: 1, color: '#FF0033' }}>01</div>
                <div>
                  <h3 className="spk-h3" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '34px', letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0, maxWidth: '22em' }}>The 5 YouTube Mistakes Keeping You Invisible to Your Best Clients</h3>
                  <div style={{ display: 'inline-block', marginTop: '12px', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#3DC3FF' }}>Flagship keynote</div>
                  <p style={{ fontSize: '17px', lineHeight: 1.6, color: '#6B6B6B', margin: '16px 0 0', maxWidth: '44em' }}>Most business owners know they should be on video. Almost none of them are doing it in a way that produces clients. In this keynote, Jared breaks down the five mistakes that keep good businesses invisible on YouTube — and shows exactly how fixing them generated more than $4.4M in commissions for his own real estate team, without a single house tour. Value-first, data-backed, and honest about what actually works.</p>
                  <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B', marginTop: '28px' }}>Your audience walks away with</div>
                  <ul style={{ margin: '12px 0 0', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '16px', lineHeight: 1.55, color: '#1A1A1A', maxWidth: '46em' }}>
                    <li>The real scoreboard for video marketing — deals, leads, and GCI, not views and subscribers — and how to measure it</li>
                    <li>The 7-11-4 trust math behind why one good YouTube video outperforms months of social posting</li>
                    <li>A self-diagnosis framework (Production / Content / Packaging) they can run on their own content the same day</li>
                  </ul>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginTop: '28px', paddingTop: '24px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                    <div><div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B' }}>Ideal audience</div><div style={{ fontSize: '15px', color: '#6B6B6B', marginTop: '4px' }}>Real estate conferences, agent teams, brokerage events, service-business masterminds</div></div>
                    <div><div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B' }}>Formats</div><div style={{ fontSize: '15px', color: '#6B6B6B', marginTop: '4px' }}>45–60 min keynote · half-day workshop · virtual</div></div>
                  </div>
                </div>
              </div>

              {/* Talk 02 */}
              <div className="spk-talks-card" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '40px', display: 'grid', gridTemplateColumns: '96px 1fr', gap: '24px' }}>
                <div className="spk-talk-num" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '56px', letterSpacing: '-0.03em', lineHeight: 1, color: '#FF0033' }}>02</div>
                <div>
                  <h3 className="spk-h3" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '34px', letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0, maxWidth: '22em' }}>Stop Chasing Leads. Start Attracting Them.</h3>
                  <p style={{ fontSize: '17px', lineHeight: 1.6, color: '#6B6B6B', margin: '16px 0 0', maxWidth: '44em' }}>The referral treadmill has a ceiling, and every service business owner feels it. This keynote reframes marketing around one idea: build an asset that attracts clients while you sleep instead of renting attention one post at a time. Jared shares the exact system he's run weekly since June 2020 — the one that kept producing leads even when a mountain-bike crash took him off the field entirely — and how any expert-led business can copy it.</p>
                  <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B', marginTop: '28px' }}>Your audience walks away with</div>
                  <ul style={{ margin: '12px 0 0', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '16px', lineHeight: 1.55, color: '#1A1A1A', maxWidth: '46em' }}>
                    <li>Why short-form is a treadmill and YouTube is an asset — and what that means for where they spend their next hour of marketing effort</li>
                    <li>The client-attraction loop: Score it → Feed it → Make it → Ship it → Capture it → Scale it</li>
                    <li>How to show up as a trusted expert on camera without becoming a "content creator"</li>
                  </ul>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginTop: '28px', paddingTop: '24px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                    <div><div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B' }}>Ideal audience</div><div style={{ fontSize: '15px', color: '#6B6B6B', marginTop: '4px' }}>Entrepreneur conferences, financial advisors, coaches, professional associations</div></div>
                    <div><div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B' }}>Formats</div><div style={{ fontSize: '15px', color: '#6B6B6B', marginTop: '4px' }}>45–60 min keynote · virtual</div></div>
                  </div>
                </div>
              </div>

              {/* Talk 03 */}
              <div className="spk-talks-card" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '40px', display: 'grid', gridTemplateColumns: '96px 1fr', gap: '24px' }}>
                <div className="spk-talk-num" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '56px', letterSpacing: '-0.03em', lineHeight: 1, color: '#FF0033' }}>03</div>
                <div>
                  <h3 className="spk-h3" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '34px', letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0, maxWidth: '22em' }}>AI Won't Save Your Content (But It Will Save Your Time)</h3>
                  <p style={{ fontSize: '17px', lineHeight: 1.6, color: '#6B6B6B', margin: '16px 0 0', maxWidth: '44em' }}>AI-generated "slop" is flooding every feed — and audiences can smell it. This session shows service professionals how to use AI for the work that doesn't need a heartbeat (research, thumbnails, repurposing) while keeping the one thing that attracts clients: a real human they feel like they already know. Jared teaches his ARC scripting method — Attention, Revelation, Connection — and the "I propose, you approve" rule that keeps AI as the co-pilot, never the pilot.</p>
                  <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B', marginTop: '28px' }}>Your audience walks away with</div>
                  <ul style={{ margin: '12px 0 0', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '16px', lineHeight: 1.55, color: '#1A1A1A', maxWidth: '46em' }}>
                    <li>The ARC method for scripts that hook in 30 seconds, teach something real, and sound like a human</li>
                    <li>A clear map of which content tasks to hand to AI and which to never delegate</li>
                    <li>How one agent turned this into 21,000 views and 50+ leads in 42 hours</li>
                  </ul>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginTop: '28px', paddingTop: '24px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                    <div><div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B' }}>Ideal audience</div><div style={{ fontSize: '15px', color: '#6B6B6B', marginTop: '4px' }}>Marketing conferences, tech-forward business events, real estate innovation tracks</div></div>
                    <div><div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B' }}>Formats</div><div style={{ fontSize: '15px', color: '#6B6B6B', marginTop: '4px' }}>60 min keynote · 90-min hands-on workshop</div></div>
                  </div>
                </div>
              </div>

              {/* Talk 04 */}
              <div className="spk-talks-card" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '40px', display: 'grid', gridTemplateColumns: '96px 1fr', gap: '24px' }}>
                <div className="spk-talk-num" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 900, fontSize: '56px', letterSpacing: '-0.03em', lineHeight: 1, color: '#FF0033' }}>04</div>
                <div>
                  <h3 className="spk-h3" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '34px', letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0, maxWidth: '22em' }}>The Channel That Runs Without You</h3>
                  <div style={{ display: 'inline-block', marginTop: '12px', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#3DC3FF' }}>For team leaders &amp; owners</div>
                  <p style={{ fontSize: '17px', lineHeight: 1.6, color: '#6B6B6B', margin: '16px 0 0', maxWidth: '44em' }}>A YouTube channel isn't a personality cult — it's a team asset. For owners and team leaders, this talk covers how a value-first channel recruits talent ("team members ask to join without recruiting"), keeps producing when a key person is out, and compounds into the most defensible marketing moat a local business can own. Built on the system that kept Jared's business running through a 2022 concussion — weekly, without him.</p>
                  <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B', marginTop: '28px' }}>Your audience walks away with</div>
                  <ul style={{ margin: '12px 0 0', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '16px', lineHeight: 1.55, color: '#1A1A1A', maxWidth: '46em' }}>
                    <li>How to structure a channel as a business asset instead of a founder dependency</li>
                    <li>The team roles and handoffs that make weekly publishing sustainable</li>
                    <li>The recruiting and retention side-effects nobody talks about</li>
                  </ul>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginTop: '28px', paddingTop: '24px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                    <div><div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B' }}>Ideal audience</div><div style={{ fontSize: '15px', color: '#6B6B6B', marginTop: '4px' }}>Team leader retreats, brokerage owner events, franchise conferences</div></div>
                    <div><div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9B9B9B' }}>Formats</div><div style={{ fontSize: '15px', color: '#6B6B6B', marginTop: '4px' }}>45 min keynote · leadership workshop</div></div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── 5. Why planners book Jared ── */}
        <section className="spk-section spk-sec-pad" style={{ background: '#F5F4F0', padding: '96px 32px' }}>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <h2 className="spk-h2" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '56px', letterSpacing: '-0.025em', lineHeight: 1.08, margin: 0 }}>
              Why planners <span style={{ color: '#3DC3FF' }}>book</span> Jared
            </h2>
            <div className="spk-why-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '20px', marginTop: '48px' }}>
              <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', padding: '32px' }}>
                <h4 style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 700, fontSize: '24px', letterSpacing: '-0.015em', lineHeight: 1.2, margin: 0 }}>He still does the thing he teaches.</h4>
                <p style={{ fontSize: '16px', lineHeight: 1.55, color: '#6B6B6B', margin: '12px 0 0' }}>Publishing weekly since June 2020 and running a 25-person real estate team on the leads. This isn't theory from a former practitioner.</p>
              </div>
              <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', padding: '32px' }}>
                <h4 style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 700, fontSize: '24px', letterSpacing: '-0.015em', lineHeight: 1.2, margin: 0 }}>Customized to your room.</h4>
                <p style={{ fontSize: '16px', lineHeight: 1.55, color: '#6B6B6B', margin: '12px 0 0' }}>Every talk is rebuilt around your audience's market, with real local examples — never a recycled deck.</p>
              </div>
              <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', padding: '32px' }}>
                <h4 style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 700, fontSize: '24px', letterSpacing: '-0.015em', lineHeight: 1.2, margin: 0 }}>Value-first, zero guru theatrics.</h4>
                <p style={{ fontSize: '16px', lineHeight: 1.55, color: '#6B6B6B', margin: '12px 0 0' }}>No income-claim hype, no fake scarcity, no "secret hacks." Your attendees get substance they can use Monday morning.</p>
              </div>
              <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', padding: '32px' }}>
                <h4 style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 700, fontSize: '24px', letterSpacing: '-0.015em', lineHeight: 1.2, margin: 0 }}>16 years on camera.</h4>
                <p style={{ fontSize: '16px', lineHeight: 1.55, color: '#6B6B6B', margin: '12px 0 0' }}>A host and presenter who performs on stage, not a practitioner who reads slides.</p>
              </div>
              <div className="spk-why-span2" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', padding: '32px', gridColumn: 'span 2' }}>
                <h4 style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 700, fontSize: '24px', letterSpacing: '-0.015em', lineHeight: 1.2, margin: 0 }}>Easy to work with, promotes your event.</h4>
                <p style={{ fontSize: '16px', lineHeight: 1.55, color: '#6B6B6B', margin: '12px 0 0', maxWidth: '44em' }}>Pre-event promo video for your audience, shows up early, stays late, and makes your job simple.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. About Jared ── */}
        <section id="about" className="spk-section spk-sec-pad" style={{ background: '#FAFAF8', padding: '96px 32px' }}>
          <div className="spk-about-grid" style={{ maxWidth: '1120px', margin: '0 auto', display: 'grid', gridTemplateColumns: '0.85fr 1.15fr', gap: '64px', alignItems: 'center' }}>
            {/* About photo placeholder — hidden on mobile; replace div with <img> when asset is ready */}
            <div className="spk-about-photo" style={{ aspectRatio: '4/5', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.10)', backgroundImage: 'repeating-linear-gradient(135deg,#F5F4F0 0 10px,#EDECE7 10px 20px)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '24px' }}>
              <span style={{ fontFamily: "'Geist Mono',monospace", fontSize: '12px', lineHeight: 1.6, color: '#6B6B6B', textTransform: 'uppercase', letterSpacing: '0.08em' }}>candid stage or<br />on-camera shot</span>
            </div>
            <div>
              <h2 className="spk-h2" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '56px', letterSpacing: '-0.025em', lineHeight: 1.08, margin: 0 }}>
                About <span style={{ color: '#3DC3FF' }}>Jared</span>
              </h2>
              <p style={{ fontSize: '19px', lineHeight: 1.6, color: '#6B6B6B', margin: '24px 0 0' }}>
                Jared Chamberlain is the founder of Attraction by Video, a membership and coaching platform that teaches service-based entrepreneurs — especially real estate agents — to attract clients through YouTube instead of chasing them. He isn't a former practitioner: Jared leads the 25-person Chamberlain Real Estate Group in Calgary, where a YouTube channel publishing weekly since June 2020 has generated more than $4.4M in commission income — without a single house tour. Trained by Derral Eves (the strategist behind MrBeast's and Alex Hormozi's channels), Jared delivers honest, systems-first talks that audiences can put to work Monday morning.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '28px' }}>
                <span style={{ border: '1px solid rgba(0,0,0,0.10)', borderRadius: '9999px', padding: '8px 16px', fontSize: '14px', fontWeight: 500 }}>Founder, Attraction by Video</span>
                <span style={{ border: '1px solid rgba(0,0,0,0.10)', borderRadius: '9999px', padding: '8px 16px', fontSize: '14px', fontWeight: 500 }}>Leads a 25-person Calgary real estate team</span>
                <span style={{ border: '1px solid rgba(0,0,0,0.10)', borderRadius: '9999px', padding: '8px 16px', fontSize: '14px', fontWeight: 500 }}>Learned from Derral Eves</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 7. Speaker kit downloads ── */}
        <section id="kit" className="spk-section spk-sec-pad" style={{ background: '#1A1A1A', padding: '96px 32px', color: '#fff' }}>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <h2 className="spk-h2" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '56px', letterSpacing: '-0.025em', lineHeight: 1.08, margin: 0, color: '#fff' }}>
              Everything you need to <span style={{ color: '#3DC3FF' }}>book</span> Jared
            </h2>
            <p style={{ fontSize: '18px', color: '#9B9B9B', margin: '16px 0 0' }}>One click, no email gate. Forward it to your committee.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '40px' }}>
              {/* Replace href="#" with real PDF URLs when assets are ready */}
              <a href="#" style={{ background: '#fff', color: '#1A1A1A', borderRadius: '9999px', padding: '16px 32px', fontWeight: 600, fontSize: '16px', textDecoration: 'none' }}>Bios — 50 / 100 / 250 words</a>
              <a href="#" style={{ background: '#fff', color: '#1A1A1A', borderRadius: '9999px', padding: '16px 32px', fontWeight: 600, fontSize: '16px', textDecoration: 'none' }}>Emcee intro script</a>
              <a href="#" style={{ background: '#fff', color: '#1A1A1A', borderRadius: '9999px', padding: '16px 32px', fontWeight: 600, fontSize: '16px', textDecoration: 'none' }}>AV &amp; tech rider</a>
            </div>
          </div>
        </section>

        {/* ── 8. FAQ ── */}
        <section className="spk-section spk-sec-pad" style={{ background: '#FAFAF8', padding: '96px 32px' }}>
          <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <h2 className="spk-h2" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '56px', letterSpacing: '-0.025em', lineHeight: 1.08, margin: 0 }}>
              Planner <span style={{ color: '#3DC3FF' }}>questions</span>
            </h2>
            {/* FAQ rendered as plain DOM text — visible to crawlers, no accordion hiding */}
            <div style={{ marginTop: '48px', borderTop: '1px solid rgba(0,0,0,0.10)' }}>
              {[
                { q: 'What does Jared speak about?', a: 'YouTube-powered client attraction for service-based businesses — how experts get found, trusted, and hired through video, measured in deals and leads rather than views.' },
                { q: 'What makes him different from other marketing speakers?', a: "He's a practitioner, not a former one. His own channel has published weekly since June 2020 and drives the majority of his real estate team's business. Everything he teaches is running live in his own company — and in his members' businesses across North America." },
                { q: 'Does he customize the talk?', a: "Always. Jared rebuilds every talk around the room — your industry, your market data, your audience's stage of business." },
                { q: "What are his fees?", a: "Fees vary by format, travel, and date. Most engagements fall within a range confirmed on a short call — the inquiry form includes a budget field so nobody's time gets wasted." },
                { q: 'Does he do virtual events and podcasts?', a: 'Yes — virtual keynotes, workshops, and podcast guesting. Same energy, same substance.' },
              ].map(({ q, a }) => (
                <div key={q} style={{ padding: '28px 0', borderBottom: '1px solid rgba(0,0,0,0.10)' }}>
                  <h4 style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 700, fontSize: '24px', letterSpacing: '-0.015em', margin: 0 }}>{q}</h4>
                  <p style={{ fontSize: '17px', lineHeight: 1.6, color: '#6B6B6B', margin: '12px 0 0' }}>{a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 9. Booking form ── */}
        <section id="book" className="spk-section spk-sec-pad" style={{ background: '#1A1A1A', padding: '96px 32px', color: '#fff' }}>
          <div style={{ maxWidth: '820px', margin: '0 auto' }}>

            {submitted ? (
              /* Thank-you state */
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <h2 className="spk-h2" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '52px', letterSpacing: '-0.025em', lineHeight: 1.08, margin: 0, color: '#fff' }}>
                  Got it — now grab a <span style={{ color: '#3DC3FF' }}>time</span>
                </h2>
                <p style={{ fontSize: '18px', color: '#9B9B9B', margin: '16px 0 32px' }}>You'll hear back within 48 business hours. Book a 15-minute discovery call now and skip the back-and-forth.</p>
                {/* Replace with real GHL discovery-call calendar embed */}
                <div style={{ borderRadius: '8px', border: '1px solid rgba(255,255,255,0.14)', backgroundImage: 'repeating-linear-gradient(135deg,#232323 0 10px,#1E1E1E 10px 20px)', height: '320px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontFamily: "'Geist Mono',monospace", fontSize: '12px', color: '#9B9B9B', textTransform: 'uppercase', letterSpacing: '0.08em' }}>GHL discovery-call calendar embed</span>
                </div>
              </div>
            ) : (
              /* Inquiry form */
              <form onSubmit={handleSubmit}>
                <h2 className="spk-h2" style={{ fontFamily: "'Cabinet Grotesk',sans-serif", fontWeight: 800, fontSize: '56px', letterSpacing: '-0.025em', lineHeight: 1.08, margin: 0, color: '#fff' }}>
                  Check Jared's <span style={{ color: '#3DC3FF' }}>availability</span>
                </h2>
                <p style={{ fontSize: '18px', color: '#9B9B9B', margin: '16px 0 0' }}>Tell us about your event. You'll hear back within 48 business hours.</p>

                <div className="spk-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '40px' }}>
                  <label style={labelStyle}>
                    Name*
                    <input type="text" name="name" required value={formData.name} onChange={handleChange} style={inputStyle} />
                  </label>
                  <label style={labelStyle}>
                    Email*
                    <input type="email" name="email" required value={formData.email} onChange={handleChange} style={inputStyle} />
                  </label>
                  <label className="spk-form-span2" style={{ ...labelStyle, gridColumn: 'span 2' }}>
                    Organization / event name*
                    <input type="text" name="organization" required value={formData.organization} onChange={handleChange} style={inputStyle} />
                  </label>
                  <label style={labelStyle}>
                    Event date (or "flexible")
                    <input type="text" name="eventDate" value={formData.eventDate} onChange={handleChange} style={inputStyle} />
                  </label>
                  <label style={labelStyle}>
                    Location + format
                    <select name="locationFormat" value={formData.locationFormat} onChange={handleChange} style={inputStyle}>
                      <option>In-person</option>
                      <option>Virtual</option>
                      <option>Hybrid</option>
                    </select>
                  </label>
                  <label style={labelStyle}>
                    Audience — who and roughly how many
                    <input type="text" name="audience" value={formData.audience} onChange={handleChange} style={inputStyle} />
                  </label>
                  <label style={labelStyle}>
                    Engagement type
                    <select name="engagementType" value={formData.engagementType} onChange={handleChange} style={inputStyle}>
                      <option>Keynote</option>
                      <option>Workshop</option>
                      <option>Panel</option>
                      <option>Podcast</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="spk-form-span2" style={{ ...labelStyle, gridColumn: 'span 2' }}>
                    Budget range (optional)
                    <select name="budgetRange" value={formData.budgetRange} onChange={handleChange} style={inputStyle}>
                      <option>Under $5K</option>
                      <option>$5–10K</option>
                      <option>$10–20K</option>
                      <option>$20K+</option>
                      <option>Not sure yet</option>
                    </select>
                  </label>
                  <label className="spk-form-span2" style={{ ...labelStyle, gridColumn: 'span 2' }}>
                    Tell us about your event
                    <textarea name="eventDetails" rows={4} value={formData.eventDetails} onChange={handleChange} style={{ ...inputStyle, resize: 'vertical' }} />
                  </label>
                </div>

                {error && (
                  <p style={{ fontSize: '14px', color: '#FF6B6B', marginTop: '12px' }}>{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ marginTop: '24px', background: submitting ? '#ccc' : '#fff', color: '#1A1A1A', border: 0, borderRadius: '8px', padding: '14px 28px', fontSize: '16px', fontWeight: 600, fontFamily: "'Satoshi',sans-serif", cursor: submitting ? 'not-allowed' : 'pointer' }}
                >
                  {submitting ? 'Sending…' : 'Send inquiry'}
                </button>
                <p style={{ fontSize: '15px', color: '#6B6B6B', margin: '20px 0 0' }}>
                  Prefer email?{' '}
                  <a href="mailto:speaking@attractionbyvideo.com" style={{ color: '#3DC3FF', textDecoration: 'none' }}>speaking@attractionbyvideo.com</a>
                </p>
              </form>
            )}

          </div>
        </section>

        {/* ── Sticky bottom CTA bar ── */}
        <div className="spk-sticky-bar" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 50, background: '#1A1A1A', color: '#fff', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', boxShadow: '0 -8px 30px rgba(0,0,0,0.12)' }}>
          <span className="spk-sticky-text" style={{ fontSize: '15px', fontWeight: 500, color: '#9B9B9B' }}>Planning an event? Dates go fast in Q1 and Q4.</span>
          <a href="#book" style={{ background: '#fff', color: '#1A1A1A', borderRadius: '9999px', padding: '11px 22px', fontWeight: 600, fontSize: '14px', textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>Check Jared's availability →</a>
        </div>

      </div>
    </>
  );
}

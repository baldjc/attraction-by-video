import React, { useEffect } from 'react';

export function DiscoveryCall() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://link.msgsndr.com/js/form_embed.js';
    script.type = 'text/javascript';
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>

      {/* HEADER — logo only, not linked */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '20px 24px',
        display: 'flex',
        justifyContent: 'center',
      }}>
        <img
          src="/images/abv-wordmark.png"
          alt="Attraction by Video"
          style={{ height: '32px', width: 'auto' }}
        />
      </header>

      {/* MAIN CONTENT */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '64px 24px 80px',
      }}>
        <div style={{ maxWidth: '680px', width: '100%', textAlign: 'center' }}>

          {/* EYEBROW */}
          <p style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--accent-azure)',
            fontFamily: "'Cabinet Grotesk', sans-serif",
            marginBottom: '20px',
          }}>
            You've seen your audit. This is the next step.
          </p>

          {/* HEADLINE */}
          <h1 style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            fontSize: 'clamp(32px, 5vw, 52px)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary, #0d0d0d)',
            marginBottom: '24px',
          }}>
            Book your 15-minute discovery call.
          </h1>

          {/* SUBHEAD */}
          <p style={{
            fontFamily: "'Satoshi', sans-serif",
            fontSize: 'clamp(16px, 2vw, 19px)',
            lineHeight: 1.65,
            color: 'var(--text-secondary, #4a4a4a)',
            maxWidth: '580px',
            margin: '0 auto 48px',
          }}>
            You've seen your score and the three gaps holding your channel back. This call is where we talk through what fixing them looks like, and whether Attraction by Video is the right fit for how you want to grow. It's a fit conversation, not a sales presentation. If it's not a fit, I'll say so.
          </p>

          {/* WHAT WE'LL COVER */}
          <div style={{
            background: '#fff',
            border: '1px solid var(--border, #e5e5e3)',
            borderRadius: '16px',
            padding: '32px 36px',
            textAlign: 'left',
            marginBottom: '56px',
          }}>
            <p style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: '15px',
              color: 'var(--text-primary, #0d0d0d)',
              marginBottom: '20px',
              letterSpacing: '-0.01em',
            }}>
              In 15 minutes we'll cover:
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                'The short version of your audit: which of your three gaps matters most, and why',
                'What your first 30 days inside Attraction would look like',
                'An honest answer on fit, in both directions',
              ].map((item, i) => (
                <li key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <span style={{
                    flexShrink: 0,
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    background: 'var(--accent-azure)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '1px',
                  }}>
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <polyline points="1,4 3.5,6.5 9,1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span style={{
                    fontFamily: "'Satoshi', sans-serif",
                    fontSize: '15px',
                    lineHeight: 1.6,
                    color: 'var(--text-secondary, #4a4a4a)',
                  }}>
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* CALENDAR INTRO LINE */}
          <p style={{
            fontFamily: "'Satoshi', sans-serif",
            fontSize: '14px',
            color: 'var(--text-secondary, #4a4a4a)',
            marginBottom: '24px',
          }}>
            Pick a time that works. The calendar shows my live availability, in your time zone.
          </p>
        </div>

        {/* BOOKING WIDGET */}
        <div style={{ maxWidth: '900px', width: '100%' }}>
          <iframe
            src="https://api.leadconnectorhq.com/widget/booking/GHR85KB1gUlyfxBhEoYw"
            style={{ width: '100%', border: 'none', overflow: 'hidden', minHeight: '700px', display: 'block' }}
            scrolling="no"
            id="GHR85KB1gUlyfxBhEoYw_1784911701546"
          />
        </div>

        {/* NOTE UNDER WIDGET */}
        <p style={{
          fontFamily: "'Satoshi', sans-serif",
          fontSize: '13px',
          color: 'var(--text-secondary, #4a4a4a)',
          textAlign: 'center',
          maxWidth: '480px',
          lineHeight: 1.6,
          marginTop: '32px',
          opacity: 0.75,
        }}>
          You'll get a confirmation right away, plus a reminder before we talk. If something comes up, use the link in your confirmation email to reschedule. No need to explain.
        </p>
      </main>

    </div>
  );
}

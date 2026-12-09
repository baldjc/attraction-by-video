import React from 'react';
import { useInView } from '../hooks/useInView';

export function HireAHuman() {
  const { ref, isVisible } = useInView();

  return (
    <section id="services" data-section="services" style={{ background: 'var(--bg-warm)', padding: '120px 0' }}>
      <div className="container" ref={ref}>
        
        {/* HEADER */}
        <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', marginBottom: '64px' }} className={`fade-up ${isVisible ? 'visible' : ''}`}>
          <div className="section-label">Hire A Human</div>
          <h2 style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(32px, 4vw, 48px)',
            lineHeight: 1.1,
            letterSpacing: '-0.025em',
            color: 'var(--text-primary)',
            marginBottom: '16px'
          }}>
            You film. We handle everything else.
          </h2>
          <p style={{ fontSize: '17px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            You keep doing what only you can do — showing up on camera. We handle everything else.
          </p>
        </div>

        {/* 3-CARD TIER GRID */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 fade-up ${isVisible ? 'visible' : ''}`} style={{ transitionDelay: '0.1s' }}>
          
          {/* TIER 1: FOUNDATIONS + EDITING ADD-ON (three tiers only, 2026-12-09) */}
          <div className="group" style={{
            background: '#fff', borderRadius: '24px', border: '1px solid var(--border)', padding: '40px 32px',
            position: 'relative', transition: 'all 0.4s var(--ease-out-expo)'
          }}
          onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
          onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
            <div style={{ position: 'absolute', top: '16px', right: '16px', padding: '4px 12px', background: 'rgba(139,92,246,0.08)', color: 'var(--colour-hire)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', borderRadius: '100px' }}>
              Members Only
            </div>
            <h3 style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 700, fontSize: '24px', marginBottom: '8px', color: 'var(--text-primary)', marginTop: '16px' }}>FOUNDATIONS + EDITING</h3>
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>We edit. You publish.</div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '32px', minHeight: '66px' }}>
              Editing is an add-on to the Foundations membership: $650 USD a month for 2 videos, $1,220 for 4.
            </p>
            <div>
              {["Professional video editing", "Graphics, titles, and b-roll", "Music and asset licensing", "Frame.io review workflow", "2-3 revisions per video", "Thumbnails, $150 each"].map((feature, i) => (
                <div key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'var(--accent-azure)' }}>–</span> {feature}
                </div>
              ))}
            </div>
          </div>

          {/* TIER 2: STRATEGIC PARTNER */}
          <div className="group" style={{
            background: '#fff', borderRadius: '24px', border: '1px solid var(--accent-azure)', padding: '40px 32px',
            position: 'relative', transition: 'all 0.4s var(--ease-out-expo)', boxShadow: '0 0 0 1px var(--accent-azure), var(--shadow-md)'
          }}
          onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 0 0 1px var(--accent-azure), var(--shadow-lg)'; }}
          onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 0 0 1px var(--accent-azure), var(--shadow-md)'; }}>
            <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', padding: '4px 16px', background: 'var(--accent-azure)', color: '#fff', fontSize: '10px', fontWeight: 700, borderRadius: '100px', whiteSpace: 'nowrap' }}>
              MOST POPULAR
            </div>
            <div style={{ position: 'absolute', top: '16px', right: '16px', padding: '4px 12px', background: 'rgba(139,92,246,0.08)', color: 'var(--colour-hire)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', borderRadius: '100px' }}>
              Members Only
            </div>
            <h3 style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 700, fontSize: '24px', marginBottom: '8px', color: 'var(--text-primary)', marginTop: '16px' }}>STRATEGIC PARTNER</h3>
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>A plan built around you.</div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '32px', minHeight: '66px' }}>
              From $1,695 USD a month, with the Foundations membership included and add-ons built on a call.
            </p>
            <div>
              {["Member Portal and Tools, full access", "1-1 strategy call every month, plus the weekly group call", "A project built with you every month", "Jared's notes on every video", "Add editing, thumbnails and extra projects as you need them"].map((feature, i) => (
                <div key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'var(--accent-azure)' }}>–</span> {feature}
                </div>
              ))}
            </div>
          </div>

          {/* TIER 3 - DONE WITH YOU */}
          <div className="group" style={{
            background: '#fff', borderRadius: '24px', border: '1px solid var(--border)', padding: '40px 32px',
            position: 'relative', transition: 'all 0.4s var(--ease-out-expo)'
          }}
          onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
          onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
            <div style={{ position: 'absolute', top: '16px', right: '16px', padding: '4px 12px', background: 'rgba(139,92,246,0.08)', color: 'var(--colour-hire)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', borderRadius: '100px' }}>
              Members Only
            </div>
            <h3 style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 700, fontSize: '24px', marginBottom: '8px', color: 'var(--text-primary)', marginTop: '16px' }}>DONE WITH YOU</h3>
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>Your entire YouTube engine.</div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '32px', minHeight: '66px' }}>
              Full agency service, Foundations membership included. We own the entire content pipeline from raw footage to live video.
            </p>
            <div>
              {["Everything a Strategic Partner can add, done for you", "Unlimited video edits", "Full channel management", "Thumbnail design + A/B testing", "SEO, descriptions, publishing", "Weekly performance reporting"].map((feature, i) => (
                <div key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'var(--accent-azure)' }}>–</span> {feature}
                </div>
              ))}
            </div>
          </div>

        </div>

        <p style={{ textAlign: 'center', fontStyle: 'italic', marginTop: '32px', fontSize: '14px', color: 'var(--text-secondary)', transitionDelay: '0.2s' }} className={`fade-up ${isVisible ? 'visible' : ''}`}>
          Every service sits on top of the Foundations membership. Join to unlock.
        </p>
      </div>
    </section>
  );
}

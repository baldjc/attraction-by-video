import React from 'react';

export function Footer() {
  return (
    <footer style={{ background: 'var(--bg-dark)', color: 'rgba(255,255,255,0.4)', padding: '40px 0', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center', fontSize: '13px' }}>
      <div className="container">
        <img
          src="/images/abv-wordmark.png"
          alt="Attraction by Video"
          style={{ height: '52px', width: 'auto', marginBottom: '24px', display: 'block', margin: '0 auto 24px', filter: 'brightness(0) invert(1)', opacity: 0.85 }}
        />
        <p style={{ marginBottom: '16px' }}>Built for real estate agents who want to attract, not chase.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px' }}>
          <a href="/privacy" style={{ color: 'inherit', textDecoration: 'none' }} onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'} onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}>Privacy Policy</a>
          <a href="/terms" style={{ color: 'inherit', textDecoration: 'none' }} onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'} onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}>Terms of Service</a>
        </div>
        <p style={{ marginTop: '20px', fontSize: '11px', lineHeight: 1.6 }}>
          We use cookies to understand how this site is used and to measure our ads. See our <a href="/privacy" style={{ color: 'inherit', textDecoration: 'underline' }}>Privacy Policy</a>.
        </p>
      </div>
    </footer>
  );
}

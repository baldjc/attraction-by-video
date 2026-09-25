import { useEffect } from "react";
import { Nav } from "../components/Nav";
import { Footer } from "../components/Footer";

function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const privacy = kind === "privacy";
  const title = privacy ? "Privacy Policy" : "Terms of Service";
  useEffect(() => {
    document.title = `${title} | Attraction by Video`;
  }, [title]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-primary)" }}>
      <Nav />
      <main className="container" style={{ flex: 1, width: "100%", padding: "150px 24px 96px", maxWidth: "860px" }}>
        <h1 style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 900, fontSize: "clamp(40px, 6vw, 64px)", color: "var(--text-primary)", marginBottom: "28px" }}>{title}</h1>
        <p style={{ padding: "16px 20px", background: "var(--bg-warm)", borderRadius: "12px", fontWeight: 700, marginBottom: "32px" }}>Policy text pending review</p>
        {privacy && (
          <section data-section="how-we-measure" style={{ maxWidth: "700px" }}>
            <h2 style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: "28px", fontWeight: 800, marginBottom: "16px" }}>How we measure this site.</h2>
            <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, fontSize: "17px" }}>
              We use cookies and similar tools, including Meta Pixel and Microsoft Clarity, to understand how visitors use our pages and to measure our advertising. This includes pages viewed, time on page, clicks, and how much of our videos you watch. We do not record what you type into forms, except the contact details you choose to submit. Contact details you submit are shared with Meta in scrambled (hashed) form to measure our ads. You can block cookies in your browser settings at any time. Questions: jared@attractionbyvideo.com.
            </p>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

export function Privacy() { return <LegalPage kind="privacy" />; }
export function Terms() { return <LegalPage kind="terms" />; }
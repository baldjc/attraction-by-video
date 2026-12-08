import { useEffect, type ReactNode } from "react";
import { Nav } from "../components/Nav";
import { Footer } from "../components/Footer";
import { PRIVACY, TERMS, type LegalDoc } from "../lib/legal-content";

const textStyle = { color: "var(--text-secondary)", lineHeight: 1.8, fontSize: "17px", marginBottom: "16px" } as const;

// Turn bare URLs and the contact email into links.
function linkify(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+\w)/g).map((part, i) => {
    if (/^https?:\/\//.test(part)) {
      const url = part.replace(/[.,]$/, "");
      const tail = part.slice(url.length);
      return <span key={i}><a href={url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-azure)", wordBreak: "break-word" }}>{url}</a>{tail}</span>;
    }
    if (/@/.test(part) && !/\s/.test(part)) {
      return <a key={i} href={`mailto:${part}`} style={{ color: "var(--accent-azure)" }}>{part}</a>;
    }
    return part;
  });
}

function LegalPage({ doc }: { doc: LegalDoc }) {
  useEffect(() => {
    document.title = `${doc.title} | Attraction by Video`;
  }, [doc.title]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-primary)" }}>
      <Nav />
      <main className="container" style={{ flex: 1, width: "100%", padding: "150px 24px 96px", maxWidth: "860px" }}>
        <h1 style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 900, fontSize: "clamp(40px, 6vw, 64px)", color: "var(--text-primary)", marginBottom: "12px" }}>{doc.title}</h1>
        <p style={{ ...textStyle, fontWeight: 700, marginBottom: "32px" }}>Last updated: {doc.updated}</p>
        <div style={{ maxWidth: "700px" }}>
          {doc.intro.map((p, i) => <p key={i} style={textStyle}>{linkify(p)}</p>)}
          {doc.sections.map((s) => (
            <section key={s.heading} style={{ marginTop: "40px" }}>
              <h2 style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: "28px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "16px" }}>{s.heading}</h2>
              {s.paragraphs?.map((p, i) => <p key={i} style={textStyle}>{linkify(p)}</p>)}
              {s.bullets && (
                <ul style={{ ...textStyle, paddingLeft: "22px", listStyle: "disc" }}>
                  {s.bullets.map((b, i) => <li key={i} style={{ marginBottom: "10px" }}>{linkify(b)}</li>)}
                </ul>
              )}
              {s.after?.map((p, i) => <p key={i} style={textStyle}>{linkify(p)}</p>)}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function Privacy() { return <LegalPage doc={PRIVACY} />; }
export function Terms() { return <LegalPage doc={TERMS} />; }

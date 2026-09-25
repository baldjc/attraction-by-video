declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackPixel(
  event: string,
  params?: Record<string, unknown>,
  eventId?: string,
) {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    try {
      window.fbq("track", event, params, { eventID: eventId });
    } catch {
      // A blocked or faulty third-party script must not disrupt a successful form submit.
    }
  }
}

export function loadClarity() {
  const id = import.meta.env.VITE_CLARITY_ID;
  if (!id || typeof document === "undefined" || document.getElementById("abv-clarity")) return;

  // Standard Microsoft Clarity queue; the project ID is public by design.
  const w = window as Window & { clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] } };
  w.clarity = w.clarity || function (...args: unknown[]) {
    (w.clarity!.q = w.clarity!.q || []).push(args);
  };
  const script = document.createElement("script");
  script.id = "abv-clarity";
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}
import { Router } from "express";

const router = Router();

const EXTERNAL_API =
  "https://members.attractionbyvideo.com/api/public/site-config";

const DEFAULTS = {
  date: "May 14th 2029",
  time: "11:00 AM MST",
  name: "5 YouTube Mistakes Keeping You Invisible to Your Best Clients",
  price: "Absolutely FREE!",
  link: "",
  replayLink: "",
  group: "",
  calendarLink: "",
  bookingLink: "",
  offerLink: "",
  spotsAvailable: true,
  registrationOpen: true,
};

async function getExternalConfig(): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(EXTERNAL_API, {
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        webinar?: Record<string, unknown>;
      };
      return data?.webinar ?? null;
    }
  } catch {
    // fall through
  }
  return null;
}

// Public endpoint — proxies the members site settings server-side (avoids
// browser CORS restrictions), falls back to defaults. Webinar details are
// managed in the members site admin; the old local database override was
// never populated in production and was removed in the Vercel move.
router.get("/public/site-config", async (_req, res) => {
  const external = await getExternalConfig();
  res.json({ webinar: { ...DEFAULTS, ...(external ?? {}) } });
});

export default router;

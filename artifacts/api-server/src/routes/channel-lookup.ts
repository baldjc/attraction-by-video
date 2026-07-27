import { Router, type IRouter } from "express";
import rateLimit from "express-rate-limit";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler(_req, res) {
    res.status(429).json({ error: "Too many requests — try again in a minute." });
  },
});

interface ChannelResult {
  channelId: string;
  title: string;
  handle: string;
  thumbnailUrl: string;
  subscriberCount: string;
  videoCount: string;
  canonicalUrl: string;
}

function formatCount(n: string | undefined): string {
  if (!n) return "0";
  const num = parseInt(n, 10);
  if (isNaN(num)) return "0";
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

function toChannelResult(item: {
  id?: string | { kind?: string; channelId?: string };
  snippet?: {
    channelId?: string;
    title?: string;
    customUrl?: string;
    thumbnails?: { default?: { url?: string }; medium?: { url?: string } };
  };
  statistics?: { subscriberCount?: string; videoCount?: string };
}): ChannelResult {
  const id =
    typeof item.id === "string"
      ? item.id
      : (item.id?.channelId ?? item.snippet?.channelId ?? "");
  const handle = item.snippet?.customUrl
    ? item.snippet.customUrl.startsWith("@")
      ? item.snippet.customUrl
      : `@${item.snippet.customUrl}`
    : "";
  return {
    channelId: id,
    title: item.snippet?.title ?? "",
    handle,
    thumbnailUrl:
      item.snippet?.thumbnails?.medium?.url ??
      item.snippet?.thumbnails?.default?.url ??
      "",
    subscriberCount: formatCount(item.statistics?.subscriberCount),
    videoCount: formatCount(item.statistics?.videoCount),
    canonicalUrl: handle
      ? `https://www.youtube.com/${handle}`
      : `https://www.youtube.com/channel/${id}`,
  };
}

async function ytFetch(path: string): Promise<unknown> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY not configured");
  const url = `https://www.googleapis.com/youtube/v3${path}${path.includes("?") ? "&" : "?"}key=${key}`;
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`YouTube API ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

function extractHandleOrId(input: string): { handle?: string; channelId?: string; customUrl?: string } | null {
  try {
    // Bare @handle (no URL)
    if (/^@[\w.-]+$/.test(input.trim())) {
      return { handle: input.trim() };
    }

    const url = new URL(input.includes("://") ? input : `https://${input}`);
    if (!url.hostname.includes("youtube.com") && !url.hostname.includes("youtu.be")) {
      return null;
    }

    const path = url.pathname;

    // /channel/<id>
    const channelMatch = path.match(/^\/channel\/(UC[\w-]{22})/);
    if (channelMatch) return { channelId: channelMatch[1] };

    // /@handle
    const atMatch = path.match(/^\/@([\w.-]+)/);
    if (atMatch) return { handle: `@${atMatch[1]}` };

    // /c/<custom> or /user/<username>
    const cMatch = path.match(/^\/(?:c|user)\/([\w.-]+)/);
    if (cMatch) return { customUrl: cMatch[1] };
  } catch {
    // not a URL — might be a bare @handle already handled above
  }
  return null;
}

function isVideoLink(input: string): boolean {
  return (
    /youtube\.com\/watch\?v=/.test(input) ||
    /youtube\.com\/shorts\//.test(input) ||
    /youtu\.be\/[\w-]{11}/.test(input)
  );
}

async function resolveChannel(input: string): Promise<{ channels: ChannelResult[] } | { degraded: true }> {
  const parsed = extractHandleOrId(input);
  if (!parsed) return { channels: [] };

  try {
    if (parsed.channelId) {
      const data = await ytFetch(
        `/channels?part=snippet,statistics&id=${encodeURIComponent(parsed.channelId)}`
      ) as { items?: unknown[] };
      const items = (data?.items ?? []) as Parameters<typeof toChannelResult>[0][];
      return { channels: items.map(toChannelResult) };
    }

    if (parsed.handle) {
      const data = await ytFetch(
        `/channels?part=snippet,statistics&forHandle=${encodeURIComponent(parsed.handle)}`
      ) as { items?: unknown[] };
      const items = (data?.items ?? []) as Parameters<typeof toChannelResult>[0][];
      return { channels: items.map(toChannelResult) };
    }

    if (parsed.customUrl) {
      // Fall through to search — custom URLs aren't directly resolvable without search
      const data = await ytFetch(
        `/search?part=snippet&type=channel&q=${encodeURIComponent(parsed.customUrl)}&maxResults=3`
      ) as { items?: unknown[] };
      const items = (data?.items ?? []) as Parameters<typeof toChannelResult>[0][];
      if (!items.length) return { channels: [] };

      const ids = items
        .map((i) => (typeof i.id === "object" ? i.id?.channelId : i.id))
        .filter(Boolean)
        .join(",");
      const detailed = await ytFetch(
        `/channels?part=snippet,statistics&id=${encodeURIComponent(ids)}`
      ) as { items?: unknown[] };
      const detailedItems = (detailed?.items ?? []) as Parameters<typeof toChannelResult>[0][];
      return { channels: detailedItems.map(toChannelResult).slice(0, 1) };
    }
  } catch (err) {
    logger.warn({ err }, "YouTube resolve degraded");
    return { degraded: true };
  }
  return { channels: [] };
}

async function searchChannels(query: string): Promise<{ channels: ChannelResult[] } | { degraded: true }> {
  try {
    const searchData = await ytFetch(
      `/search?part=snippet&type=channel&q=${encodeURIComponent(query)}&maxResults=5`
    ) as { items?: unknown[] };
    const searchItems = (searchData?.items ?? []) as Parameters<typeof toChannelResult>[0][];
    if (!searchItems.length) return { channels: [] };

    const ids = searchItems
      .map((i) => (typeof i.id === "object" ? i.id?.channelId : i.id))
      .filter(Boolean)
      .join(",");

    const detailed = await ytFetch(
      `/channels?part=snippet,statistics&id=${encodeURIComponent(ids)}`
    ) as { items?: unknown[] };
    const detailedItems = (detailed?.items ?? []) as Parameters<typeof toChannelResult>[0][];
    return { channels: detailedItems.map(toChannelResult) };
  } catch (err) {
    logger.warn({ err }, "YouTube search degraded");
    return { degraded: true };
  }
}

router.post("/channel-lookup", limiter, async (req, res): Promise<void> => {
  const { input, mode } = req.body as { input?: string; mode?: string };

  if (!input || typeof input !== "string" || input.trim().length < 3) {
    res.status(400).json({ error: "Input must be at least 3 characters." });
    return;
  }

  if (isVideoLink(input)) {
    res.json({ videoLink: true });
    return;
  }

  if (mode === "resolve") {
    const result = await resolveChannel(input.trim());
    res.json(result);
    return;
  }

  // Default: search
  const result = await searchChannels(input.trim());
  res.json(result);
});

export default router;

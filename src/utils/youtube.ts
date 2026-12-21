// Latest-video loading for the Video tab + watched history.
//
// No YouTube API key: we try the public channel RSS feed client-side with a
// short timeout. YouTube does not send CORS headers on that feed, so in many
// browsers the fetch is blocked — that is expected and handled: callers fall
// back to the uploads-playlist embed + curated videos, and any previously
// cached RSS result (localStorage) is shown offline.

import type { YoutubeChannel } from '../data/youtubeChannels';

export interface LatestVideo {
  videoId: string;
  title: string;
  published?: string;
}

const RSS_CACHE_KEY = 'myjft_yt_rss_cache_v1';
const WATCHED_KEY = 'myjft_yt_watched_v1';
const RSS_TIMEOUT_MS = 6000;

type RssCache = Record<string, { fetchedAt: number; videos: LatestVideo[] }>;

function loadRssCache(): RssCache {
  try {
    const raw = localStorage.getItem(RSS_CACHE_KEY);
    if (raw) return JSON.parse(raw) as RssCache;
  } catch {
    // ignore
  }
  return {};
}

export function cachedLatestVideos(channelId: string): LatestVideo[] {
  return loadRssCache()[channelId]?.videos ?? [];
}

function parseRss(xml: string): LatestVideo[] {
  const videos: LatestVideo[] = [];
  const entries = xml.split('<entry>').slice(1);
  for (const entry of entries) {
    const id = entry.match(/<yt:videoId>([\w-]+)<\/yt:videoId>/)?.[1];
    const title = entry
      .match(/<title>([^<]*)<\/title>/)?.[1]
      ?.replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');
    const published = entry.match(/<published>([^<]*)<\/published>/)?.[1];
    if (id && title) videos.push({ videoId: id, title, published });
    if (videos.length >= 12) break;
  }
  return videos;
}

/**
 * Try to refresh latest videos from RSS. Resolves to the fresh list, or null
 * when blocked/offline (caller keeps cache/curated/playlist fallback).
 */
export async function fetchLatestVideos(ch: YoutubeChannel): Promise<LatestVideo[] | null> {
  if (!ch.channelId || typeof fetch !== 'function') return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), RSS_TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${ch.channelId}`,
      { signal: controller.signal },
    );
    if (!res.ok) return null;
    const videos = parseRss(await res.text());
    if (videos.length === 0) return null;
    const cache = loadRssCache();
    cache[ch.channelId] = { fetchedAt: Date.now(), videos };
    try {
      localStorage.setItem(RSS_CACHE_KEY, JSON.stringify(cache));
    } catch {
      // quota — ignore
    }
    return videos;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

// ---------- Watched history ----------

export function loadWatched(): string[] {
  try {
    const raw = localStorage.getItem(WATCHED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter((x): x is string => typeof x === 'string').slice(-500);
      }
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveWatched(ids: string[]): void {
  try {
    localStorage.setItem(WATCHED_KEY, JSON.stringify(ids.slice(-500)));
  } catch {
    // ignore
  }
}

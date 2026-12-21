import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ExternalLink, Link2, Plus, Repeat, Trash2 } from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst';

// TikTok Shorts inside the app via the official Embed Player iframe
// (https://www.tiktok.com/player/v1/{post_id}) and profile embeds via
// oEmbed (no API key). Lahiru pastes his own video/profile links; they are
// saved on-device. Embeds cannot background/lock-screen play — the
// open-in-TikTok button covers that.

interface TiktokEntry {
  type: 'video' | 'profile';
  /** post id for videos, username (no @) for profiles */
  id: string;
  url: string;
  addedAt: number;
}

const STORAGE_KEY = 'myjft_tiktok_links_v1';

// Pre-loaded curated TikTok channels — zero setup for Lahiru. Profile embeds
// auto-show each creator's latest ~10 videos and stay current on their own.
interface CuratedTiktokChannel {
  username: string;
  name: string;
  emoji: string;
  category: 'jft' | 'kaiwa' | 'beginner';
  si: string;
}

const CURATED_CHANNELS: CuratedTiktokChannel[] = [
  {
    username: 'jftskillpreparation',
    name: 'JFT Skill Preparation',
    emoji: '🎯',
    category: 'jft',
    si: 'JFT/JLPT basic, දිනපතා භාවිතය — විභාගයට කෙලින්ම ගැලපෙනවා.',
  },
  {
    username: 'rinrin.minato',
    name: 'Minato Rin Sensei',
    emoji: '💬',
    category: 'kaiwa',
    si: 'කයිවා + JLPT — කතා කරන ජපන් පුහුණුවට.',
  },
  {
    username: 'jairasensei',
    name: 'Jaira Sensei',
    emoji: '⭐',
    category: 'kaiwa',
    si: 'Followers ලක්ෂයක් විතර ඉන්න ජපන් sensei කෙනෙක්.',
  },
  {
    username: 'michi.japanese.se',
    name: 'Michi Japanese Sensei',
    emoji: '🌱',
    category: 'beginner',
    si: 'Beginner ලට ලේසි ජපන් පාඩම්.',
  },
  {
    username: 'senseijepangserisa',
    name: 'Sensei Jepang Serisa',
    emoji: '🗣️',
    category: 'beginner',
    si: 'Native ජපන් කතා කරන විදිය අහන්න.',
  },
];

const TIKTOK_CATEGORIES = [
  { id: 'all', label: 'All · ඔක්කොම' },
  { id: 'jft', label: '🎯 JFT' },
  { id: 'kaiwa', label: '💬 Kaiwa' },
  { id: 'beginner', label: '🌱 Beginner' },
] as const;

function loadEntries(): TiktokEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (e): e is TiktokEntry =>
            !!e &&
            typeof e === 'object' &&
            ((e as TiktokEntry).type === 'video' || (e as TiktokEntry).type === 'profile') &&
            typeof (e as TiktokEntry).id === 'string',
        );
      }
    }
  } catch {
    // ignore
  }
  return [];
}

function saveEntries(entries: TiktokEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-100)));
  } catch {
    // ignore
  }
}

/** Parse a pasted TikTok URL into a video post id or profile username. */
export function parseTiktokUrl(input: string): TiktokEntry | null {
  const text = input.trim();
  if (!text) return null;
  const videoMatch = text.match(/tiktok\.com\/(?:@[\w.-]+\/)?video\/(\d{6,})/i);
  if (videoMatch) {
    return {
      type: 'video',
      id: videoMatch[1],
      url: `https://www.tiktok.com/video/${videoMatch[1]}`,
      addedAt: Date.now(),
    };
  }
  const profileMatch = text.match(/tiktok\.com\/@([\w.-]+)/i);
  if (profileMatch) {
    const username = profileMatch[1].replace(/\/$/, '');
    return {
      type: 'profile',
      id: username,
      url: `https://www.tiktok.com/@${username}`,
      addedAt: Date.now(),
    };
  }
  return null;
}

interface TiktokShortsProps {
  /** Done on a short = +1 daily listening (unlimited, keeps counting). */
  onShortDone: (id: string) => void;
}

export const TiktokShorts: React.FC<TiktokShortsProps> = ({ onShortDone }) => {
  const [entries, setEntries] = useState<TiktokEntry[]>(() => loadEntries());
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [currentVideo, setCurrentVideo] = useState<string | null>(null);
  const [loop, setLoop] = useState(true);
  const [burst, setBurst] = useState(0);
  const [profileEmbeds, setProfileEmbeds] = useState<Record<string, string | null>>({});
  const [ttCategory, setTtCategory] = useState<'all' | 'jft' | 'kaiwa' | 'beginner'>('all');
  const [activeChannel, setActiveChannel] = useState<string>(CURATED_CHANNELS[0].username);

  const videos = useMemo(() => entries.filter((e) => e.type === 'video'), [entries]);
  const profiles = useMemo(() => entries.filter((e) => e.type === 'profile'), [entries]);
  const currentIndex = videos.findIndex((v) => v.id === currentVideo);

  // Profile embeds via oEmbed (no key). Only accept tiktok.com iframe srcs.
  useEffect(() => {
    let cancelled = false;
    const allProfiles = [
      ...CURATED_CHANNELS.map((c) => ({ id: c.username, url: `https://www.tiktok.com/@${c.username}` })),
      ...profiles,
    ];
    for (const profile of allProfiles) {
      if (profile.id in profileEmbeds) continue;
      fetch(
        `https://www.tiktok.com/oembed?url=${encodeURIComponent(profile.url)}`,
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { html?: string } | null) => {
          if (cancelled) return;
          const src = data?.html?.match(/src="([^"]+)"/)?.[1]?.replace(/&amp;/g, '&');
          const safe =
            src && /^https:\/\/www\.tiktok\.com\//.test(src) ? src : null;
          setProfileEmbeds((prev) => ({ ...prev, [profile.id]: safe }));
        })
        .catch(() => {
          if (!cancelled) {
            setProfileEmbeds((prev) => ({ ...prev, [profile.id]: null }));
          }
        });
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles]);

  const addLink = () => {
    const parsed = parseTiktokUrl(input);
    if (!parsed) {
      setError(
        'මේ link එක තේරුම් ගන්න බෑ. TikTok video එකක හරි profile එකක හරි link එක paste කරන්න. (vm.tiktok.com කෙටි link නම්, මුලින් browser එකේ open කරලා සම්පූර්ණ link එක ගන්න.)',
      );
      return;
    }
    setError(null);
    setInput('');
    setEntries((prev) => {
      if (prev.some((e) => e.type === parsed.type && e.id === parsed.id)) return prev;
      const next = [...prev, parsed];
      saveEntries(next);
      return next;
    });
    if (parsed.type === 'video') setCurrentVideo(parsed.id);
  };

  const removeEntry = (entry: TiktokEntry) => {
    setEntries((prev) => {
      const next = prev.filter((e) => !(e.type === entry.type && e.id === entry.id));
      saveEntries(next);
      return next;
    });
    if (currentVideo === entry.id) setCurrentVideo(null);
  };

  const step = (delta: number) => {
    if (videos.length === 0) return;
    const next =
      currentIndex < 0
        ? videos[0]
        : videos[(currentIndex + delta + videos.length) % videos.length];
    setCurrentVideo(next.id);
  };

  const playlistParam = videos
    .filter((v) => v.id !== currentVideo)
    .map((v) => v.id)
    .slice(0, 20)
    .join(',');

  return (
    <section className="relative rounded-3xl border border-slate-200 bg-white p-4">
      {burst > 0 && <ConfettiBurst key={burst} pieces={22} />}
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-700">
        <span className="text-base">🎵</span> TikTok Shorts · කෙටි වීඩියෝ
      </div>
      <p className="font-si mt-1 text-[12px] leading-relaxed text-slate-600">
        Channels ටික auto load වෙනවා — අලුත්ම videos තනියම update වෙනවා,
        ඔයාට මුකුත් කරන්න නෑ. Channel එකක් tap කළාම app එක ඇතුළේම බලන්න
        පුළුවන්. 🔒 Screen එක lock කරලා අහන්න නම් TikTok app එකෙන් open
        කරන්න වෙනවා.
      </p>

      {/* Curated auto channels */}
      <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {TIKTOK_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setTtCategory(cat.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
              ttCategory === cat.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
      <div className="mt-2 space-y-2">
        {CURATED_CHANNELS.filter(
          (c) => ttCategory === 'all' || c.category === ttCategory,
        ).map((ch) => {
          const active = activeChannel === ch.username;
          const embedSrc = profileEmbeds[ch.username];
          return (
            <div
              key={ch.username}
              className={`rounded-2xl border p-3 ${
                active ? 'border-emerald-300 bg-emerald-50/60' : 'border-slate-100 bg-slate-50'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveChannel(active ? '' : ch.username)}
                className="flex w-full items-center gap-2.5 text-left"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-teal-700 text-base text-white">
                  {ch.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-extrabold text-slate-900">
                    {ch.name}
                  </span>
                  <span className="block text-[10px] font-bold text-slate-400">
                    @{ch.username}
                  </span>
                  <span className="font-si block text-[11px] leading-snug text-slate-600">
                    {ch.si}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-white">
                  {active ? 'වහන්න' : '▶ බලන්න'}
                </span>
              </button>
              {active &&
                (embedSrc ? (
                  <div className="relative mx-auto mt-2.5 aspect-[9/16] max-h-[560px] w-full max-w-[340px] overflow-hidden rounded-3xl bg-black">
                    <iframe
                      title={`TikTok @${ch.username}`}
                      src={embedSrc}
                      className="absolute inset-0 h-full w-full"
                      allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <p className="font-si mt-2 text-[11px] text-slate-500">
                    {ch.username in profileEmbeds
                      ? 'මෙතන load වුණේ නෑ — TikTok app එකෙන් බලන්න.'
                      : 'Load වෙනවා…'}
                  </p>
                ))}
              {active && (
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onShortDone(`tiktok-channel-${ch.username}`);
                      setBurst((b) => b + 1);
                    }}
                    className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2 py-2.5 text-[11px] font-bold text-white transition active:scale-[0.98]"
                  >
                    <Check className="h-4 w-4" /> Done (+1 listening)
                  </button>
                  <a
                    href={`https://www.tiktok.com/@${ch.username}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1 rounded-xl bg-rose-600 px-2 py-2.5 text-[11px] font-bold text-white transition active:scale-[0.98]"
                  >
                    🔒 Lock screen (TikTok app)
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="font-si mt-2 text-[11px] text-slate-500">
        ඊළඟ channel එකට යන්න උඩින් වෙන channel එකක් tap කරන්න — සීමාවක් නෑ,
        ඕන තරම් බලන්න පුළුවන්. ♾️
      </p>

      {/* Optional extra: add your own link (not required) */}
      <div className="font-si mt-4 text-[11px] font-bold text-slate-400">
        ඕන නම් විතරක්: ඔයාගේම TikTok link එකක් add කරන්න (අවශ්‍ය නෑ)
      </div>
      <div className="mt-1.5 flex gap-2">
        <div className="relative flex-1">
          <Link2 className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addLink()}
            placeholder="TikTok link එක paste කරන්න…"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-[12px] font-medium text-slate-800 outline-none focus:border-emerald-400"
          />
        </div>
        <button
          type="button"
          onClick={addLink}
          className="flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white transition active:scale-95"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
      {error && (
        <p className="font-si mt-2 rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-700">
          {error}
        </p>
      )}


      {/* Vertical player */}
      {currentVideo && (
        <div className="mt-3">
          <div className="relative mx-auto aspect-[9/16] max-h-[560px] w-full max-w-[340px] overflow-hidden rounded-3xl bg-black">
            <iframe
              key={`${currentVideo}-${loop ? 'loop' : 'once'}`}
              title="TikTok short"
              src={`https://www.tiktok.com/player/v1/${currentVideo}?autoplay=1&loop=${
                loop ? 1 : 0
              }&music_info=1&description=1${
                playlistParam ? `&playlist=${playlistParam}` : ''
              }`}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
          <p className="font-si mt-2 text-center text-[11px] text-slate-500">
            Video එක play වෙන්නේ නැත්නම් (private/block කරලා නම්) TikTok app
            එකෙන් open කරන්න.
          </p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => step(-1)}
              className="flex items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-[11px] font-bold text-slate-700 transition active:scale-[0.98]"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <button
              type="button"
              onClick={() => {
                onShortDone(currentVideo);
                setBurst((b) => b + 1);
              }}
              className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2 py-2.5 text-[11px] font-bold text-white transition active:scale-[0.98]"
            >
              <Check className="h-4 w-4" /> Done
            </button>
            <button
              type="button"
              onClick={() => setLoop((v) => !v)}
              className={`flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-bold transition active:scale-[0.98] ${
                loop
                  ? 'bg-teal-600 text-white'
                  : 'border border-teal-300 bg-teal-50 text-teal-800'
              }`}
            >
              <Repeat className="h-4 w-4" /> Loop
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="flex items-center justify-center gap-0.5 rounded-xl bg-slate-900 px-2 py-2.5 text-[11px] font-bold text-white transition active:scale-[0.98]"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <a
            href={`https://www.tiktok.com/video/${currentVideo}`}
            target="_blank"
            rel="noreferrer"
            className="mt-1.5 flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98]"
          >
            🔒 Lock screen අහන්න (TikTok app) <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* Saved videos list */}
      {videos.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {videos.map((v, i) => (
            <div
              key={v.id}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                v.id === currentVideo
                  ? 'border-emerald-300 bg-emerald-50'
                  : 'border-slate-100 bg-slate-50'
              }`}
            >
              <button
                type="button"
                onClick={() => setCurrentVideo(v.id)}
                className="min-w-0 flex-1 truncate text-left text-[12px] font-bold text-slate-700"
              >
                🎵 Short {i + 1} · {v.id.slice(-6)}
              </button>
              <button
                type="button"
                aria-label="Remove"
                onClick={() => removeEntry(v)}
                className="shrink-0 rounded-lg p-1.5 text-slate-400 transition active:scale-90 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Profile embeds */}
      {profiles.map((profile) => (
        <div key={profile.id} className="mt-3 rounded-2xl border border-slate-100 bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[13px] font-extrabold text-slate-800">
              @{profile.id}
            </span>
            <button
              type="button"
              aria-label="Remove profile"
              onClick={() => removeEntry(profile)}
              className="shrink-0 rounded-lg p-1.5 text-slate-400 transition active:scale-90 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          {profileEmbeds[profile.id] ? (
            <div className="relative mx-auto mt-2 aspect-[9/16] max-h-[560px] w-full max-w-[340px] overflow-hidden rounded-3xl bg-black">
              <iframe
                title={`TikTok @${profile.id}`}
                src={profileEmbeds[profile.id] as string}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <p className="font-si mt-1 text-[11px] text-slate-500">
              Profile එක මෙතන load වුණේ නෑ — TikTok app එකෙන් බලන්න.
            </p>
          )}
          <a
            href={profile.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98]"
          >
            🔒 TikTok app එකේ open කරන්න <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      ))}
    </section>
  );
};

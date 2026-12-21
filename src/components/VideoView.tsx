import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  ListVideo,
  Lock,
  Play,
  Repeat,
  Shuffle,
  SkipForward,
  WifiOff,
  Youtube,
} from 'lucide-react';
import {
  VIDEO_CATEGORIES,
  YOUTUBE_CHANNELS,
  channelVideosUrl,
  thumbUrl,
  uploadsPlaylistId,
  watchUrl,
  type CuratedVideo,
  type VideoCategoryId,
  type YoutubeChannel,
} from '../data/youtubeChannels';
import {
  cachedLatestVideos,
  fetchLatestVideos,
  loadWatched,
  saveWatched,
  type LatestVideo,
} from '../utils/youtube';
import { ConfettiBurst } from './ConfettiBurst';
import { TiktokShorts } from './TiktokShorts';
import { SINHALA_CATEGORIES, SINHALA_JFT_VIDEOS, type SinhalaCategoryId } from '../data/sinhalaJft';

interface VideoViewProps {
  initialCategory?: VideoCategoryId | 'all';
  initialChannelId?: string | null;
  /** Bump to re-apply initialCategory/initialChannelId (dashboard deep link). */
  focusNonce?: number;
  /** Called when a video is marked Done (daily listening +1, once per day). */
  onVideoDone: (videoId: string) => void;
}

interface PlayingVideo {
  videoId: string;
  title: string;
  channel: { name: string; handle: string; emoji: string };
}

export const VideoView: React.FC<VideoViewProps> = ({
  initialCategory = 'all',
  initialChannelId = null,
  focusNonce = 0,
  onVideoDone,
}) => {
  const [category, setCategory] = useState<VideoCategoryId | 'all'>(initialCategory);
  const [focusChannel, setFocusChannel] = useState<string | null>(initialChannelId);
  const [playing, setPlaying] = useState<PlayingVideo | null>(null);
  const [loop, setLoop] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [playlistChannel, setPlaylistChannel] = useState<string | null>(null);
  const [latest, setLatest] = useState<Record<string, LatestVideo[]>>(() => {
    const init: Record<string, LatestVideo[]> = {};
    for (const ch of YOUTUBE_CHANNELS) {
      if (ch.channelId) init[ch.id] = cachedLatestVideos(ch.channelId);
    }
    return init;
  });
  const [watched, setWatched] = useState<string[]>(() => loadWatched());
  const [burst, setBurst] = useState(0);
  const [embedError, setEmbedError] = useState(false);
  const [sinhalaCat, setSinhalaCat] = useState<SinhalaCategoryId | 'all'>('all');
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const playerRef = useRef<HTMLDivElement | null>(null);

  // Dashboard deep link: jump to the picked channel/category.
  useEffect(() => {
    if (focusNonce > 0) {
      setCategory(initialCategory);
      setFocusChannel(initialChannelId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusNonce]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // Best-effort RSS refresh (blocked by CORS in many browsers — fallback UI
  // covers that; cached results keep working offline).
  useEffect(() => {
    let cancelled = false;
    for (const ch of YOUTUBE_CHANNELS) {
      if (!ch.channelId) continue;
      void fetchLatestVideos(ch).then((videos) => {
        if (!cancelled && videos && videos.length > 0) {
          setLatest((prev) => ({ ...prev, [ch.id]: videos }));
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const channels = useMemo(() => {
    const inCategory =
      category === 'all'
        ? YOUTUBE_CHANNELS
        : YOUTUBE_CHANNELS.filter((c) => c.categories.includes(category));
    if (!focusChannel) return inCategory;
    return [...inCategory].sort((a, b) =>
      a.id === focusChannel ? -1 : b.id === focusChannel ? 1 : 0,
    );
  }, [category, focusChannel]);

  const markWatched = (videoId: string) => {
    setWatched((prev) => {
      if (prev.includes(videoId)) return prev;
      const next = [...prev, videoId];
      saveWatched(next);
      return next;
    });
  };

  const playVideo = (video: CuratedVideo, channel: { name: string; handle: string; emoji: string }) => {
    setEmbedError(false);
    setPlaying({ videoId: video.videoId, title: video.title, channel });
    setLoop(false);
    window.setTimeout(
      () => playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      60,
    );
  };

  const doneVideo = (videoId: string) => {
    markWatched(videoId);
    onVideoDone(videoId);
    setBurst((b) => b + 1);
  };

  const videosFor = (ch: YoutubeChannel): CuratedVideo[] => {
    const seen = new Set<string>();
    const merged: CuratedVideo[] = [];
    for (const v of [...(latest[ch.id] ?? []), ...ch.curated]) {
      if (seen.has(v.videoId)) continue;
      seen.add(v.videoId);
      merged.push({ videoId: v.videoId, title: v.title });
    }
    return merged.slice(0, 8);
  };

  // Unlimited practice queue: every known video across all channels.
  const queue = useMemo(() => {
    const all: Array<{ video: CuratedVideo; channel: YoutubeChannel }> = [];
    for (const ch of YOUTUBE_CHANNELS) {
      for (const video of videosFor(ch)) all.push({ video, channel: ch });
    }
    for (const v of SINHALA_JFT_VIDEOS) {
      all.push({ video: { videoId: v.videoId, title: v.title }, channel: { name: v.channel, handle: '🇱🇰 Sinhala JFT', emoji: '🇱🇰' } as unknown as YoutubeChannel });
    }
    return all;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest]);

  const nextInQueue = () => {
    if (queue.length === 0) return;
    if (shuffle || !playing) {
      const unwatched = queue.filter((q) => !watched.includes(q.video.videoId));
      const pool = unwatched.length > 0 ? unwatched : queue;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      playVideo(pick.video, pick.channel);
      return;
    }
    const idx = queue.findIndex((q) => q.video.videoId === playing.videoId);
    const next = queue[(idx + 1 + queue.length) % queue.length];
    playVideo(next.video, next.channel);
  };

  // Detect embedding-disabled videos via YouTube IFrame API postMessage.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!String(e.origin).includes('youtube')) return;
      try {
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (data?.event === 'onError' && [101, 150, 100, 5].includes(Number(data.info))) setEmbedError(true);
      } catch { /* ignore */ }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const sinhalaVideos = SINHALA_JFT_VIDEOS.filter((v) => sinhalaCat === 'all' || v.category === sinhalaCat);
  const nextSinhala = () => {
    if (!sinhalaVideos.length) return;
    const idx = playing ? sinhalaVideos.findIndex((v) => v.videoId === playing.videoId) : -1;
    const v = sinhalaVideos[(idx + 1 + sinhalaVideos.length) % sinhalaVideos.length];
    playVideo({ videoId: v.videoId, title: v.title }, { name: v.channel, handle: '🇱🇰 Sinhala JFT', emoji: '🇱🇰' });
  };

  return (
    <div className="animate-fade-slide space-y-4">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-red-600 to-emerald-700 p-4 text-white">
        <div className="pointer-events-none absolute -right-4 -top-6 text-[92px] opacity-20 anim-bounce-soft">
          📺
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-rose-100">
          <Youtube className="h-4 w-4" /> YouTube Daily Practice
        </div>
        <h2 className="mt-1 text-xl font-extrabold">Video · どうが</h2>
        <p className="font-si mt-1 max-w-[85%] text-[12px] leading-relaxed text-rose-50">
          ▶️ App එක ඇතුළේ බලන්න පුළුවන්. 🔒 Screen එක lock කරලා අහන්න ඕන නම්
          “Lock screen අහන්න” ඔබන්න — YouTube app එක open වෙනවා, Premium එකෙන්
          lock කරලත් ඇහෙනවා.
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
          <Check className="h-3.5 w-3.5" /> Videos watched: {watched.length}
        </div>
      </section>

      {!online && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[12px] font-semibold text-amber-900">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span className="font-si">
            Internet නෑ — ලැයිස්තුව පේනවා, ඒත් video play කරන්න internet ඕන.
          </span>
        </div>
      )}

      {/* Unlimited practice — no daily cap */}
      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[12px] font-extrabold text-emerald-900">
              ♾️ Unlimited Practice
            </div>
            <p className="font-si text-[11px] text-emerald-800">
              සීමාවක් නෑ — බලපු ඒවා ආයෙත් බලන්න පුළුවන්, Done ගණන target එක
              පැනලත් එකතු වෙනවා.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShuffle((v) => !v)}
            className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
              shuffle ? 'bg-emerald-600 text-white' : 'border border-emerald-300 bg-white text-emerald-800'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" /> Shuffle {shuffle ? 'ON' : 'OFF'}
          </button>
        </div>
        <button
          type="button"
          onClick={nextInQueue}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98] hover:bg-emerald-500"
        >
          <SkipForward className="h-4 w-4" />{' '}
          {playing ? 'Next video එකට යන්න' : 'Endless practice පටන් ගන්න'}
        </button>
      </section>

      {/* Player */}
      {playing && (
        <section
          ref={playerRef}
          className="relative scroll-mt-32 rounded-3xl border border-emerald-200 bg-white p-3"
        >
          {burst > 0 && <ConfettiBurst key={burst} pieces={26} />}
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
            <iframe
              key={`${playing.videoId}-${loop ? 'loop' : 'once'}`}
              title={playing.title}
              src={`https://www.youtube.com/embed/${playing.videoId}?autoplay=1&playsinline=1&rel=0&enablejsapi=1${
                loop ? `&loop=1&playlist=${playing.videoId}` : ''
              }`}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              onLoad={(e) => {
                try { e.currentTarget.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: playing.videoId }), '*'); } catch { /* ignore */ }
              }}
            />
          </div>
          {embedError && (
            <div className="font-si mt-2 rounded-2xl bg-rose-50 px-3 py-2.5 text-[12px] font-semibold text-rose-800">
              මේ video එක app එක ඇතුළේ play කරන්න channel එක ඉඩ දීලා නෑ.
              <a href={watchUrl(playing.videoId)} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white active:scale-[0.98]">▶️ YouTube app එකේ බලන්න</a>
              <button type="button" onClick={nextInQueue} className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white active:scale-[0.98]">⏭️ ඊළඟ video එකට යන්න</button>
            </div>
          )}
          <h3 className="mt-2.5 line-clamp-2 text-sm font-bold text-slate-900">
            {playing.title}
          </h3>
          <p className="text-[11px] font-semibold text-slate-500">
            {playing.channel.emoji} {playing.channel.name} · {playing.channel.handle}
          </p>
          <p className="font-si mt-1 text-[11px] text-slate-500">
            Video එක මෙතන play වෙන්නේ නැත්නම් (embed block කරලා නම්) පහළ
            YouTube button එක ඔබන්න. Speed එක player එකේ ⚙️ settings වලින්
            0.75x කරන්න පුළුවන් — shadowing වලට හොඳයි.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => doneVideo(playing.videoId)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98] hover:bg-emerald-500"
            >
              <Check className="h-4 w-4" /> Done ✓
            </button>
            <button
              type="button"
              onClick={() => setLoop((v) => !v)}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition active:scale-[0.98] ${
                loop
                  ? 'bg-teal-600 text-white'
                  : 'border border-teal-300 bg-teal-50 text-teal-800'
              }`}
            >
              <Repeat className="h-4 w-4" /> Loop {loop ? 'ON 🔁' : 'OFF'}
            </button>
            <a
              href={watchUrl(playing.videoId)}
              target="_blank"
              rel="noreferrer"
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98] hover:bg-rose-500"
            >
              <Lock className="h-4 w-4" /> 🔒 Lock screen අහන්න (YouTube app)
            </a>
            <button
              type="button"
              onClick={nextInQueue}
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98]"
            >
              <SkipForward className="h-4 w-4" /> Next video (unlimited)
            </button>
          </div>
        </section>
      )}

      {/* Category chips */}
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
            category === 'all'
              ? 'bg-emerald-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600'
          }`}
        >
          All · ඔක්කොම
        </button>
        {VIDEO_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
              category === cat.id
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Channel cards */}
      {channels.map((ch) => {
        const videos = videosFor(ch);
        const playlistId = uploadsPlaylistId(ch);
        const focused = focusChannel === ch.id;
        return (
          <section
            key={ch.id}
            className={`rounded-3xl border bg-white p-4 ${
              focused ? 'border-emerald-400 ring-2 ring-emerald-200' : 'border-slate-200'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-xl text-white">
                {ch.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-extrabold text-slate-900">{ch.name}</h3>
                <p className="text-[11px] font-semibold text-slate-400">{ch.handle}</p>
                <p className="font-si mt-1 text-[12px] leading-relaxed text-slate-600">
                  {ch.si}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {ch.categories.map((cid) => {
                    const cat = VIDEO_CATEGORIES.find((c) => c.id === cid);
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setCategory(cid)}
                        className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 transition active:scale-95"
                      >
                        {cat?.emoji} {cat?.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {videos.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {videos.map((v) => {
                  const isWatched = watched.includes(v.videoId);
                  return (
                    <button
                      key={v.videoId}
                      type="button"
                      onClick={() => playVideo(v, ch)}
                      className="group overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 text-left transition active:scale-[0.98]"
                    >
                      <span className="relative block aspect-video w-full overflow-hidden bg-slate-200">
                        <img
                          src={thumbUrl(v.videoId)}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600/90 text-white shadow transition group-hover:scale-110">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </span>
                        </span>
                        {isWatched && (
                          <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            <Check className="h-3 w-3" /> Watched
                          </span>
                        )}
                      </span>
                      <span className="line-clamp-2 px-2 py-1.5 text-[11px] font-semibold leading-snug text-slate-700">
                        {v.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : playlistId ? (
              <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-2xl bg-black">
                <iframe title={`${ch.name} latest uploads`} src={`https://www.youtube.com/embed/videoseries?list=${playlistId}&rel=0&playsinline=1`} className="absolute inset-0 h-full w-full" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
              </div>
            ) : (
              <p className="font-si mt-3 rounded-2xl bg-slate-50 px-3 py-2.5 text-[12px] text-slate-600">උඩ videos වලින් බලන්න.</p>
            )}

            {playlistChannel === ch.id && playlistId && (
              <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-2xl bg-black">
                <iframe
                  title={`${ch.name} latest uploads`}
                  src={`https://www.youtube.com/embed/videoseries?list=${playlistId}&rel=0&playsinline=1`}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2">
              {playlistId ? (
                <button
                  type="button"
                  onClick={() =>
                    setPlaylistChannel((cur) => (cur === ch.id ? null : ch.id))
                  }
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition active:scale-[0.98]"
                >
                  <ListVideo className="h-4 w-4" /> Latest videos
                </button>
              ) : (
                <span className="font-si flex items-center justify-center rounded-xl bg-slate-50 px-3 py-2.5 text-[11px] font-semibold text-slate-500">
                  උඩ videos වලින් බලන්න
                </span>
              )}
              <a
                href={channelVideosUrl(ch)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98] hover:bg-rose-500"
              >
                <Lock className="h-4 w-4" /> 🔒 Lock screen අහන්න
              </a>
            </div>
            <a
              href={channelVideosUrl(ch)}
              target="_blank"
              rel="noreferrer"
              className="mt-2 flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-400"
            >
              Channel එක YouTube එකේ open කරන්න <ExternalLink className="h-3 w-3" />
            </a>
          </section>
        );
      })}

      {/* Sinhala JFT latest videos */}
      <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-emerald-50 p-4">
        <div className="text-[11px] font-bold uppercase tracking-wide text-amber-800">🇱🇰 Sinhala JFT · සිංහලෙන්</div>
        <h3 className="mt-1 text-base font-extrabold text-slate-900">සිංහල JFT අලුත්ම videos</h3>
        <p className="font-si mt-1 text-[12px] text-slate-600">සිංහලෙන් පැහැදිලි කරන JFT/Irodori videos — category එක තෝරලා බලන්න, Next එකෙන් endless යන්න පුළුවන් ♾️</p>
        <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {SINHALA_CATEGORIES.map((cat) => (
            <button key={cat.id} type="button" onClick={() => setSinhalaCat(cat.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${sinhalaCat === cat.id ? 'bg-amber-600 text-white' : 'border border-amber-200 bg-white text-slate-600'}`}>
              {cat.label}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {sinhalaVideos.map((v) => (
            <button key={v.videoId} type="button"
              onClick={() => playVideo({ videoId: v.videoId, title: v.title }, { name: v.channel, handle: '🇱🇰 Sinhala JFT', emoji: '🇱🇰' })}
              className="group overflow-hidden rounded-2xl border border-amber-100 bg-white text-left transition active:scale-[0.98]">
              <span className="relative block aspect-video w-full overflow-hidden bg-slate-200">
                <img src={thumbUrl(v.videoId)} alt="" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600/90 text-white shadow transition group-hover:scale-110"><Play className="ml-0.5 h-4 w-4 fill-current" /></span></span>
                {watched.includes(v.videoId) && <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white"><Check className="h-3 w-3" /> Watched</span>}
              </span>
              <span className="line-clamp-2 px-2 py-1.5 text-[11px] font-semibold leading-snug text-slate-700">{v.title}</span>
              <span className="block px-2 pb-1.5 text-[10px] font-bold text-slate-400">{v.channel}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={nextSinhala} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.98]">
          <SkipForward className="h-4 w-4" /> Next Sinhala video (unlimited)
        </button>
      </section>
      <TiktokShorts onShortDone={onVideoDone} />
    </div>
  );
};

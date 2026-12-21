import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ExternalLink, Link2, Plus, Repeat, Trash2 } from 'lucide-react';
import { ConfettiBurst } from './ConfettiBurst';

// TikTok Shorts via official Embed Player iframe with curated REAL video IDs.
// (Profile oEmbed embeds don't play reliably in a PWA — replaced 21 Dec 2026
// after Lahiru reported TikTok not playing at all.)

interface CuratedChannel {
  username: string; name: string; emoji: string;
  category: 'jft' | 'kaiwa' | 'beginner'; si: string; videoIds: string[];
}
const CURATED_CHANNELS: CuratedChannel[] = [
  { username: 'jftraining', name: 'JF Training', emoji: '🎯', category: 'jft', si: 'JFT පුහුණු කෙටි වීඩියෝ.', videoIds: ['7719254611680447783', '7719214778094341409', '7715165615438286113', '7689945391214644512', '7620543405285854486', '7616726624314084611', '7615699162440469782', '7606005087558798615'] },
  { username: 'sajilonihongonp', name: 'Sajilo Nihongo', emoji: '📚', category: 'jft', si: 'JLPT N5/N4 Minna no Nihongo පාඩම්.', videoIds: ['7630953512947485959'] },
  { username: 'ezjapanese0', name: 'EZ-Japanese', emoji: '🎧', category: 'kaiwa', si: 'N5–N4 listening / කයිවා පුහුණුව.', videoIds: ['7594147835184942357'] },
  { username: 'daichi_japanese_teacher', name: 'Daichi Sensei', emoji: '💬', category: 'kaiwa', si: 'Real Japanese වචන භාවිතය.', videoIds: ['7603727361963642132'] },
  { username: 'japan.gura', name: 'Japan Gura', emoji: '🌱', category: 'beginner', si: 'N5 වචන, counters ලේසියෙන්.', videoIds: ['7645079732085607687'] },
  { username: 'gogonihon', name: 'Go! Go! Nihon', emoji: '⭐', category: 'beginner', si: 'JLPT N5 මූලික දේවල්.', videoIds: ['7267015898177817857'] },
  { username: 'nihongoplus', name: 'Nihongo Plus', emoji: '🗣️', category: 'beginner', si: 'Bai Sensei ජපන් tips.', videoIds: ['6988238636021976326'] },
  { username: 'mizumijapan', name: 'Mizumi Japanese', emoji: '🌸', category: 'beginner', si: 'N5/N4 speaking පුහුණුව.', videoIds: ['7615886890536946964'] },
];
const PROFILE_ONLY = [
  { username: 'jftskillpreparation', name: 'JFT Skill Preparation' },
  { username: 'rinrin.minato', name: 'Minato Rin Sensei' },
  { username: 'jairasensei', name: 'Jaira Sensei' },
  { username: 'michi.japanese.se', name: 'Michi Japanese Sensei' },
  { username: 'senseijepangserisa', name: 'Sensei Jepang Serisa' },
];
const CATEGORIES = [
  { id: 'all', label: 'All · ඔක්කොම' },
  { id: 'jft', label: '🎯 JFT' },
  { id: 'kaiwa', label: '💬 Kaiwa' },
  { id: 'beginner', label: '🌱 Beginner' },
] as const;
type Cat = (typeof CATEGORIES)[number]['id'];

const STORAGE_KEY = 'myjft_tiktok_links_v1';
interface SavedVideo { id: string; }
function loadSaved(): SavedVideo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw) as Array<{ type?: string; id?: string }>;
      if (Array.isArray(arr)) return arr.filter((e) => e?.type === 'video' && e.id).map((e) => ({ id: e.id as string }));
    }
  } catch { /* ignore */ }
  return [];
}

export const TiktokShorts: React.FC<{ onShortDone: (id: string) => void }> = ({ onShortDone }) => {
  const [category, setCategory] = useState<Cat>('all');
  const [index, setIndex] = useState(0);
  const [loop, setLoop] = useState(true);
  const [burst, setBurst] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [saved, setSaved] = useState<SavedVideo[]>(() => loadSaved());
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const queue = useMemo(() => {
    const items: Array<{ videoId: string; channel: CuratedChannel }> = [];
    for (const ch of CURATED_CHANNELS) {
      if (category !== 'all' && ch.category !== category) continue;
      for (const videoId of ch.videoIds) items.push({ videoId, channel: ch });
    }
    for (const s of saved) items.push({ videoId: s.id, channel: { username: '', name: 'ඔයා add කරපු එක', emoji: '🎵', category: 'beginner', si: '', videoIds: [] } });
    return items;
  }, [category, saved]);

  const current = queue.length ? queue[((index % queue.length) + queue.length) % queue.length] : null;

  useEffect(() => { setIndex(0); }, [category]);
  useEffect(() => {
    setLoaded(false); setTimedOut(false);
    const t = window.setTimeout(() => setTimedOut(true), 9000);
    return () => window.clearTimeout(t);
  }, [current?.videoId, loop]);

  const step = (d: number) => setIndex((i) => i + d);
  const addLink = () => {
    const m = input.trim().match(/tiktok\.com\/(?:@[\w.-]+\/)?video\/(\d{6,})/i);
    if (!m) { setError('Video link එකක් paste කරන්න (profile link මෙතන play වෙන්නේ නෑ).'); return; }
    setError(null); setInput('');
    setSaved((prev) => {
      if (prev.some((v) => v.id === m[1])) return prev;
      const next = [...prev, { id: m[1] }];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next.map((v) => ({ type: 'video', id: v.id })))); } catch { /* ignore */ }
      return next;
    });
  };
  const removeSaved = (id: string) => setSaved((prev) => {
    const next = prev.filter((v) => v.id !== id);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next.map((v) => ({ type: 'video', id: v.id })))); } catch { /* ignore */ }
    return next;
  });

  return (
    <section className="relative rounded-3xl border border-slate-200 bg-white p-4">
      {burst > 0 && <ConfettiBurst key={burst} pieces={22} />}
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-700">
        <span className="text-base">🎵</span> TikTok Shorts · කෙටි වීඩියෝ
      </div>
      <p className="font-si mt-1 text-[12px] leading-relaxed text-slate-600">
        ▶️ Play button එක ඔබලා app එක ඇතුළේම බලන්න. Next ඔබලා endless යන්න පුළුවන් ♾️
        🔒 Lock කරලා අහන්න නම් TikTok app එකෙන් open කරන්න.
      </p>
      <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {CATEGORIES.map((cat) => (
          <button key={cat.id} type="button" onClick={() => setCategory(cat.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${category === cat.id ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'}`}>
            {cat.label}
          </button>
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-1">
        {CURATED_CHANNELS.filter((c) => category === 'all' || c.category === category).map((ch) => (
          <button key={ch.username} type="button"
            onClick={() => { const i = queue.findIndex((q) => q.channel.username === ch.username); if (i >= 0) setIndex(i); }}
            className={`rounded-full px-2 py-1 text-[10px] font-bold transition active:scale-95 ${current?.channel.username === ch.username ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {ch.emoji} {ch.name} ({ch.videoIds.length})
          </button>
        ))}
      </div>

      {current && (
        <div className="mt-3">
          <div className="relative mx-auto aspect-[9/16] max-h-[560px] w-full max-w-[340px] overflow-hidden rounded-3xl bg-black">
            <iframe key={`${current.videoId}-${loop ? 'loop' : 'once'}`}
              title={`TikTok ${current.channel.name}`}
              src={`https://www.tiktok.com/player/v1/${current.videoId}?autoplay=0&loop=${loop ? 1 : 0}&description=1&music_info=1&controls=1`}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen onLoad={() => setLoaded(true)} />
            {!loaded && !timedOut && (
              <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[11px] font-bold text-white/80">Load වෙනවා…</div>
            )}
          </div>
          <p className="mt-2 text-center text-[12px] font-bold text-slate-800">
            {current.channel.emoji} {current.channel.name}
            {current.channel.username && <span className="text-slate-400"> · @{current.channel.username}</span>}
            <span className="text-slate-400"> · {(((index % queue.length) + queue.length) % queue.length) + 1}/{queue.length}</span>
          </p>
          {timedOut && !loaded && (
            <p className="font-si mt-1 rounded-xl bg-amber-50 px-3 py-2 text-center text-[11px] font-semibold text-amber-900">
              මේ video එක මෙතන load වුණේ නෑ වගේ — Next එකට යන්න, නැත්නම් TikTok app එකෙන් බලන්න.
            </p>
          )}
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            <button type="button" onClick={() => step(-1)} className="flex items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-[11px] font-bold text-slate-700 active:scale-[0.98]"><ChevronLeft className="h-4 w-4" /> Prev</button>
            <button type="button" onClick={() => { onShortDone(current.videoId); setBurst((b) => b + 1); }} className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2 py-2.5 text-[11px] font-bold text-white active:scale-[0.98]"><Check className="h-4 w-4" /> Done</button>
            <button type="button" onClick={() => setLoop((v) => !v)} className={`flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-bold active:scale-[0.98] ${loop ? 'bg-teal-600 text-white' : 'border border-teal-300 bg-teal-50 text-teal-800'}`}><Repeat className="h-4 w-4" /> Loop</button>
            <button type="button" onClick={() => step(1)} className="flex items-center justify-center gap-0.5 rounded-xl bg-slate-900 px-2 py-2.5 text-[11px] font-bold text-white active:scale-[0.98]">Next <ChevronRight className="h-4 w-4" /></button>
          </div>
          <a href={current.channel.username ? `https://www.tiktok.com/@${current.channel.username}/video/${current.videoId}` : `https://www.tiktok.com/video/${current.videoId}`}
            target="_blank" rel="noreferrer"
            className="mt-1.5 flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white active:scale-[0.98]">
            🔒 Lock screen අහන්න (TikTok app) <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      <div className="font-si mt-4 text-[11px] font-bold text-slate-400">තවත් channels (TikTok app එකේ බලන්න):</div>
      <div className="mt-1 flex flex-wrap gap-1">
        {PROFILE_ONLY.map((ch) => (
          <a key={ch.username} href={`https://www.tiktok.com/@${ch.username}`} target="_blank" rel="noreferrer"
            className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 active:scale-95">
            {ch.name} ↗
          </a>
        ))}
      </div>

      <div className="font-si mt-4 text-[11px] font-bold text-slate-400">ඕන නම් විතරක්: TikTok video link එකක් add කරන්න (අවශ්‍ය නෑ)</div>
      <div className="mt-1.5 flex gap-2">
        <div className="relative flex-1">
          <Link2 className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addLink()}
            placeholder="TikTok video link එක paste කරන්න…" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-[12px] font-medium text-slate-800 outline-none focus:border-emerald-400" />
        </div>
        <button type="button" onClick={addLink} className="flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white active:scale-95"><Plus className="h-4 w-4" /> Add</button>
      </div>
      {error && <p className="font-si mt-2 rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-700">{error}</p>}
      {saved.length > 0 && (
        <div className="mt-2 space-y-1">
          {saved.map((v) => (
            <div key={v.id} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-600">
              <span className="flex-1">🎵 …{v.id.slice(-6)}</span>
              <button type="button" aria-label="Remove" onClick={() => removeSaved(v.id)} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

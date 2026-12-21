// YouTube channels Lahiru picked for daily JFT practice (audited 21 Dec 2026).
// Latest videos are fetched client-side from the public RSS feed when a
// channelId is known; channels without a verified ID use curated videos +
// handle links. No API key anywhere.

export type VideoCategoryId =
  | 'jft-a2'
  | 'daily-kaiwa'
  | 'listening-shadowing'
  | 'sinhala'
  | 'mock-exams';

export interface VideoCategory {
  id: VideoCategoryId;
  label: string;
  si: string;
  emoji: string;
}

export const VIDEO_CATEGORIES: VideoCategory[] = [
  { id: 'jft-a2', label: 'JFT A2 Preparation', si: 'JFT A2 සූදානම', emoji: '🎯' },
  { id: 'daily-kaiwa', label: 'Daily Kaiwa', si: 'දිනපතා කයිවා', emoji: '💬' },
  { id: 'listening-shadowing', label: 'Listening & Shadowing', si: 'අහන්න + ශැඩෝ කරන්න', emoji: '🎧' },
  { id: 'sinhala', label: 'Sinhala Japanese Learning', si: 'සිංහලෙන් ජපන්', emoji: '🇱🇰' },
  { id: 'mock-exams', label: 'Mock Exams', si: 'මොක් විභාග', emoji: '📝' },
];

export interface CuratedVideo {
  videoId: string;
  title: string;
}

export interface YoutubeChannel {
  id: string;
  name: string;
  handle: string;
  /** Verified channel ID; undefined = use handle link + curated videos only. */
  channelId?: string;
  emoji: string;
  /** What this channel is for, in Sinhala. */
  si: string;
  categories: VideoCategoryId[];
  curated: CuratedVideo[];
}

export const YOUTUBE_CHANNELS: YoutubeChannel[] = [
  {
    id: 'takahashi',
    name: 'Takahashi Nihongo',
    handle: '@TakahashiNihongo',
    channelId: 'UC8-H0uCqYABGctxPjmPm18w',
    emoji: '⭐',
    si: 'JFT A1/A2 වලටම හදපු චැනල් එක. Irodori + පරණ ප්‍රශ්න පත්‍ර වලින් වචන, සවන්දීම, කයිවා, කියවීම පුහුණුව.',
    categories: ['jft-a2', 'mock-exams'],
    curated: [],
  },
  {
    id: 'saito',
    name: 'SaitoSensai',
    handle: '@SaitoSensai',
    channelId: 'UC3vam2Cq9mpaQIoQUWUX3rA',
    emoji: '⚡',
    si: 'JFT ව්‍යාකරණ, කන්ජි සහ මොක් ප්‍රශ්න. ගොඩක් Shorts — ඉක්මන් පුහුණුවට හොඳයි.',
    categories: ['jft-a2', 'mock-exams'],
    curated: [],
  },
  {
    id: 'jft-tutorial',
    name: 'JFT Test Tutorial',
    handle: '@jfttesttutorial',
    channelId: 'UCDH-YTfmvyGx-nK0tyVQeGA',
    emoji: '🧪',
    si: 'Irodori/Marugoto වලින් වචන සාම්පල ටෙස්ට්. විභාග තිරයට හුරු වෙන්න හොඳයි.',
    categories: ['jft-a2', 'mock-exams'],
    curated: [],
  },
  {
    id: 'kaiwa30s',
    name: '30s Japanese Conversation Every Day',
    handle: '@30sKaiwaJapaneseEveryDay',
    emoji: '🌙',
    si: 'N5–N4 දිනපතා කයිවා, ශැඩෝ කරන්න හොඳම එක. වීඩියෝ දිගයි — දවසට දර්ශන 1–2ක් විතරක් කරන්න.',
    categories: ['daily-kaiwa', 'listening-shadowing'],
    curated: [
      { videoId: 'GQm818dkeIk', title: '60 Minutes of Easy Japanese Conversations (N5-N4)' },
      { videoId: '_iLgwMDcQIs', title: 'Learn Japanese in Your Sleep: Countryside Trip (N5-N4)' },
      { videoId: '3wmCYdLaqyo', title: 'Learn Real Japanese Conversation While You Sleep (N4–N3)' },
      { videoId: '6zACZPS0ZKs', title: 'Can You Understand Real Japanese? A Day Out in Tokyo (N5-N4)' },
      { videoId: 'tCsYiUNq2Qk', title: 'Learn Japanese in Your Sleep: 500 Daily Phrases (N5–N4)' },
      { videoId: 'eyP0gd5xWgQ', title: 'Learn Japanese While You Sleep: My Daily Routine (N5~N4)' },
      { videoId: '_7--we5nmYg', title: 'Learn Japanese in Your Sleep: First Month in Tokyo (N4–N3)' },
      { videoId: 'lNtNnpifaHA', title: 'Learn 500 Japanese Phrases While You Sleep: High School Memories (N5–N4)' },
    ],
  },
  {
    id: 'samurai',
    name: 'Samurai Language Com',
    handle: '@samurailanguagecom826',
    emoji: '🇱🇰',
    si: 'සිංහල + ඉංග්‍රීසි වලින් මූලික ජපන් කයිවා. තේරුම් ගන්න ලේසියි.',
    categories: ['daily-kaiwa', 'sinhala'],
    curated: [
      {
        videoId: 'e7EMJRtkSUs',
        title: 'Basic Japanese conversation 1: Nihongo kaiwa (Sinhala, English)',
      },
    ],
  },
  {
    id: 'gdind',
    name: 'GD Ind',
    handle: '@GDInd',
    channelId: 'UC1qsrOB3nnqQw4jSRXoXVtA',
    emoji: '📚',
    si: 'JFT A2 සම්පූර්ණ සෙට් තියෙනවා. හැබැයි පැහැදිලි කිරීම් ඉන්දුනීසියානු භාෂාවෙන් — ප්‍රශ්න පුහුණුවට විතරක් ගන්න.',
    categories: ['jft-a2', 'mock-exams'],
    curated: [
      { videoId: 'ob92u5Pi_K8', title: 'JFT Basic A2 Sample Test — Word, Kanji, Grammar, Expressions' },
    ],
  },
];

export function channelById(id: string): YoutubeChannel {
  return YOUTUBE_CHANNELS.find((c) => c.id === id) ?? YOUTUBE_CHANNELS[0];
}

export function channelUrl(ch: YoutubeChannel): string {
  return ch.channelId
    ? `https://www.youtube.com/channel/${ch.channelId}`
    : `https://www.youtube.com/${ch.handle}`;
}

export function channelVideosUrl(ch: YoutubeChannel): string {
  return `${channelUrl(ch)}/videos`;
}

/** Uploads playlist id (UU…) derived from a UC… channel id. */
export function uploadsPlaylistId(ch: YoutubeChannel): string | null {
  return ch.channelId && ch.channelId.startsWith('UC')
    ? `UU${ch.channelId.slice(2)}`
    : null;
}

export function watchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function thumbUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

// ---------- Daily picks ----------

export interface DailyVideoPick {
  /** Stable per-day key, e.g. video-pick-jft-2026-12-22 */
  key: string;
  kind: 'jft' | 'kaiwa';
  channel: YoutubeChannel;
  category: VideoCategoryId;
}

const JFT_ROTATION = ['takahashi', 'saito', 'jft-tutorial', 'gdind'];
const KAIWA_ROTATION = ['kaiwa30s', 'samurai'];

/** Deterministic rotation by calendar date (same picks all day, every device). */
export function dailyVideoPicks(date: Date = new Date()): DailyVideoPick[] {
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000,
  );
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
  return [
    {
      key: `video-pick-jft-${key}`,
      kind: 'jft',
      channel: channelById(JFT_ROTATION[dayNumber % JFT_ROTATION.length]),
      category: 'jft-a2',
    },
    {
      key: `video-pick-kaiwa-${key}`,
      kind: 'kaiwa',
      channel: channelById(KAIWA_ROTATION[dayNumber % KAIWA_ROTATION.length]),
      category: 'daily-kaiwa',
    },
  ];
}

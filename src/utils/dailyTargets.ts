// Daily targets + 30-day plan state.
//
// Stored in localStorage only (not Firestore): the deployed Firestore rules
// whitelist the studyState fields, so adding new cloud fields from the repo
// would break sync. Essential-vocab mastery and reading answers therefore
// live inside the existing vocabMastered / answered fields, while this
// per-day target state stays on-device.

export type DailySection =
  | 'alphabetRounds'
  | 'vocab'
  | 'kanji'
  | 'grammar'
  | 'reading'
  | 'listening'
  | 'quiz';

export const DAILY_TARGETS: Record<DailySection, number> = {
  alphabetRounds: 2,
  vocab: 30,
  kanji: 10,
  grammar: 5,
  reading: 3,
  listening: 10,
  quiz: 20,
};

export const DAILY_SECTIONS: DailySection[] = [
  'alphabetRounds',
  'vocab',
  'kanji',
  'grammar',
  'reading',
  'listening',
  'quiz',
];

export type DailyCounts = Record<DailySection, number>;

export interface DailyDayState {
  counts: DailyCounts;
  /** Keys already counted today, so toggling/re-answering cannot farm targets. */
  counted: string[];
}

export interface DailyTargetState {
  /** ISO date (yyyy-mm-dd) of day 1 of the 30-day plan. */
  planStart: string;
  days: Record<string, DailyDayState>;
}

const STORAGE_KEY = 'myjft_daily_targets_v1';

export function emptyCounts(): DailyCounts {
  return {
    alphabetRounds: 0,
    vocab: 0,
    kanji: 0,
    grammar: 0,
    reading: 0,
    listening: 0,
    quiz: 0,
  };
}

/** Local calendar date key (yyyy-mm-dd) — targets reset at local midnight. */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function sanitizeDay(raw: unknown): DailyDayState {
  const counts = emptyCounts();
  let counted: string[] = [];
  if (raw && typeof raw === 'object') {
    const r = raw as { counts?: Partial<Record<DailySection, unknown>>; counted?: unknown };
    for (const s of DAILY_SECTIONS) {
      const v = Number(r.counts?.[s]);
      counts[s] = Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
    }
    if (Array.isArray(r.counted)) {
      counted = r.counted.filter((x): x is string => typeof x === 'string').slice(0, 600);
    }
  }
  return { counts, counted };
}

export function loadDailyTargets(): DailyTargetState {
  const today = todayKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyTargetState>;
      const days: Record<string, DailyDayState> = {};
      if (parsed.days && typeof parsed.days === 'object') {
        for (const [k, v] of Object.entries(parsed.days)) {
          if (/^\d{4}-\d{2}-\d{2}$/.test(k)) days[k] = sanitizeDay(v);
        }
      }
      const planStart =
        typeof parsed.planStart === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.planStart)
          ? parsed.planStart
          : today;
      if (!days[today]) days[today] = { counts: emptyCounts(), counted: [] };
      return { planStart, days };
    }
  } catch {
    // fall through to a fresh state
  }
  // First use = day 1 of the 30-day plan.
  return { planStart: today, days: { [today]: { counts: emptyCounts(), counted: [] } } };
}

export function saveDailyTargets(state: DailyTargetState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function todayState(state: DailyTargetState): DailyDayState {
  return state.days[todayKey()] ?? { counts: emptyCounts(), counted: [] };
}

function withToday(
  state: DailyTargetState,
  update: (day: DailyDayState) => DailyDayState,
): DailyTargetState {
  const key = todayKey();
  const current = state.days[key] ?? { counts: emptyCounts(), counted: [] };
  return { ...state, days: { ...state.days, [key]: update(current) } };
}

/** Add `by` (default 1) to today's count for a section. Never below 0. */
export function incrementDaily(
  state: DailyTargetState,
  section: DailySection,
  by = 1,
): DailyTargetState {
  return withToday(state, (day) => ({
    ...day,
    counts: { ...day.counts, [section]: Math.max(0, day.counts[section] + by) },
  }));
}

/**
 * Increment only the first time `countedKey` is seen today.
 * Used for mastered toggles, quiz answers and reading passages so the same
 * item cannot be counted twice in one day.
 */
export function incrementDailyOnce(
  state: DailyTargetState,
  section: DailySection,
  countedKey: string,
  by = 1,
): DailyTargetState {
  const day = todayState(state);
  if (day.counted.includes(countedKey)) return state;
  return withToday(state, (d) => ({
    counts: { ...d.counts, [section]: Math.max(0, d.counts[section] + by) },
    counted: [...d.counted, countedKey].slice(-600),
  }));
}

/** Raise today's count to at least `value` (e.g. a finished mock fills the quiz target). */
export function ensureDailyAtLeast(
  state: DailyTargetState,
  section: DailySection,
  value: number,
): DailyTargetState {
  return withToday(state, (day) => ({
    ...day,
    counts: { ...day.counts, [section]: Math.max(day.counts[section], value) },
  }));
}

export function setDailyCount(
  state: DailyTargetState,
  section: DailySection,
  value: number,
): DailyTargetState {
  return withToday(state, (day) => ({
    ...day,
    counts: { ...day.counts, [section]: Math.max(0, Math.floor(value) || 0) },
  }));
}

/** Daily % = mean of the per-section ratios, each capped at 100%. */
export function dailyPercent(counts: DailyCounts): number {
  const sum = DAILY_SECTIONS.reduce(
    (acc, s) => acc + Math.min(1, counts[s] / DAILY_TARGETS[s]),
    0,
  );
  return Math.round((sum / DAILY_SECTIONS.length) * 100);
}

export function dayPercent(state: DailyTargetState, key: string): number {
  const day = state.days[key];
  return day ? dailyPercent(day.counts) : 0;
}

/** Plan day 1-30 (clamped). Day 1 is the first day the feature was used. */
export function planDay(state: DailyTargetState, on: Date = new Date()): number {
  const start = parseKey(state.planStart);
  const diff = Math.floor(
    (new Date(on.getFullYear(), on.getMonth(), on.getDate()).getTime() - start.getTime()) /
      86400000,
  );
  return Math.min(30, Math.max(1, diff + 1));
}

export function planPhase(day: number): { label: string; si: string } {
  if (day <= 10) return { label: 'Foundation', si: 'මූලික අඩිතාලම' };
  if (day <= 20) return { label: 'Exam Skills', si: 'විභාග කුසලතා' };
  if (day <= 27) return { label: 'Timed Practice', si: 'කාලය සමඟ පුහුණුව' };
  return { label: 'Mocks & Review', si: 'මොක් විභාග සහ නැවත බැලීම' };
}

/**
 * Streak = consecutive days (ending today, or yesterday if today has not
 * reached the bar yet) with a daily % of at least 50.
 */
export function dailyStreak(state: DailyTargetState): number {
  const cursor = new Date();
  if (dayPercent(state, dateKey(cursor)) < 50) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (dayPercent(state, dateKey(cursor)) >= 50) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
    if (streak > 365) break;
  }
  return streak;
}

/** Date key for plan day N (1-30). */
export function planDayKey(state: DailyTargetState, day: number): string {
  const d = parseKey(state.planStart);
  d.setDate(d.getDate() + (day - 1));
  return dateKey(d);
}

// ---------- Cloud sync bridge ----------
// The daily state is mirrored into UserProgress.dailySync so it can sync
// through Firestore (once the published rules whitelist the field). Only
// the most recent ~40 days are kept in the synced copy to bound payload.

import type { DailySyncState } from '../types';

export const DAILY_SYNC_MAX_DAYS = 40;
export const DAILY_SYNC_COUNTED_MAX = 300;

export function dailyToSync(state: DailyTargetState): DailySyncState {
  const keys = Object.keys(state.days).sort().slice(-DAILY_SYNC_MAX_DAYS);
  const days: DailySyncState['days'] = {};
  for (const k of keys) {
    const day = state.days[k];
    days[k] = {
      counts: { ...day.counts },
      counted: day.counted.slice(-DAILY_SYNC_COUNTED_MAX),
    };
  }
  return { planStart: state.planStart, days };
}

export function sanitizeDailySync(raw: unknown): DailySyncState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Partial<DailySyncState>;
  const planStart =
    typeof r.planStart === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.planStart)
      ? r.planStart
      : todayKey();
  const days: DailySyncState['days'] = {};
  if (r.days && typeof r.days === 'object') {
    for (const k of Object.keys(r.days).sort().slice(-DAILY_SYNC_MAX_DAYS)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
      const day = sanitizeDay(r.days[k]);
      days[k] = {
        counts: { ...day.counts },
        counted: day.counted.slice(-DAILY_SYNC_COUNTED_MAX),
      };
    }
  }
  return { planStart, days };
}

/**
 * Merge local daily state with a synced copy: per day/section take the max
 * count, union the counted keys, and keep the earliest plan start so the
 * 30-day plan day never jumps backwards.
 */
export function mergeDailyWithSync(
  local: DailyTargetState,
  sync: DailySyncState | undefined,
): DailyTargetState {
  const clean = sanitizeDailySync(sync);
  if (!clean) return local;
  const days: Record<string, DailyDayState> = { ...local.days };
  for (const [k, remoteDay] of Object.entries(clean.days)) {
    const localDay = days[k] ?? { counts: emptyCounts(), counted: [] };
    const counts = emptyCounts();
    for (const s of DAILY_SECTIONS) {
      counts[s] = Math.max(localDay.counts[s], Number(remoteDay.counts[s]) || 0);
    }
    const counted = [...new Set([...localDay.counted, ...remoteDay.counted])].slice(-600);
    days[k] = { counts, counted };
  }
  const planStart = clean.planStart < local.planStart ? clean.planStart : local.planStart;
  const today = todayKey();
  if (!days[today]) days[today] = { counts: emptyCounts(), counted: [] };
  return { planStart, days };
}

/** Merge two synced copies (used when merging local + cloud progress). */
export function mergeDailySync(
  a: DailySyncState | undefined,
  b: DailySyncState | undefined,
): DailySyncState | undefined {
  const ca = sanitizeDailySync(a);
  const cb = sanitizeDailySync(b);
  if (!ca) return cb;
  if (!cb) return ca;
  const asState: DailyTargetState = {
    planStart: ca.planStart,
    days: Object.fromEntries(
      Object.entries(ca.days).map(([k, d]) => [k, sanitizeDay(d)]),
    ),
  };
  return dailyToSync(mergeDailyWithSync(asState, cb));
}

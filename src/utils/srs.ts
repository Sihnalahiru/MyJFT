// Spaced repetition (SRS) scheduling.
//
// Wrong answers anywhere (Essential quiz, Practice quiz, Conversation,
// Reading, Mock, Listening exam) are scheduled for review after 1 day, then
// 3 days, then 7 days. A correct review advances the interval; a wrong
// review resets it to 1 day. After the 7-day review is answered correctly
// the item graduates and is dropped.
//
// State lives in UserProgress.srsItems so it syncs through Firestore when
// the published rules whitelist the field; until then it still persists
// locally (see cloudSync fallback write).

import type { SrsItem, UserProgress } from '../types';
import { dateKey, todayKey } from './dailyTargets';

export const SRS_INTERVALS_DAYS = [1, 3, 7] as const;
export const SRS_MAX_ITEMS = 600;

function addDaysKey(days: number, from: Date = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

export function sanitizeSrsItems(raw: unknown): SrsItem[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, SrsItem>();
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const e = entry as Partial<SrsItem>;
    const id = String(e.id ?? '').slice(0, 100);
    if (!id) continue;
    const due =
      typeof e.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.due) ? e.due : todayKey();
    const stage = Math.min(3, Math.max(0, Math.floor(Number(e.stage) || 0)));
    const updatedAt = Number.isFinite(Number(e.updatedAt)) ? Number(e.updatedAt) : 0;
    const prev = byId.get(id);
    if (!prev || updatedAt >= prev.updatedAt) byId.set(id, { id, due, stage, updatedAt });
  }
  return [...byId.values()]
    .sort((a, b) => a.due.localeCompare(b.due) || b.updatedAt - a.updatedAt)
    .slice(0, SRS_MAX_ITEMS);
}

/** Merge two SRS schedules; per id the newest update wins. */
export function mergeSrsItems(a: SrsItem[] | undefined, b: SrsItem[] | undefined): SrsItem[] {
  return sanitizeSrsItems([...(a || []), ...(b || [])]);
}

export function dueSrsItems(items: SrsItem[] | undefined, on: string = todayKey()): SrsItem[] {
  return sanitizeSrsItems(items).filter((i) => i.due <= on);
}

/**
 * Record an answer outcome for a question id.
 * - Wrong: (re)schedule at stage 0, due tomorrow.
 * - Correct in a review session (`isReview`): advance stage; graduating
 *   past the 7-day interval removes the item.
 * - Correct outside review: leave any existing schedule untouched (the
 *   item still gets its spaced reviews), and never create a new item.
 */
export function applySrsAnswer(
  items: SrsItem[] | undefined,
  questionId: string,
  correct: boolean,
  isReview = false,
): SrsItem[] {
  const list = sanitizeSrsItems(items);
  const existing = list.find((i) => i.id === questionId);
  const now = Date.now();

  if (!correct) {
    const next: SrsItem = { id: questionId, due: addDaysKey(1), stage: 0, updatedAt: now };
    return sanitizeSrsItems([...list.filter((i) => i.id !== questionId), next]);
  }

  if (!isReview || !existing) return list;

  const nextStage = existing.stage + 1;
  if (nextStage >= SRS_INTERVALS_DAYS.length) {
    // Passed the 7-day review — graduated.
    return list.filter((i) => i.id !== questionId);
  }
  const next: SrsItem = {
    id: questionId,
    due: addDaysKey(SRS_INTERVALS_DAYS[nextStage]),
    stage: nextStage,
    updatedAt: now,
  };
  return sanitizeSrsItems([...list.filter((i) => i.id !== questionId), next]);
}

/**
 * Seed the schedule from already-recorded wrong answers so past mistakes
 * enter the review queue (due today) without disturbing existing items.
 */
export function seedSrsFromAnswered(progress: UserProgress): SrsItem[] {
  const existing = sanitizeSrsItems(progress.srsItems);
  const known = new Set(existing.map((i) => i.id));
  const seeded: SrsItem[] = [];
  for (const [id, entry] of Object.entries(progress.answered)) {
    if (entry && !entry.correct && !known.has(id)) {
      seeded.push({ id, due: todayKey(), stage: 0, updatedAt: Number(entry.timestamp) || 0 });
    }
  }
  return sanitizeSrsItems([...existing, ...seeded]);
}

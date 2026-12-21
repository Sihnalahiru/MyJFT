import type { BookId, TaskCategory } from '../types';

export const BOOK_META: Record<
  BookId,
  { id: BookId; short: string; label: string; level: string; color: string; badge: string }
> = {
  starter: {
    id: 'starter',
    short: 'Starter',
    label: 'Book 1 — Starter (A1)',
    level: 'A1',
    color: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  elem1: {
    id: 'elem1',
    short: 'Elementary 1',
    label: 'Book 2 — Elementary 1 (A2.1)',
    level: 'A2.1',
    color: 'from-indigo-500 to-blue-600',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  elem2: {
    id: 'elem2',
    short: 'Elementary 2',
    label: 'Book 3 — Elementary 2 (A2.2)',
    level: 'A2.2',
    color: 'from-rose-500 to-pink-600',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  listening: 'Listening',
  reading: 'Reading',
  grammar_vocab: 'Grammar & Vocab',
};

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

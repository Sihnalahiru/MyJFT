import type { UserProgress } from '../types';
import { sanitizeSrsItems } from './srs';
import { sanitizeDailySync } from './dailyTargets';

const STORAGE_KEY = 'myjft_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  answered: {},
  learnedKanji: [],
  reviewKanji: [],
  kanaMastered: [],
  vocabMastered: [],
  mockExams: [],
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      answered: parsed.answered && typeof parsed.answered === 'object' ? parsed.answered : {},
      learnedKanji: Array.isArray(parsed.learnedKanji) ? parsed.learnedKanji : [],
      reviewKanji: Array.isArray(parsed.reviewKanji) ? parsed.reviewKanji : [],
      kanaMastered: Array.isArray(parsed.kanaMastered) ? parsed.kanaMastered : [],
      vocabMastered: Array.isArray(parsed.vocabMastered) ? parsed.vocabMastered : [],
      mockExams: Array.isArray(parsed.mockExams) ? parsed.mockExams : [],
      srsItems: sanitizeSrsItems(parsed.srsItems),
      dailySync: sanitizeDailySync(parsed.dailySync),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProgress(): UserProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_PROGRESS;
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(
    {
      app: 'MyJFT',
      version: 1,
      exportedAt: new Date().toISOString(),
      progress,
    },
    null,
    2,
  );
}

export function parseImportedProgress(rawText: string): UserProgress | null {
  try {
    const parsed = JSON.parse(rawText) as { progress?: Partial<UserProgress> } & Partial<UserProgress>;
    const src = parsed?.progress && typeof parsed.progress === 'object' ? parsed.progress : parsed;
    if (!src || typeof src !== 'object') return null;
    const hasKnownKey =
      'answered' in src || 'learnedKanji' in src || 'kanaMastered' in src || 'mockExams' in src;
    if (!hasKnownKey) return null;

    const cleanProgress: UserProgress = {
      answered: src.answered && typeof src.answered === 'object' ? src.answered : {},
      learnedKanji: Array.isArray(src.learnedKanji) ? src.learnedKanji.map(String) : [],
      reviewKanji: Array.isArray(src.reviewKanji) ? src.reviewKanji.map(String) : [],
      kanaMastered: Array.isArray(src.kanaMastered) ? src.kanaMastered.map(String) : [],
      vocabMastered: Array.isArray(src.vocabMastered) ? src.vocabMastered.map(String) : [],
      mockExams: Array.isArray(src.mockExams) ? src.mockExams : [],
      srsItems: sanitizeSrsItems(src.srsItems),
      dailySync: sanitizeDailySync(src.dailySync),
    };
    saveProgress(cleanProgress);
    return cleanProgress;
  } catch {
    return null;
  }
}

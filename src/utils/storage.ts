import type { UserProgress } from '../types';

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

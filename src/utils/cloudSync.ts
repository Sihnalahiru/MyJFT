import type { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  ID_PATTERN,
  OperationType,
  PROFILE_LIMITS,
  STUDY_LIMITS,
} from '../firebase';
import type { BookId, UserProgress } from '../types';

export function dedupeBounded(arr: string[] | undefined, max: number): string[] {
  if (!Array.isArray(arr)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of arr) {
    const val = String(raw);
    if (!val || seen.has(val)) continue;
    seen.add(val);
    out.push(val);
    if (out.length >= max) break;
  }
  return out;
}

export function sanitizeAnsweredMap(
  answered: UserProgress['answered'] | undefined,
): UserProgress['answered'] {
  if (!answered || typeof answered !== 'object') return {};
  const entries = Object.entries(answered)
    .filter(([, v]) => v && typeof v === 'object')
    .sort((a, b) => (Number(b[1].timestamp) || 0) - (Number(a[1].timestamp) || 0))
    .slice(0, STUDY_LIMITS.answeredMax);

  const out: UserProgress['answered'] = {};
  for (const [k, v] of entries) {
    if (!k || k.length > 100) continue;
    out[k] = {
      selected: String(v.selected ?? '').slice(0, 40),
      correct: Boolean(v.correct),
      timestamp: Number.isFinite(Number(v.timestamp)) ? Number(v.timestamp) : Date.now(),
    };
  }
  return out;
}

export function sanitizeMockExams(
  exams: UserProgress['mockExams'] | undefined,
): UserProgress['mockExams'] {
  if (!Array.isArray(exams)) return [];
  const seen = new Set<string>();
  const out: UserProgress['mockExams'] = [];
  for (const e of exams) {
    if (!e || typeof e !== 'object' || !e.id) continue;
    const id = String(e.id).slice(0, 120);
    if (seen.has(id)) continue;
    seen.add(id);
    const books: BookId[] = Array.isArray(e.books)
      ? e.books.filter((b): b is BookId => b === 'starter' || b === 'elem1' || b === 'elem2')
      : [];
    out.push({
      id,
      date: String(e.date || new Date().toISOString()).slice(0, 40),
      score: Math.max(0, Number(e.score) || 0),
      total: Math.max(1, Number(e.total) || 1),
      durationSec: Math.max(0, Number(e.durationSec) || 0),
      books,
    });
  }
  out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return out.slice(0, STUDY_LIMITS.mockExamsMax);
}

/**
 * Merges local and cloud study progress without losing work on either device.
 * - Quiz answers: union; conflicts resolved by newest timestamp.
 * - Kanji / Kana / Vocab lists: deduplicated union within blueprint bounds.
 * - Mock exams: deduplicated by id, newest first.
 */
export function mergeProgress(local: UserProgress, cloud: UserProgress): UserProgress {
  const mergedAnswered: UserProgress['answered'] = { ...cloud.answered };
  for (const [quizId, entry] of Object.entries(local.answered)) {
    const existing = mergedAnswered[quizId];
    if (!existing || (Number(entry.timestamp) || 0) >= (Number(existing.timestamp) || 0)) {
      mergedAnswered[quizId] = entry;
    }
  }

  const learnedKanji = dedupeBounded(
    [...cloud.learnedKanji, ...local.learnedKanji],
    STUDY_LIMITS.learnedKanjiMax,
  );
  const learnedSet = new Set(learnedKanji);
  const reviewKanji = dedupeBounded(
    [...cloud.reviewKanji, ...local.reviewKanji].filter((id) => !learnedSet.has(id)),
    STUDY_LIMITS.reviewKanjiMax,
  );

  return {
    answered: sanitizeAnsweredMap(mergedAnswered),
    learnedKanji,
    reviewKanji,
    kanaMastered: dedupeBounded(
      [...cloud.kanaMastered, ...local.kanaMastered],
      STUDY_LIMITS.kanaMasteredMax,
    ),
    vocabMastered: dedupeBounded(
      [...(cloud.vocabMastered || []), ...(local.vocabMastered || [])],
      STUDY_LIMITS.vocabMasteredMax,
    ),
    mockExams: sanitizeMockExams([...cloud.mockExams, ...local.mockExams]),
  };
}

export function progressFingerprint(progress: UserProgress): string {
  const clean = {
    a: sanitizeAnsweredMap(progress.answered),
    lk: dedupeBounded(progress.learnedKanji, STUDY_LIMITS.learnedKanjiMax).sort(),
    rk: dedupeBounded(progress.reviewKanji, STUDY_LIMITS.reviewKanjiMax).sort(),
    km: dedupeBounded(progress.kanaMastered, STUDY_LIMITS.kanaMasteredMax).sort(),
    vm: dedupeBounded(progress.vocabMastered, STUDY_LIMITS.vocabMasteredMax).sort(),
    me: sanitizeMockExams(progress.mockExams),
  };
  return JSON.stringify(clean);
}

export async function upsertUserProfile(user: User): Promise<void> {
  if (!ID_PATTERN.test(user.uid) || !user.email) return;
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');

  try {
    const snap = await getDoc(ref);
    const displayName = (user.displayName || '').slice(0, PROFILE_LIMITS.displayNameMax);
    const email = user.email.slice(0, PROFILE_LIMITS.emailMax);
    const photoUrl = user.photoURL ? user.photoURL.slice(0, PROFILE_LIMITS.photoUrlMax) : undefined;

    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoUrl) payload.photoUrl = photoUrl;
      await setDoc(ref, payload);
    } else {
      const payload: Record<string, unknown> = {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      };
      if (photoUrl) payload.photoUrl = photoUrl;
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudProgress(uid: string): Promise<{
  exists: boolean;
  progress: UserProgress | null;
}> {
  const path = `users/${uid}/studyState/main`;
  const ref = doc(db, 'users', uid, 'studyState', 'main');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return { exists: false, progress: null };
    const data = snap.data() as Record<string, unknown>;
    return {
      exists: true,
      progress: {
        answered: sanitizeAnsweredMap(data.answeredMap as UserProgress['answered']),
        learnedKanji: dedupeBounded(data.learnedKanji as string[], STUDY_LIMITS.learnedKanjiMax),
        reviewKanji: dedupeBounded(data.reviewKanji as string[], STUDY_LIMITS.reviewKanjiMax),
        kanaMastered: dedupeBounded(data.kanaMastered as string[], STUDY_LIMITS.kanaMasteredMax),
        vocabMastered: dedupeBounded(data.vocabMastered as string[], STUDY_LIMITS.vocabMasteredMax),
        mockExams: sanitizeMockExams(data.mockExams as UserProgress['mockExams']),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProgress(
  uid: string,
  progress: UserProgress,
  docExists: boolean,
): Promise<void> {
  const path = `users/${uid}/studyState/main`;
  const ref = doc(db, 'users', uid, 'studyState', 'main');
  const fields = {
    answeredMap: sanitizeAnsweredMap(progress.answered),
    learnedKanji: dedupeBounded(progress.learnedKanji, STUDY_LIMITS.learnedKanjiMax),
    reviewKanji: dedupeBounded(progress.reviewKanji, STUDY_LIMITS.reviewKanjiMax),
    kanaMastered: dedupeBounded(progress.kanaMastered, STUDY_LIMITS.kanaMasteredMax),
    vocabMastered: dedupeBounded(progress.vocabMastered, STUDY_LIMITS.vocabMasteredMax),
    mockExams: sanitizeMockExams(progress.mockExams),
    updatedAt: serverTimestamp(),
  };

  try {
    if (!docExists) {
      await setDoc(ref, {
        ownerId: uid,
        ...fields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, fields);
    }
  } catch (error) {
    handleFirestoreError(error, docExists ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Cloud,
  FileText,
  Headphones,
  Home,
  Languages,
  Layers,
  ListChecks,
  Loader2,
  MessageCircle,
  Newspaper,
  RotateCcw,
  Sparkles,
  Youtube,
} from 'lucide-react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import type {
  AudioTrack,
  BookId,
  CurriculumSummary,
  GrammarImage,
  KanaEntry,
  KanjiEntry,
  NormalizedQuiz,
  TaskCategory,
  UserProgress,
  VocabRecord,
} from './types';
import { clearProgress, loadProgress, saveProgress } from './utils/storage';
import {
  auth,
  db,
  formatQuotaErrorMessage,
  googleProvider,
  STUDY_LIMITS,
} from './firebase';
import {
  dedupeBounded,
  fetchCloudProgress,
  mergeProgress,
  progressFingerprint,
  sanitizeAnsweredMap,
  sanitizeMockExams,
  saveCloudProgress,
  upsertUserProfile,
} from './utils/cloudSync';
import { sanitizeSrsItems } from './utils/srs';
import { sanitizeDailySync } from './utils/dailyTargets';
import { CloudSyncCard, type CloudSyncStatus } from './components/CloudSyncCard';
import { DashboardView, type NavTab } from './components/DashboardView';
import { QuizView } from './components/QuizView';
import { MockExamView } from './components/MockExamView';
import { KanjiView } from './components/KanjiView';
import { AlphabetView } from './components/AlphabetView';
import { AudioLibraryView } from './components/AudioLibraryView';
import { GrammarLibraryView } from './components/GrammarLibraryView';
import { VocabularyView } from './components/VocabularyView';
import { EssentialVocabView } from './components/EssentialVocabView';
import { ReadingView } from './components/ReadingView';
import { ConversationView } from './components/ConversationView';
import { ReviewSession } from './components/ReviewSession';
import { VideoView } from './components/VideoView';
import type { DailyVideoPick, VideoCategoryId } from './data/youtubeChannels';
import { applySrsAnswer, dueSrsItems, seedSrsFromAnswered } from './utils/srs';
import {
  dailyToSync,
  ensureDailyAtLeast,
  incrementDaily,
  incrementDailyOnce,
  loadDailyTargets,
  mergeDailyWithSync,
  saveDailyTargets,
  todayState,
  type DailySection,
  type DailyTargetState,
} from './utils/dailyTargets';
import { READING_PASSAGES } from './data/readingComprehension';
import { AISenseiPopup, type SenseiContext } from './components/AISenseiPopup';
import { OfflineIndicator } from './components/OfflineIndicator';
import type { SenseiMode } from './utils/localSensei';

const SECTION_META: Record<NavTab, { label: string; jp: string }> = {
  home: { label: 'Home', jp: 'ホーム' },
  alphabet: { label: 'Alphabet & Tracing', jp: 'ひらがな・かたかな' },
  vocabulary: { label: 'Vocabulary', jp: 'ことば' },
  kanji: { label: 'Kanji 400', jp: 'かんじ' },
  grammar: { label: 'Grammar & Particles', jp: 'ぶんぽう・じょし' },
  quiz: { label: 'Practice Quiz', jp: 'れんしゅう' },
  exam: { label: 'Mock Exam', jp: 'もぎしけん' },
  audio: { label: 'Audio Library', jp: 'おんせい' },
  essential: { label: 'Essential Vocabulary', jp: 'ひっす ことば' },
  reading: { label: 'Reading Comprehension', jp: 'どっかい' },
  conversation: { label: 'Conversation & Expression', jp: 'かいわ と ひょうげん' },
  review: { label: 'Review Due Today', jp: 'ふくしゅう' },
  video: { label: 'YouTube Daily Practice', jp: 'どうが' },
};

const TOP_MENU_ITEMS: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
  { id: 'home', label: 'Home', icon: <Home className="h-3.5 w-3.5" /> },
  { id: 'alphabet', label: 'Alphabet', icon: <Languages className="h-3.5 w-3.5" /> },
  { id: 'vocabulary', label: 'Vocab', icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: 'kanji', label: 'Kanji', icon: <BookOpen className="h-3.5 w-3.5" /> },
  { id: 'grammar', label: 'Grammar', icon: <FileText className="h-3.5 w-3.5" /> },
  { id: 'quiz', label: 'Practice', icon: <ListChecks className="h-3.5 w-3.5" /> },
  { id: 'exam', label: 'Mock Exam', icon: <ClipboardCheck className="h-3.5 w-3.5" /> },
  { id: 'audio', label: 'Audio', icon: <Headphones className="h-3.5 w-3.5" /> },
  { id: 'essential', label: 'Essential', icon: <Layers className="h-3.5 w-3.5" /> },
  { id: 'reading', label: 'Reading', icon: <Newspaper className="h-3.5 w-3.5" /> },
  { id: 'conversation', label: 'Talk', icon: <MessageCircle className="h-3.5 w-3.5" /> },
  { id: 'review', label: 'Review', icon: <RotateCcw className="h-3.5 w-3.5" /> },
  { id: 'video', label: 'Video', icon: <Youtube className="h-3.5 w-3.5" /> },
];

export default function App() {
  const [tab, setTab] = useState<NavTab>('home');
  const [videoFocus, setVideoFocus] = useState<{
    category: VideoCategoryId | 'all';
    channelId: string | null;
    nonce: number;
  }>({ category: 'all', channelId: null, nonce: 0 });
  const [quizInitialBook, setQuizInitialBook] = useState<BookId | 'all'>('all');
  const [quizInitialMode, setQuizInitialMode] = useState<'all' | 'mistakes' | 'daily10'>('all');
  const [quizInitialCategory, setQuizInitialCategory] = useState<TaskCategory | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [summary, setSummary] = useState<CurriculumSummary | null>(null);
  const [quizzes, setQuizzes] = useState<NormalizedQuiz[]>([]);
  const [kanji, setKanji] = useState<KanjiEntry[]>([]);
  const [alphabet, setAlphabet] = useState<KanaEntry[]>([]);
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);
  const [grammarImages, setGrammarImages] = useState<GrammarImage[]>([]);
  const [vocabulary, setVocabulary] = useState<VocabRecord[]>([]);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [daily, setDaily] = useState<DailyTargetState>(() => loadDailyTargets());

  const updateDaily = (updater: (prev: DailyTargetState) => DailyTargetState) => {
    setDaily((prev) => {
      const next = updater(prev);
      if (next !== prev) saveDailyTargets(next);
      return next;
    });
  };

  const dailyRef = useRef<DailyTargetState>(daily);
  dailyRef.current = daily;

  // Mirror daily-target state into progress.dailySync for cloud sync.
  useEffect(() => {
    const syncCopy = dailyToSync(daily);
    setProgress((prev) => {
      if (JSON.stringify(prev.dailySync ?? null) === JSON.stringify(syncCopy)) return prev;
      const next = { ...prev, dailySync: syncCopy };
      saveProgress(next);
      return next;
    });
  }, [daily]);

  // Merge a cloud dailySync copy (from another device) into local daily state.
  const progressDailySync = progress.dailySync;
  useEffect(() => {
    if (!progressDailySync) return;
    const merged = mergeDailyWithSync(dailyRef.current, progressDailySync);
    if (JSON.stringify(merged) !== JSON.stringify(dailyRef.current)) {
      saveDailyTargets(merged);
      setDaily(merged);
    }
  }, [progressDailySync]);

  // Seed SRS from past wrong answers once (existing mistakes enter review).
  const srsSeededRef = useRef(false);
  useEffect(() => {
    if (srsSeededRef.current) return;
    srsSeededRef.current = true;
    setProgress((prev) => {
      const seeded = seedSrsFromAnswered(prev);
      if (seeded.length === (prev.srsItems || []).length) return prev;
      const next = { ...prev, srsItems: seeded };
      saveProgress(next);
      return next;
    });
  }, []);

  const [senseiOpen, setSenseiOpen] = useState(false);
  const [senseiContext, setSenseiContext] = useState<SenseiContext>({
    section: 'MyJFT Study',
    topic: '',
    studiedText: '',
  });

  // Firebase Auth & Cloud Sync state
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [rulesPending, setRulesPending] = useState(false);

  const progressRef = useRef<UserProgress>(progress);
  progressRef.current = progress;
  const docExistsRef = useRef(false);
  const syncReadyRef = useRef(false);
  const resetInFlightRef = useRef(false);
  const lastUploadedFpRef = useRef('');
  const syncTimerRef = useRef<number | null>(null);
  const PENDING_RESET_KEY = 'myjft_pending_reset_v1';

  // Listen to Firebase Auth readiness & user state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        syncReadyRef.current = false;
        docExistsRef.current = false;
        lastUploadedFpRef.current = '';
        setSyncStatus('idle');
        setSyncError(null);
      }
    });
    return unsub;
  }, []);

  const formatSyncTime = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const formatSyncError = (err: unknown): string => {
    const quotaMsg = formatQuotaErrorMessage(err);
    if (quotaMsg) return quotaMsg;
    const code =
      err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
    const msg = err instanceof Error ? err.message : String(err);
    if (code.includes('permission-denied') || msg.includes('permission-denied') || msg.includes('PERMISSION_DENIED')) {
      return 'Cloud sync permission denied (අවසරය නැහැ). Sign in again with the same Google account; if it continues, the Firestore rules for this account need checking.';
    }
    if (code.includes('unavailable') || msg.toLowerCase().includes('offline')) {
      return 'Cloud sync is offline right now — progress is saved on this device and will sync when you are back online.';
    }
    if (code.includes('unauthenticated')) {
      return 'Google session expired. Please sign in again to resume cloud sync.';
    }
    return 'Could not sync progress to cloud right now. Progress is saved on this device.';
  };

  const pushProgressToCloud = async (uid: string, data: UserProgress, force = false) => {
    const fp = progressFingerprint(data);
    if (!force && fp === lastUploadedFpRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const result = await saveCloudProgress(uid, data, docExistsRef.current);
      setRulesPending(result.rulesPending);
      docExistsRef.current = true;
      lastUploadedFpRef.current = fp;
      setLastSyncedAt(formatSyncTime());
      setSyncStatus('synced');
    } catch (err) {
      setSyncError(formatSyncError(err));
      setSyncStatus('error');
    }
  };

  // On sign-in: upsert profile, merge local + cloud once, attach read-only live listener
  const uid = authUser?.uid;
  useEffect(() => {
    if (!authReady || !uid || !authUser) return;
    let active = true;
    let unsubDoc: (() => void) | null = null;

    async function initSync(currentUser: User, currentUid: string) {
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        await upsertUserProfile(currentUser);
        const cloud = await fetchCloudProgress(currentUid);
        if (!active) return;

        docExistsRef.current = cloud.exists;
        const local = progressRef.current;
        const hasPendingReset = (() => {
          try {
            return localStorage.getItem(PENDING_RESET_KEY) === '1';
          } catch {
            return false;
          }
        })();

        // If user performed a reset offline, honor local reset and overwrite cloud instead of merging old data back
        const merged =
          hasPendingReset || !cloud.progress ? local : mergeProgress(local, cloud.progress);

        saveProgress(merged);
        setProgress(merged);
        progressRef.current = merged;

        const mergedFp = progressFingerprint(merged);
        const cloudFp = cloud.progress ? progressFingerprint(cloud.progress) : '';

        if (hasPendingReset || !cloud.exists || mergedFp !== cloudFp) {
          const initResult = await saveCloudProgress(currentUid, merged, cloud.exists);
          setRulesPending(initResult.rulesPending);
          docExistsRef.current = true;
          try {
            localStorage.removeItem(PENDING_RESET_KEY);
          } catch {
            // ignore
          }
        }
        lastUploadedFpRef.current = mergedFp;
        syncReadyRef.current = true;
        if (!active) return;
        setLastSyncedAt(formatSyncTime());
        setSyncStatus('synced');

        // Read-only live listener for cross-device updates (never writes inside onSnapshot)
        const docRef = doc(db, 'users', currentUid, 'studyState', 'main');
        const path = `users/${currentUid}/studyState/main`;
        unsubDoc = onSnapshot(
          docRef,
          (snap) => {
            if (!snap.exists() || resetInFlightRef.current) return;
            docExistsRef.current = true;
            const d = snap.data() as Record<string, unknown>;
            const incomingCloud: UserProgress = {
              answered: sanitizeAnsweredMap(d.answeredMap as UserProgress['answered']),
              learnedKanji: dedupeBounded(d.learnedKanji as string[], STUDY_LIMITS.learnedKanjiMax),
              reviewKanji: dedupeBounded(d.reviewKanji as string[], STUDY_LIMITS.reviewKanjiMax),
              kanaMastered: dedupeBounded(d.kanaMastered as string[], STUDY_LIMITS.kanaMasteredMax),
              vocabMastered: dedupeBounded(
                d.vocabMastered as string[],
                STUDY_LIMITS.vocabMasteredMax,
              ),
              mockExams: sanitizeMockExams(d.mockExams as UserProgress['mockExams']),
              srsItems: sanitizeSrsItems(d.srsItems),
              dailySync: sanitizeDailySync(d.dailySync),
            };
            const incomingFp = progressFingerprint(incomingCloud);
            if (incomingFp === lastUploadedFpRef.current) return;
            lastUploadedFpRef.current = incomingFp;
            const mergedLive = mergeProgress(progressRef.current, incomingCloud);
            saveProgress(mergedLive);
            progressRef.current = mergedLive;
            setProgress(mergedLive);
            setLastSyncedAt(formatSyncTime());
            setSyncStatus('synced');
          },
          (error) => {
            void path;
            setSyncError(formatSyncError(error));
            setSyncStatus(navigator.onLine ? 'error' : 'offline');
          },
        );
      } catch (err) {
        if (!active) return;
        setSyncError(formatSyncError(err));
        setSyncStatus(navigator.onLine ? 'error' : 'offline');
      }
    }

    void initSync(authUser, uid);

    return () => {
      active = false;
      syncReadyRef.current = false;
      if (unsubDoc) unsubDoc();
    };
  }, [authReady, uid, authUser]);

  // Debounced auto-sync on local progress mutations (>= 1.2s, skips no-op writes)
  useEffect(() => {
    if (!authReady || !uid || !syncReadyRef.current || resetInFlightRef.current) return;
    const fp = progressFingerprint(progress);
    if (fp === lastUploadedFpRef.current) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      void pushProgressToCloud(uid, progressRef.current);
    }, 1200);
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, authReady, uid]);

  // Auto-flush unsynced local changes whenever user focuses app, returns from background, or reconnects
  useEffect(() => {
    if (!authReady || !uid) return;
    const flushNow = () => {
      if (!syncReadyRef.current || resetInFlightRef.current) return;
      if (navigator.onLine) {
        void pushProgressToCloud(uid, progressRef.current);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') flushNow();
    };
    window.addEventListener('online', flushNow);
    window.addEventListener('focus', flushNow);
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('online', flushNow);
      window.removeEventListener('focus', flushNow);
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, uid]);

  const handleResetSections = async (sections: {
    quizzes: boolean;
    kanji: boolean;
    kana: boolean;
    vocab: boolean;
    mockExams: boolean;
  }): Promise<{ cloudUpdated: boolean; offlineQueued: boolean }> => {
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }

    const prev = progressRef.current;
    const allSelected =
      sections.quizzes &&
      sections.kanji &&
      sections.kana &&
      sections.vocab &&
      sections.mockExams;

    const next: UserProgress = allSelected
      ? clearProgress()
      : {
          answered: sections.quizzes ? {} : prev.answered,
          learnedKanji: sections.kanji ? [] : prev.learnedKanji,
          reviewKanji: sections.kanji ? [] : prev.reviewKanji,
          kanaMastered: sections.kana ? [] : prev.kanaMastered,
          vocabMastered: sections.vocab ? [] : prev.vocabMastered || [],
          mockExams: sections.mockExams ? [] : prev.mockExams,
          srsItems: sections.quizzes ? [] : prev.srsItems || [],
          dailySync: prev.dailySync,
        };

    saveProgress(next);
    progressRef.current = next;
    setProgress(next);

    const nextFp = progressFingerprint(next);
    lastUploadedFpRef.current = nextFp;

    if (!authUser) {
      return { cloudUpdated: false, offlineQueued: false };
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      try {
        localStorage.setItem(PENDING_RESET_KEY, '1');
      } catch {
        // ignore
      }
      setSyncStatus('offline');
      return { cloudUpdated: false, offlineQueued: true };
    }

    resetInFlightRef.current = true;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const resetResult = await saveCloudProgress(authUser.uid, next, docExistsRef.current);
      setRulesPending(resetResult.rulesPending);
      docExistsRef.current = true;
      lastUploadedFpRef.current = nextFp;
      try {
        localStorage.removeItem(PENDING_RESET_KEY);
      } catch {
        // ignore
      }
      setLastSyncedAt(formatSyncTime());
      setSyncStatus('synced');
      return { cloudUpdated: true, offlineQueued: false };
    } catch (err) {
      try {
        localStorage.setItem(PENDING_RESET_KEY, '1');
      } catch {
        // ignore
      }
      setSyncError(formatSyncError(err));
      setSyncStatus('error');
      return { cloudUpdated: false, offlineQueued: true };
    } finally {
      window.setTimeout(() => {
        resetInFlightRef.current = false;
      }, 600);
    }
  };

  const authErrorMessage = (code: string): string => {
    switch (code) {
      case 'auth/unauthorized-domain':
        return 'Google sign-in is not allowed for this site yet (මේ site එකට Google login අවසර නැහැ). Add sihnalahiru.github.io in Firebase Console > Authentication > Settings > Authorized domains, then try again.';
      case 'auth/network-request-failed':
        return 'Network error during Google sign-in (අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කරන්න). Check your connection and try again.';
      case 'auth/operation-not-allowed':
        return 'Google sign-in is not enabled for this app (Google login සක්‍රීය කර නැහැ). Enable Google in Firebase Console > Authentication > Sign-in method.';
      case 'auth/popup-blocked':
        return 'Browser blocked the Google sign-in popup. Trying redirect sign-in instead…';
      case 'auth/too-many-requests':
        return 'Too many sign-in attempts. Wait a few minutes and try again.';
      case 'auth/internal-error':
        return 'Google sign-in hit an internal error (ඇතුළත දෝෂයක්). Trying redirect sign-in instead…';
      case 'auth/web-storage-unsupported':
        return 'This browser is blocking storage needed for Google sign-in (browser එක storage block කරනවා). Turn off Private Browsing / allow cookies for this site, then try again.';
      case 'auth/account-exists-with-different-credential':
        return 'This email already has an account with a different sign-in method. Use the original method for this email.';
      default:
        return `Google sign-in failed${code ? ` (${code})` : ''}. Please try again — if it keeps failing, screenshot this message and send it for help.`;
    }
  };

  const isStandalonePwa = () =>
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true);

  // Complete a redirect sign-in (used on iOS Home Screen PWAs where popups fail)
  useEffect(() => {
    let active = true;
    getRedirectResult(auth)
      .then((result) => {
        if (active && result?.user) {
          setSyncError(null);
          setSyncStatus('syncing');
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code: unknown }).code)
            : '';
        if (code && code !== 'auth/no-auth-event') {
          setSyncError(authErrorMessage(code));
          setSyncStatus('error');
        }
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleSignIn = async () => {
    setSyncError(null);
    // Popups are unreliable inside an installed iOS PWA — go straight to redirect.
    if (isStandalonePwa()) {
      try {
        await signInWithRedirect(auth, googleProvider);
      } catch (err: unknown) {
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code: unknown }).code)
            : '';
        setSyncError(authErrorMessage(code));
        setSyncStatus('error');
      }
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code === 'auth/cancelled-popup-request') {
        return;
      }
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/internal-error'
      ) {
        // Popup route failed in this browser — fall back to a full-page redirect.
        try {
          setSyncError(authErrorMessage('auth/popup-blocked'));
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: unknown) {
          const rCode =
            redirectErr && typeof redirectErr === 'object' && 'code' in redirectErr
              ? String((redirectErr as { code: unknown }).code)
              : '';
          setSyncError(authErrorMessage(rCode || code));
          setSyncStatus('error');
          return;
        }
      }
      setSyncError(authErrorMessage(code));
      setSyncStatus('error');
    }
  };

  const handleGoogleSignOut = async () => {
    setSyncError(null);
    await signOut(auth);
  };

  useEffect(() => {
    let active = true;

    async function fetchJsonWithFallback<T>(apiUrl: string, staticUrl: string): Promise<T> {
      const tryFetch = async (url: string): Promise<T | null> => {
        try {
          const res = await fetch(url);
          if (!res.ok) return null;
          const ct = res.headers.get('content-type') || '';
          if (!ct.includes('application/json')) return null;
          return (await res.json()) as T;
        } catch {
          return null;
        }
      };

      const fromApi = await tryFetch(apiUrl);
      if (fromApi !== null) return fromApi;

      const fromStatic = await tryFetch(staticUrl);
      if (fromStatic !== null) return fromStatic;

      throw new Error(`Failed to load ${apiUrl} (and static fallback ${staticUrl}).`);
    }

    async function fetchAll() {
      try {
        const [sumData, qData, kData, aData, audData, imgData, vocData] = await Promise.all([
          fetchJsonWithFallback<CurriculumSummary>('/api/summary', './data/summary.json'),
          fetchJsonWithFallback<NormalizedQuiz[]>('/api/quizzes', './data/quizzes.json'),
          fetchJsonWithFallback<KanjiEntry[]>('/api/kanji', './data/kanji.json'),
          fetchJsonWithFallback<KanaEntry[]>('/api/alphabet', './data/alphabet.json'),
          fetchJsonWithFallback<AudioTrack[]>('/api/audio', './data/audio.json'),
          fetchJsonWithFallback<GrammarImage[]>(
            '/api/grammar-images',
            './data/grammar-images.json',
          ),
          fetchJsonWithFallback<VocabRecord[]>('/api/vocabulary', './data/vocabulary.json'),
        ]);
        if (!active) return;
        setSummary(sumData);
        setQuizzes(qData);
        setKanji(kData);
        setAlphabet(aData);
        setAudioTracks(audData);
        setGrammarImages(imgData);
        setVocabulary(vocData);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load learning data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchAll();
    return () => {
      active = false;
    };
  }, []);

  const navigateTo = (next: NavTab) => {
    if (next === 'quiz' && tab !== 'quiz') {
      setQuizInitialBook('all');
      setQuizInitialMode('all');
      setQuizInitialCategory('all');
    }
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateProgress = (updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  };

  const handleAnswer = (quizId: string, selected: string, correct: boolean) => {
    const alreadyAnswered = Boolean(progressRef.current.answered[quizId]);
    updateProgress((prev) => ({
      ...prev,
      answered: {
        ...prev.answered,
        [quizId]: { selected, correct, timestamp: Date.now() },
      },
      // Wrong answers are scheduled for spaced review (1 → 3 → 7 days).
      srsItems: applySrsAnswer(prev.srsItems, quizId, correct, false),
    }));
    if (quizId.startsWith('reading-')) {
      // A reading passage counts once per day, when all its questions are answered.
      const passage = READING_PASSAGES.find((p) => p.questions.some((q) => q.id === quizId));
      if (passage) {
        const answeredIds = new Set(Object.keys(progressRef.current.answered));
        answeredIds.add(quizId);
        if (passage.questions.every((q) => answeredIds.has(q.id))) {
          updateDaily((prev) =>
            incrementDailyOnce(prev, 'reading', `reading-passage:${passage.id}`),
          );
        }
      }
    } else if (quizId.startsWith('kanji-paper-')) {
      // Kanji Paper Update quiz: each question counts once per day toward
      // the daily kanji target; replay is unlimited. Wrong answers already
      // feed SRS above.
      updateDaily((prev) => incrementDailyOnce(prev, 'kanji', `kanji-paper:${quizId}`));
    } else if (quizId.startsWith('essential-quiz-')) {
      // Essential Vocabulary quiz: correct answers count toward the daily
      // vocabulary target (once per question per day).
      if (correct) {
        updateDaily((prev) => incrementDailyOnce(prev, 'vocab', `essential-quiz:${quizId}`));
      }
    } else if (!alreadyAnswered) {
      updateDaily((prev) => incrementDailyOnce(prev, 'quiz', `quiz:${quizId}`));
    }
  };

  const handleReviewAnswer = (quizId: string, selected: string, correct: boolean) => {
    updateProgress((prev) => ({
      ...prev,
      answered: {
        ...prev.answered,
        [quizId]: { selected, correct, timestamp: Date.now() },
      },
      srsItems: applySrsAnswer(prev.srsItems, quizId, correct, true),
    }));
    updateDaily((prev) => incrementDailyOnce(prev, 'quiz', `review:${quizId}`));
  };

  const handleListeningDone = (quizId: string) => {
    updateDaily((prev) => incrementDailyOnce(prev, 'listening', `listening:${quizId}`));
  };

  // YouTube/TikTok Done = +1 daily listening, unlimited (keeps counting
  // past the target; replays count too — Lahiru asked for no cap).
  const handleVideoDone = (_videoId: string) => {
    updateDaily((prev) => incrementDaily(prev, 'listening', 1));
  };

  const handleWatchVideoPick = (pick: DailyVideoPick) => {
    setVideoFocus((prev) => ({
      category: pick.category,
      channelId: pick.channel.id,
      nonce: prev.nonce + 1,
    }));
    navigateTo('video');
  };

  const handleVideoPickDone = (pick: DailyVideoPick) => {
    updateDaily((prev) => incrementDailyOnce(prev, 'listening', pick.key));
  };

  const handleToggleLearnedKanji = (id: string) => {
    if (!progressRef.current.learnedKanji.includes(id)) {
      updateDaily((prev) => incrementDailyOnce(prev, 'kanji', `kanji:${id}`));
    }
    updateProgress((prev) => {
      const exists = prev.learnedKanji.includes(id);
      return {
        ...prev,
        learnedKanji: exists
          ? prev.learnedKanji.filter((x) => x !== id)
          : [...prev.learnedKanji, id],
        reviewKanji: exists ? prev.reviewKanji : prev.reviewKanji.filter((x) => x !== id),
      };
    });
  };

  const handleToggleReviewKanji = (id: string) => {
    updateProgress((prev) => {
      const exists = prev.reviewKanji.includes(id);
      return {
        ...prev,
        reviewKanji: exists
          ? prev.reviewKanji.filter((x) => x !== id)
          : [...prev.reviewKanji, id],
      };
    });
  };

  const handleToggleMasteredKana = (hiragana: string) => {
    updateProgress((prev) => {
      const exists = prev.kanaMastered.includes(hiragana);
      return {
        ...prev,
        kanaMastered: exists
          ? prev.kanaMastered.filter((x) => x !== hiragana)
          : [...prev.kanaMastered, hiragana],
      };
    });
  };

  const handleToggleMasteredVocab = (id: string) => {
    if (!(progressRef.current.vocabMastered || []).includes(id)) {
      updateDaily((prev) => incrementDailyOnce(prev, 'vocab', `vocab:${id}`));
    }
    updateProgress((prev) => {
      const current = prev.vocabMastered || [];
      const exists = current.includes(id);
      return {
        ...prev,
        vocabMastered: exists ? current.filter((x) => x !== id) : [...current, id],
      };
    });
  };

  const openSenseiWithContext = (
    section: string,
    topic = '',
    studiedText = '',
    mode: SenseiMode = 'review',
  ) => {
    setSenseiContext({ section, topic, studiedText, mode });
    setSenseiOpen(true);
  };

  const openTopSensei = () => {
    const label = SECTION_META[tab].label;
    const defaultText =
      tab === 'alphabet'
        ? `Kana mastered: ${progress.kanaMastered.length}/${alphabet.length}. Student is practicing Hiragana, Katakana, and daily greeting phrase writing.`
        : tab === 'vocabulary'
          ? `Vocabulary mastered: ${(progress.vocabMastered || []).length}/${vocabulary.length} across all 54 Irodori lessons.`
          : tab === 'kanji'
            ? `Kanji learned: ${progress.learnedKanji.length}/${kanji.length}. Marked for review: ${progress.reviewKanji.length}.`
            : tab === 'grammar'
              ? 'Irodori A1–A2 grammar patterns and 13 essential Japanese particles with conversation examples.'
              : tab === 'quiz'
                ? `Practice quizzes answered: ${Object.keys(progress.answered).length}/${quizzes.length}.`
                : tab === 'essential'
                  ? 'Essential Vocabulary Groups: time/dates, counters, places, food, family/body, weather and transport words with Sinhala meanings.'
                  : tab === 'reading'
                    ? 'Reading Comprehension: notices, messages and forms/tickets with Sinhala explanations.'
                    : tab === 'conversation'
                      ? 'Conversation & Expression: situation questions — greetings, requests, workplace, shopping, station, hospital, phone, invitations, permission.'
                      : tab === 'review'
                        ? 'Spaced-repetition review of past mistakes (1 → 3 → 7 day intervals).'
                        : tab === 'audio'
                  ? `Official Irodori MP3 audio library (${audioTracks.length} grammar & vocabulary tracks).`
                  : `JFT-Basic roadmap overview. Answered: ${Object.keys(progress.answered).length}/${quizzes.length}, Kanji: ${progress.learnedKanji.length}/${kanji.length}, Kana: ${progress.kanaMastered.length}/${alphabet.length}.`;
    openSenseiWithContext(label, `${label} Quick Review`, defaultText, 'review');
  };

  const handleFinishExam = (record: UserProgress['mockExams'][number]) => {
    updateProgress((prev) => ({
      ...prev,
      mockExams: [record, ...prev.mockExams].slice(0, 20),
    }));
    // A finished mock fills today's quiz target (its answers may already count).
    updateDaily((prev) => ensureDailyAtLeast(prev, 'quiz', Math.min(20, record.total)));
  };

  const handleAdjustDaily = (section: DailySection, delta: number) => {
    updateDaily((prev) => incrementDaily(prev, section, delta));
  };

  const handleStartBookQuiz = (bookId: BookId) => {
    setQuizInitialBook(bookId);
    setQuizInitialMode('all');
    setQuizInitialCategory('all');
    setTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuizMode = (mode: 'mistakes' | 'daily10') => {
    setQuizInitialBook('all');
    setQuizInitialMode(mode);
    setQuizInitialCategory('all');
    setTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeCategory = (category: TaskCategory) => {
    setQuizInitialBook('all');
    setQuizInitialMode('all');
    setQuizInitialCategory(category);
    setTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <p className="text-sm font-medium">Loading MyJFT curriculum...</p>
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center">
          <h1 className="text-lg font-bold text-slate-900">Unable to load MyJFT</h1>
          <p className="mt-2 text-sm text-rose-600">{error || 'Missing summary data.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Pure Mobile-First iOS / Android App Shell */}
      <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-slate-50 shadow-sm sm:border-x sm:border-slate-200">
        <OfflineIndicator />
        {/* Sticky Top Header + All 8 Navigation Menus (No Bottom Bar) */}
        <header className="safe-top sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          {/* Row 1: Brand / Back Button + AI Sensei / Exit CBT */}
          <div className="flex items-center justify-between gap-2 px-3.5 pb-2 pt-2">
            <div className="flex min-w-0 items-center gap-2">
              {tab !== 'home' ? (
                <button
                  onClick={() => navigateTo('home')}
                  aria-label="Back to Home"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-95 hover:bg-slate-100"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500 font-jp text-sm font-bold text-white shadow-xs">
                  日
                </div>
              )}

              <button onClick={() => navigateTo('home')} className="min-w-0 text-left">
                <div className="truncate text-sm font-bold leading-tight tracking-tight text-slate-900">
                  {tab === 'home' ? (
                    <span className="text-emerald-600">MyJFT</span>
                  ) : (
                    SECTION_META[tab].label
                  )}
                </div>
                <div className="truncate font-jp text-[10px] font-medium text-slate-400">
                  {tab === 'home' ? 'Irodori · JFT-Basic' : SECTION_META[tab].jp}
                </div>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {tab !== 'exam' ? (
                <>
                  {authReady && (
                    <button
                      type="button"
                      onClick={() => (authUser ? navigateTo('home') : void handleGoogleSignIn())}
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border transition active:scale-95 ${
                        authUser && syncStatus === 'synced'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                      title={
                        authUser ? `Cloud sync: ${syncStatus}` : 'Sign in with Google for cloud sync'
                      }
                      aria-label={authUser ? 'Cloud sync status' : 'Sign in with Google'}
                    >
                      <Cloud className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    onClick={openTopSensei}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition active:scale-95 hover:bg-emerald-500"
                    title="AI Sensei Review"
                  >
                    <span className="text-xs leading-none">🧑‍🏫</span>
                    <span>Sensei</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => navigateTo('home')}
                  className="rounded-xl bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white transition active:scale-95"
                >
                  Exit CBT
                </button>
              )}
            </div>
          </div>

          {/* Row 2: All 13 App Menus Always Visible in a Compact Top Grid */}
          <nav
            aria-label="Main navigation"
            className="grid grid-cols-7 gap-1 border-t border-slate-100 px-2.5 py-1.5 sm:grid-cols-[repeat(13,minmax(0,1fr))]"
          >
            {TOP_MENU_ITEMS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[10px] font-semibold transition active:scale-95 ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Scrollable Full-Height Content Area (No Fixed Bottom Bar!) */}
        <main className="safe-bottom flex-1 px-3.5 pb-10 pt-4 sm:px-4">
          {tab === 'home' && (
            <DashboardView
              summary={summary}
              progress={progress}
              images={grammarImages}
              onNavigate={navigateTo}
              onStartBookQuiz={handleStartBookQuiz}
              onStartQuizMode={handleStartQuizMode}
              onImportProgress={(next) => {
                saveProgress(next);
                progressRef.current = next;
                setProgress(next);
                if (authUser && navigator.onLine) {
                  void pushProgressToCloud(authUser.uid, next, true);
                }
              }}
              onResetSections={handleResetSections}
              dailyState={daily}
              onAdjustDaily={handleAdjustDaily}
              quizzes={quizzes}
              onReviewAnswer={handleReviewAnswer}
              dailySynced={Boolean(authUser) && syncStatus === 'synced' && !rulesPending}
              onWatchVideo={handleWatchVideoPick}
              onVideoPickDone={handleVideoPickDone}
              cloudSyncSlot={
                <CloudSyncCard
                  user={authUser}
                  authReady={authReady}
                  status={syncStatus}
                  lastSyncedAt={lastSyncedAt}
                  errorMessage={syncError}
                  onSignIn={() => void handleGoogleSignIn()}
                  onSignOut={() => void handleGoogleSignOut()}
                  onSyncNow={() => {
                    if (authUser) void pushProgressToCloud(authUser.uid, progressRef.current, true);
                  }}
                />
              }
            />
          )}
          {tab === 'alphabet' && (
            <AlphabetView
              alphabet={alphabet}
              mastered={progress.kanaMastered}
              onToggleMastered={handleToggleMasteredKana}
              roundsToday={todayState(daily).counts.alphabetRounds}
              onCompleteRound={() =>
                updateDaily((prev) => incrementDaily(prev, 'alphabetRounds', 1))
              }
            />
          )}
          {tab === 'vocabulary' && (
            <VocabularyView
              vocabulary={vocabulary}
              audioTracks={audioTracks}
              mastered={progress.vocabMastered || []}
              onToggleMastered={handleToggleMasteredVocab}
              onOpenSensei={(topic, text) => openSenseiWithContext('Vocabulary', topic, text)}
            />
          )}
          {tab === 'kanji' && (
            <KanjiView
              kanjiList={kanji}
              learnedKanji={progress.learnedKanji}
              reviewKanji={progress.reviewKanji}
              onToggleLearned={handleToggleLearnedKanji}
              onToggleReview={handleToggleReviewKanji}
              onAnswer={handleAnswer}
            />
          )}
          {tab === 'grammar' && (
            <GrammarLibraryView
              images={grammarImages}
              pdfs={summary.pdfs}
              audioTracks={audioTracks}
              onOpenSensei={(topic, text) =>
                openSenseiWithContext('Grammar & Particles', topic, text)
              }
            />
          )}
          {tab === 'quiz' && (
            <QuizView
              quizzes={quizzes}
              progress={progress}
              initialBook={quizInitialBook}
              initialMode={quizInitialMode}
              initialCategory={quizInitialCategory}
              onAnswer={handleAnswer}
              onOpenSensei={(topic, text, mode) =>
                openSenseiWithContext('Practice Quiz', topic, text, mode || 'coach')
              }
            />
          )}
          {tab === 'exam' && (
            <MockExamView
              quizzes={quizzes}
              onFinishExam={handleFinishExam}
              onAnswer={handleAnswer}
              onPracticeCategory={handlePracticeCategory}
              onOpenSensei={(topic, text, mode) =>
                openSenseiWithContext('Mock Exam Review', topic, text, mode || 'coach')
              }
            />
          )}
          {tab === 'essential' && (
            <EssentialVocabView
              mastered={progress.vocabMastered || []}
              onToggleMastered={handleToggleMasteredVocab}
              onAnswer={handleAnswer}
            />
          )}
          {tab === 'reading' && <ReadingView progress={progress} onAnswer={handleAnswer} />}
          {tab === 'conversation' && (
            <ConversationView answered={progress.answered} onAnswer={handleAnswer} />
          )}
          {tab === 'review' && (
            <ReviewSession
              dueItems={dueSrsItems(progress.srsItems)}
              quizzes={quizzes}
              onReviewAnswer={handleReviewAnswer}
              onClose={() => navigateTo('home')}
            />
          )}
          {tab === 'video' && (
            <VideoView
              initialCategory={videoFocus.category}
              initialChannelId={videoFocus.channelId}
              focusNonce={videoFocus.nonce}
              onVideoDone={handleVideoDone}
            />
          )}
          {tab === 'audio' && (
            <AudioLibraryView
              tracks={audioTracks}
              quizzes={quizzes}
              onAnswer={handleAnswer}
              onListeningDone={handleListeningDone}
            />
          )}
        </main>

        {/* Universal AI Sensei Popup Modal (available across study views + Mock Exam results coach) */}
        <AISenseiPopup
          open={senseiOpen && (tab !== 'exam' || senseiContext.mode === 'coach')}
          context={senseiContext}
          vocabulary={vocabulary}
          kanji={kanji}
          onClose={() => setSenseiOpen(false)}
        />
      </div>
    </div>
  );
}

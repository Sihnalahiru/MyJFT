import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Headphones,
  Languages,
  ListChecks,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Upload,
} from 'lucide-react';
import type { BookId, CurriculumSummary, GrammarImage, NormalizedQuiz, UserProgress } from '../types';
import { formatDuration } from '../utils/format';
import { exportProgressJson, parseImportedProgress } from '../utils/storage';
import { GRAMMAR_NOTES } from '../data/grammarNotes';
import { JAPANESE_PARTICLES } from '../data/particlesAndPhrases';
import { AUDITED_IMAGES, getAuditedImageUrl } from '../data/imageCatalog';
import { PWAInstallButton } from './PWAInstallButton';
import { DailyTargetCard } from './DailyTargetCard';
import { TodaysVideoCard } from './TodaysVideoCard';
import type { DailyVideoPick } from '../data/youtubeChannels';
import { todayState } from '../utils/dailyTargets';
import { ReviewSession } from './ReviewSession';
import { dueSrsItems } from '../utils/srs';
import { estimateScaledScore } from '../utils/mockScore';
import { CONVERSATION_QUESTIONS } from '../data/conversation';
import type { DailySection, DailyTargetState } from '../utils/dailyTargets';
import { ESSENTIAL_VOCABULARY } from '../data/essentialVocabulary';
import { READING_PASSAGES } from '../data/readingComprehension';
import homeHeroBanner from '../assets/images/home_hero_japan_1797848211591.jpg';

export type NavTab =
  | 'home'
  | 'alphabet'
  | 'vocabulary'
  | 'kanji'
  | 'grammar'
  | 'quiz'
  | 'exam'
  | 'audio'
  | 'essential'
  | 'reading'
  | 'conversation'
  | 'review'
  | 'video';

export interface ResetSectionsSelection {
  quizzes: boolean;
  kanji: boolean;
  kana: boolean;
  vocab: boolean;
  mockExams: boolean;
}

interface DashboardViewProps {
  summary: CurriculumSummary;
  progress: UserProgress;
  images: GrammarImage[];
  onNavigate: (tab: NavTab) => void;
  onStartBookQuiz: (bookId: BookId) => void;
  onStartQuizMode: (mode: 'mistakes' | 'daily10') => void;
  onImportProgress: (next: UserProgress) => void;
  onResetSections: (
    sections: ResetSectionsSelection,
  ) => Promise<{ cloudUpdated: boolean; offlineQueued: boolean }>;
  cloudSyncSlot?: React.ReactNode;
  dailyState: DailyTargetState;
  onAdjustDaily: (section: DailySection, delta: number) => void;
  quizzes: NormalizedQuiz[];
  onReviewAnswer: (questionId: string, selected: string, correct: boolean) => void;
  dailySynced: boolean;
  onWatchVideo: (pick: DailyVideoPick) => void;
  onVideoPickDone: (pick: DailyVideoPick) => void;
}

interface RoadmapNode {
  id: string;
  unit: string;
  title: string;
  jp: string;
  meta: string;
  progressPct: number;
  done: boolean;
  icon: React.ReactNode;
  offsetClass: string;
  action: () => void;
  accent: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  summary,
  progress,
  images,
  onNavigate,
  onStartBookQuiz,
  onStartQuizMode,
  onImportProgress,
  onResetSections,
  cloudSyncSlot,
  dailyState,
  onAdjustDaily,
  quizzes,
  onReviewAnswer,
  dailySynced,
  onWatchVideo,
  onVideoPickDone,
}) => {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [resetSelection, setResetSelection] = useState<ResetSectionsSelection>({
    quizzes: true,
    kanji: true,
    kana: true,
    vocab: true,
    mockExams: true,
  });
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const answeredValues = Object.values(progress.answered);
  const answeredCount = answeredValues.length;
  const correctCount = answeredValues.filter((a) => a.correct).length;
  const mistakesCount = answeredValues.filter((a) => !a.correct).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myjft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice({ ok: true, text: 'Backup JSON downloaded successfully.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    const restored = parseImportedProgress(text);
    if (!restored) {
      setBackupNotice({ ok: false, text: 'Invalid backup file. Please select a MyJFT JSON file.' });
      return;
    }
    onImportProgress(restored);
    setBackupNotice({
      ok: true,
      text: `Restored ${Object.keys(restored.answered).length} answers & ${restored.learnedKanji.length} kanji.`,
    });
  };

  const kanaPct = summary.total_kana > 0 ? Math.round((progress.kanaMastered.length / summary.total_kana) * 100) : 0;
  const kanjiPct = summary.total_kanji > 0 ? Math.round((progress.learnedKanji.length / summary.total_kanji) * 100) : 0;
  const starterDone = Object.keys(progress.answered).filter((k) => k.includes('_st_')).length;
  const starterPct = summary.by_book.starter > 0 ? Math.min(100, Math.round((starterDone / summary.by_book.starter) * 100)) : 0;
  const e1Done = Object.keys(progress.answered).filter((k) => k.includes('_e1_') || k.includes('elem1')).length;
  const e1Pct = summary.by_book.elem1 > 0 ? Math.min(100, Math.round((e1Done / summary.by_book.elem1) * 100)) : 0;
  const e2Done = Object.keys(progress.answered).filter((k) => k.includes('_e2_') || k.includes('elem2')).length;
  const e2Pct = summary.by_book.elem2 > 0 ? Math.min(100, Math.round((e2Done / summary.by_book.elem2) * 100)) : 0;
  const mockScaled = (e: UserProgress['mockExams'][number]) =>
    e.scaledScore ?? estimateScaledScore(e.score, e.total);
  const bestScaled =
    progress.mockExams.length > 0 ? Math.max(...progress.mockExams.map(mockScaled)) : 0;
  const lastMock = progress.mockExams[0] ? mockScaled(progress.mockExams[0]) : 0;
  const prevMock = progress.mockExams[1] ? mockScaled(progress.mockExams[1]) : 0;
  const mockTrend = lastMock && prevMock ? lastMock - prevMock : 0;
  const dueReview = dueSrsItems(progress.srsItems);

  const overallPct = Math.round(
    (kanaPct + kanjiPct + Math.min(100, Math.round((answeredCount / Math.max(1, summary.total_quizzes)) * 100))) / 3,
  );

  // Winding Duolingo-style Learning Roadmap covering EVERY section
  const roadmap: RoadmapNode[] = [
    {
      id: 'kana',
      unit: 'Unit 1 · Foundation',
      title: 'Alphabet & Phrase Writing',
      jp: 'ひらがな・かたかな',
      meta: `${progress.kanaMastered.length}/${summary.total_kana} kana · ScriptPad tracing`,
      progressPct: kanaPct,
      done: kanaPct >= 80,
      icon: <Languages className="h-6 w-6" />,
      offsetClass: 'self-center',
      action: () => onNavigate('alphabet'),
      accent: 'bg-emerald-500 text-white border-emerald-600',
    },
    {
      id: 'vocab',
      unit: 'Unit 2 · Words',
      title: 'Vocabulary ことば',
      jp: 'ことば と MP3',
      meta: `${summary.total_vocabulary} words (54L) · ${summary.total_vocab_audio} MP3s`,
      progressPct:
        summary.total_vocabulary > 0
          ? Math.round(((progress.vocabMastered?.length || 0) / summary.total_vocabulary) * 100)
          : 0,
      done: (progress.vocabMastered?.length || 0) >= summary.total_vocabulary && summary.total_vocabulary > 0,
      icon: <Sparkles className="h-6 w-6" />,
      offsetClass: 'self-start ml-6 sm:ml-10',
      action: () => onNavigate('vocabulary'),
      accent: 'bg-teal-500 text-white border-teal-600',
    },
    {
      id: 'essential',
      unit: 'Unit 2B · Essential Words',
      title: 'Essential Vocabulary Groups',
      jp: 'ひっす ことば',
      meta: `${ESSENTIAL_VOCABULARY.length} words · 7 categories · flashcards`,
      progressPct: Math.round(
        (ESSENTIAL_VOCABULARY.filter((w) => (progress.vocabMastered || []).includes(w.id)).length /
          Math.max(1, ESSENTIAL_VOCABULARY.length)) *
          100,
      ),
      done:
        ESSENTIAL_VOCABULARY.filter((w) => (progress.vocabMastered || []).includes(w.id))
          .length >= ESSENTIAL_VOCABULARY.length,
      icon: <Sparkles className="h-6 w-6" />,
      offsetClass: 'self-end mr-6 sm:mr-10',
      action: () => onNavigate('essential'),
      accent: 'bg-teal-600 text-white border-teal-700',
    },
    {
      id: 'reading',
      unit: 'Unit 2C · Reading',
      title: 'Reading Comprehension',
      jp: 'どっかい',
      meta: `${READING_PASSAGES.length} passages · notices, messages, tickets`,
      progressPct: Math.round(
        (READING_PASSAGES.flatMap((p) => p.questions).filter((q) => progress.answered[q.id])
          .length /
          Math.max(1, READING_PASSAGES.reduce((n, p) => n + p.questions.length, 0))) *
          100,
      ),
      done:
        READING_PASSAGES.flatMap((p) => p.questions).filter((q) => progress.answered[q.id])
          .length >= READING_PASSAGES.reduce((n, p) => n + p.questions.length, 0),
      icon: <FileText className="h-6 w-6" />,
      offsetClass: 'self-start ml-6 sm:ml-10',
      action: () => onNavigate('reading'),
      accent: 'bg-sky-600 text-white border-sky-700',
    },
    {
      id: 'grammar',
      unit: 'Unit 3 · Core Rules',
      title: 'Grammar & Particles',
      jp: 'ぶんぽう・じょし',
      meta: `${GRAMMAR_NOTES.length} patterns · ${JAPANESE_PARTICLES.length} particles · ${summary.total_grammar_images} photos`,
      progressPct:
        answeredCount > 0
          ? Math.min(100, Math.round((answeredCount / Math.max(1, summary.total_quizzes)) * 100))
          : 0,
      done: answeredCount >= summary.total_quizzes && summary.total_quizzes > 0,
      icon: <FileText className="h-6 w-6" />,
      offsetClass: 'self-end mr-6 sm:mr-10',
      action: () => onNavigate('grammar'),
      accent: 'bg-amber-500 text-white border-amber-600',
    },
    {
      id: 'kanji',
      unit: 'Unit 4 · Characters',
      title: 'Kanji 400 Studio',
      jp: 'かんじ 400',
      meta: `${progress.learnedKanji.length}/${summary.total_kanji} learned · Visuals & stories`,
      progressPct: kanjiPct,
      done: kanjiPct >= 80,
      icon: <BookOpen className="h-6 w-6" />,
      offsetClass: 'self-center',
      action: () => onNavigate('kanji'),
      accent: 'bg-emerald-600 text-white border-emerald-700',
    },
    {
      id: 'starter',
      unit: 'Unit 5 · Book 1 (A1)',
      title: 'Starter Practice Quiz',
      jp: '入門（にゅうもん）',
      meta: `${summary.by_book.starter} Qs · Tri-language JP/SI/EN`,
      progressPct: starterPct,
      done: starterPct >= 80,
      icon: <ListChecks className="h-6 w-6" />,
      offsetClass: 'self-start ml-6 sm:ml-10',
      action: () => onStartBookQuiz('starter'),
      accent: 'bg-sky-500 text-white border-sky-600',
    },
    {
      id: 'elem1',
      unit: 'Unit 6 · Book 2 (A2.1)',
      title: 'Elementary 1 Practice',
      jp: '初級1（しょきゅう1）',
      meta: `${summary.by_book.elem1} Qs · Reading & listening`,
      progressPct: e1Pct,
      done: e1Pct >= 80,
      icon: <Play className="h-6 w-6" />,
      offsetClass: 'self-end mr-6 sm:mr-10',
      action: () => onStartBookQuiz('elem1'),
      accent: 'bg-indigo-500 text-white border-indigo-600',
    },
    {
      id: 'elem2',
      unit: 'Unit 7 · Book 3 (A2.2)',
      title: 'Elementary 2 Practice',
      jp: '初級2（しょきゅう2）',
      meta: `${summary.by_book.elem2} Qs · Work & daily life`,
      progressPct: e2Pct,
      done: e2Pct >= 80,
      icon: <Play className="h-6 w-6" />,
      offsetClass: 'self-center',
      action: () => onStartBookQuiz('elem2'),
      accent: 'bg-rose-500 text-white border-rose-600',
    },
    {
      id: 'audio',
      unit: 'Unit 8 · Immersion',
      title: 'Audio Library (477 MP3s)',
      jp: 'リスニング MP3',
      meta: `${summary.total_grammar_audio} Grammar + ${summary.total_vocab_audio} Vocab`,
      progressPct:
        progress.mockExams.length > 0 || answeredCount > 0
          ? Math.min(100, Math.round((answeredCount / Math.max(1, summary.total_quizzes)) * 100))
          : 0,
      done: false,
      icon: <Headphones className="h-6 w-6" />,
      offsetClass: 'self-start ml-6 sm:ml-10',
      action: () => onNavigate('audio'),
      accent: 'bg-slate-800 text-white border-slate-900',
    },
    {
      id: 'conversation',
      unit: 'Unit 8B · Section 2',
      title: 'Conversation & Expression',
      jp: 'かいわ と ひょうげん',
      meta: `${CONVERSATION_QUESTIONS.length} situation questions · greetings, requests, workplace`,
      progressPct: Math.round(
        (CONVERSATION_QUESTIONS.filter((q) => progress.answered[q.id]?.correct).length /
          Math.max(1, CONVERSATION_QUESTIONS.length)) *
          100,
      ),
      done:
        CONVERSATION_QUESTIONS.filter((q) => progress.answered[q.id]?.correct).length >=
        CONVERSATION_QUESTIONS.length,
      icon: <Sparkles className="h-6 w-6" />,
      offsetClass: 'self-end mr-6 sm:mr-10',
      action: () => onNavigate('conversation'),
      accent: 'bg-cyan-600 text-white border-cyan-700',
    },
    {
      id: 'mock',
      unit: 'Final Boss · JFT-Basic',
      title: 'Real CBT Mock Exams',
      jp: 'もぎしけん（Paper 01–17）',
      meta: 'Paper 01–17 · 50Q · 60m CBT · 250 pt',
      progressPct: bestScaled > 0 ? Math.min(100, Math.round((bestScaled / 250) * 100)) : 0,
      done: bestScaled >= 200,
      icon: <ClipboardCheck className="h-6 w-6" />,
      offsetClass: 'self-center',
      action: () => onNavigate('exam'),
      accent: 'bg-emerald-600 text-white border-emerald-700',
    },
  ];

  // Curated visually audited real Irodori illustrations for Home showcase
  const showcaseIds = ['b1_9', 'b1_100', 'b1_66', 'b2_50', 'b1_147', 'b3_75'];
  const showcaseItems = showcaseIds
    .map((id) => AUDITED_IMAGES.find((e) => e.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="space-y-5">
      {/* Pro Mobile Hero Progress Banner with Nano Banana Japan Illustration */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-600 text-white shadow-sm">
        <div className="relative h-32 w-full overflow-hidden">
          <img
            src={homeHeroBanner}
            alt="Tokyo street and Mt. Fuji study journey illustration"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/80 via-emerald-900/45 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-between gap-3 px-5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                JFT-Basic · Irodori Roadmap
              </div>
              <h1 className="mt-0.5 text-xl font-bold tracking-tight drop-shadow-xs">
                Your Learning Path
              </h1>
              <div className="font-si mt-0.5 text-[11px] text-emerald-50/90">
                ජපන් භාෂාව පියවරෙන් පියවර
              </div>
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl bg-emerald-950/55 px-3 py-1.5 backdrop-blur-xs">
              <Flame className="h-4 w-4 text-amber-300" />
              <span className="font-mono-num text-sm font-bold">{overallPct}%</span>
            </div>
          </div>
        </div>

        <div className="p-5 pt-3.5">

        {/* Compact Progress Bar */}
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
          <div
            style={{ width: `${Math.max(4, overallPct)}%` }}
            className="h-full rounded-full bg-amber-300 transition-all duration-500"
          />
        </div>

        {/* 4 Compact Live Stats */}
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          <div className="rounded-2xl bg-white/10 py-2">
            <div className="font-mono-num text-sm font-bold">{answeredCount}</div>
            <div className="text-[10px] text-emerald-100">Qs Done</div>
          </div>
          <div className="rounded-2xl bg-white/10 py-2">
            <div className="font-mono-num text-sm font-bold">{accuracy}%</div>
            <div className="text-[10px] text-emerald-100">Accuracy</div>
          </div>
          <div className="rounded-2xl bg-white/10 py-2">
            <div className="font-mono-num text-sm font-bold">{progress.learnedKanji.length}</div>
            <div className="text-[10px] text-emerald-100">Kanji</div>
          </div>
          <div className="rounded-2xl bg-white/10 py-2">
            <div className="font-mono-num text-sm font-bold">{bestScaled || '—'}</div>
            <div className="text-[10px] text-emerald-100">Best /250</div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('exam')}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3 text-sm font-bold text-emerald-700 shadow-xs transition active:scale-[0.99]"
        >
          <ClipboardCheck className="h-4 w-4" />
          Start Real 60-Min JFT-Basic Mock
        </button>
        </div>
      </section>

      {/* Daily targets + 30-day plan */}
      <DailyTargetCard
        state={dailyState}
        progress={progress}
        overallPct={overallPct}
        onNavigate={onNavigate}
        onAdjust={onAdjustDaily}
        synced={dailySynced}
      />

      {/* Today's YouTube picks (JFT + Kaiwa rotation) */}
      <TodaysVideoCard
        countedKeys={todayState(dailyState).counted}
        onWatch={onWatchVideo}
        onDone={onVideoPickDone}
      />

      {/* Google Login & Cross-Device Cloud Sync */}
      {cloudSyncSlot}

      {/* Spaced-repetition review due today + mock score trend */}
      {progress.mockExams.length > 0 && (
        <section className="rounded-3xl border border-emerald-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                Mock Exam Score (estimate)
              </div>
              <div className="font-si text-[11px] text-slate-500">
                පාස් ලකුණ 200/250 — අන්තිම mock එකයි හොඳම එකයි
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('exam')}
              className="rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white transition active:scale-95"
            >
              New Mock
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-emerald-50 py-2.5">
              <div className="font-mono-num text-lg font-bold text-emerald-800">{lastMock}</div>
              <div className="text-[10px] font-semibold text-emerald-700">Last /250</div>
            </div>
            <div className="rounded-2xl bg-teal-50 py-2.5">
              <div className="font-mono-num text-lg font-bold text-teal-800">{bestScaled}</div>
              <div className="text-[10px] font-semibold text-teal-700">Best /250</div>
            </div>
            <div className="rounded-2xl bg-slate-50 py-2.5">
              <div
                className={`font-mono-num text-lg font-bold ${
                  mockTrend > 0 ? 'text-emerald-600' : mockTrend < 0 ? 'text-rose-600' : 'text-slate-600'
                }`}
              >
                {progress.mockExams.length > 1
                  ? `${mockTrend > 0 ? '▲ +' : mockTrend < 0 ? '▼ ' : ''}${mockTrend}`
                  : '—'}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">Trend</div>
            </div>
          </div>
          <div className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`progress-bar h-full rounded-full ${lastMock >= 200 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${Math.min(100, (lastMock / 250) * 100)}%` }}
            />
            <span className="absolute top-0 h-full w-0.5 bg-rose-500" style={{ left: '80%' }} />
          </div>
          <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
            <span>0</span>
            <span className="text-rose-500">Pass 200</span>
            <span>250</span>
          </div>
        </section>
      )}

      <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-800">
              <AlertCircle className="h-3.5 w-3.5" />
              Review Due Today · නැවත බැලීම
            </div>
            <h2 className="mt-0.5 text-base font-bold text-slate-900">
              {dueReview.length > 0
                ? `${dueReview.length} questions due for review`
                : 'No reviews due today 🎉'}
            </h2>
            <p className="font-si text-[11px] text-slate-600">
              වැරදුණු ප්‍රශ්න දවස් 1 → 3 → 7 පිළිවෙළට ආයෙත් එනවා. ඒකයි මතක තියාගන්න රහස.
            </p>
          </div>
          <span className="font-mono-num shrink-0 rounded-2xl bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-900">
            {dueReview.length}Q
          </span>
        </div>
        {reviewOpen ? (
          <div className="mt-3">
            <ReviewSession
              dueItems={dueReview}
              quizzes={quizzes}
              onReviewAnswer={onReviewAnswer}
              onClose={() => setReviewOpen(false)}
            />
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={dueReview.length === 0}
              onClick={() => setReviewOpen(true)}
              className="rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950 transition active:scale-[0.98] hover:bg-amber-400 disabled:opacity-40"
            >
              Start Review ({Math.min(dueReview.length, 20)}Q)
            </button>
            <button
              type="button"
              onClick={() => onStartQuizMode('mistakes')}
              className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-800 transition active:scale-[0.98] hover:bg-rose-100"
            >
              All Mistakes ({mistakesCount})
            </button>
          </div>
        )}
      </section>

      {/* Duolingo-Style Winding Learning Roadmap */}
      <section className="rounded-3xl border border-slate-200 bg-white px-4 py-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Study Roadmap</h2>
            <p className="font-si text-xs text-slate-500">
              පිළිවෙළට ටැප් කරලා සියලුම කොටස් ඉගෙනගන්න
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-emerald-700">
            {roadmap.filter((n) => n.done).length}/{roadmap.length} done
          </span>
        </div>

        <div className="relative flex flex-col gap-3">
          {/* Subtle vertical connecting spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-1/2 top-10 w-1 -translate-x-1/2 rounded-full bg-slate-100"
          />

          {roadmap.map((node, idx) => (
            <button
              key={node.id}
              onClick={node.action}
              className={`relative z-10 flex w-[90%] max-w-[360px] items-center gap-3.5 rounded-2xl border-2 border-slate-100 bg-white p-3 text-left shadow-xs transition active:scale-[0.98] hover:border-emerald-300 ${node.offsetClass}`}
            >
              <div
                className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-b-4 ${node.accent}`}
              >
                {node.icon}
                {node.done && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-900 ring-2 ring-white">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  <span>{node.unit}</span>
                  <span className="font-mono-num text-emerald-700">{idx + 1}</span>
                </div>
                <div className="truncate text-sm font-bold text-slate-900">{node.title}</div>
                <div className="font-jp text-[11px] font-medium text-slate-400">{node.jp}</div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${Math.max(node.progressPct > 0 ? 8 : 0, node.progressPct)}%` }}
                      className="h-full rounded-full bg-emerald-500"
                    />
                  </div>
                  <span className="font-mono-num text-[10px] font-semibold text-slate-500">
                    {node.progressPct}%
                  </span>
                </div>
                <div className="mt-0.5 truncate text-[10px] text-slate-400">{node.meta}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Visually Audited Real In-App Media Strip */}
      {(showcaseItems.length > 0 || images.length > 0) && (
        <section className="rounded-3xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Audited Irodori Visuals Inside App
              </h2>
              <p className="text-[11px] text-slate-500">
                {AUDITED_IMAGES.length} matched illustrations · {summary.total_grammar_audio + summary.total_vocab_audio} MP3s
              </p>
            </div>
            <button
              onClick={() => onNavigate('grammar')}
              className="text-xs font-semibold text-emerald-700"
            >
              View all {summary.total_grammar_images}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {showcaseItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate('vocabulary')}
                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left transition hover:border-emerald-400"
              >
                <div className="aspect-square bg-white p-1.5">
                  <img
                    src={getAuditedImageUrl(item)}
                    alt={item.label_en}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="border-t border-slate-100 px-2 py-1 text-center">
                  <div className="font-jp truncate text-[10px] font-bold text-slate-800">
                    {item.label_jp}
                  </div>
                  <div className="truncate text-[9px] text-slate-500">{item.label_en}</div>
                </div>
              </button>
            ))}
          </div>
          <a
            href="https://www.irodori.jpf.go.jp/en/resources.html"
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
          >
            <span>Official Irodori Resources (irodori.jpf.go.jp)</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        </section>
      )}

      {/* Mock Exam History */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4">
        <div className="mb-2.5 flex items-center gap-2">
          <Trophy className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">Recent Mock Scores</h2>
        </div>
        {progress.mockExams.length === 0 ? (
          <p className="text-xs text-slate-500">
            No mock exams yet. Complete any of Paper 01–17 (50Q · 60m) to track your 250-point score.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {progress.mockExams.slice(0, 4).map((exam) => {
              const scaled = Math.round((exam.score / exam.total) * 250);
              const passed = scaled >= 200;
              return (
                <div key={exam.id} className="flex items-center justify-between py-2 text-xs">
                  <div>
                    <span className="font-mono-num font-bold text-slate-900">
                      {scaled} / 250
                    </span>{' '}
                    <span className="text-slate-400">
                      ({exam.score}/{exam.total} · {formatDuration(exam.durationSec)})
                    </span>
                  </div>
                  <span className={`font-bold ${passed ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {passed ? 'PASS' : 'PRACTICE'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* PWA Install Card */}
      <PWAInstallButton />

      {/* Backup, Restore & Reset Progress */}
      <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-slate-800">Backup &amp; Restore Progress</div>
            <div className="text-[11px] text-slate-500">
              Export or move your study data between devices (JSON)
            </div>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
            >
              <Upload className="h-3.5 w-3.5" /> Import
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
          </div>
        </div>

        {backupNotice && (
          <div
            className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold ${
              backupNotice.ok
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {backupNotice.text}
          </div>
        )}

        <div className="space-y-3 border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-800">Reset Study Progress</div>
              <div className="text-[11px] text-slate-500">
                Choose which sections to clear (device &amp; cloud)
              </div>
            </div>
            {!confirmReset && (
              <button
                type="button"
                onClick={() => {
                  setResetNotice(null);
                  setConfirmReset(true);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Customize Reset
              </button>
            )}
          </div>

          {resetNotice && (
            <div className="rounded-xl bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-800">
              {resetNotice}
            </div>
          )}

          {confirmReset && (
            <div className="space-y-2.5 rounded-2xl border border-rose-200 bg-rose-50/50 p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-rose-900">Select sections to reset:</span>
                <div className="flex gap-2 font-semibold">
                  <button
                    type="button"
                    onClick={() =>
                      setResetSelection({
                        quizzes: true,
                        kanji: true,
                        kana: true,
                        vocab: true,
                        mockExams: true,
                      })
                    }
                    className="text-emerald-700 underline"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setResetSelection({
                        quizzes: false,
                        kanji: false,
                        kana: false,
                        vocab: false,
                        mockExams: false,
                      })
                    }
                    className="text-slate-600 underline"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                {(
                  [
                    {
                      key: 'quizzes',
                      label: 'Practice Quizzes & Mistakes Deck',
                      count: `${answeredCount} done`,
                    },
                    {
                      key: 'kanji',
                      label: 'Kanji Learned & Review',
                      count: `${progress.learnedKanji.length + progress.reviewKanji.length} saved`,
                    },
                    {
                      key: 'kana',
                      label: 'Alphabet / Kana Mastered',
                      count: `${progress.kanaMastered.length} mastered`,
                    },
                    {
                      key: 'vocab',
                      label: 'Vocabulary Mastered',
                      count: `${(progress.vocabMastered || []).length} words`,
                    },
                    {
                      key: 'mockExams',
                      label: 'Mock Exam Score History',
                      count: `${progress.mockExams.length} exams`,
                    },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                  >
                    <span className="flex items-center gap-2 font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={resetSelection[item.key]}
                        onChange={(e) =>
                          setResetSelection((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-rose-600"
                      />
                      {item.label}
                    </span>
                    <span className="font-mono-num text-[10px] font-semibold text-slate-500">
                      {item.count}
                    </span>
                  </label>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  disabled={
                    resetBusy ||
                    !Object.values(resetSelection).some(Boolean)
                  }
                  onClick={() => {
                    void (async () => {
                      setResetBusy(true);
                      const result = await onResetSections(resetSelection);
                      setResetBusy(false);
                      setConfirmReset(false);
                      setResetNotice(
                        result.cloudUpdated
                          ? 'Selected progress reset on this device & Google Cloud.'
                          : result.offlineQueued
                            ? 'Reset locally — cloud will update automatically when online.'
                            : 'Selected progress reset on this device.',
                      );
                    })();
                  }}
                  className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  {resetBusy ? 'Resetting...' : 'Reset Selected'}
                </button>
                <button
                  type="button"
                  disabled={resetBusy}
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
      <p className="pt-2 text-center text-[10px] font-medium text-slate-400">MyJFT v2026.12.22-zoomfix</p>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileText,
  GraduationCap,
  Headphones,
  Home,
  Languages,
  ListChecks,
  Loader2,
  MoreHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AudioTrack,
  BookId,
  CurriculumSummary,
  GrammarImage,
  KanaEntry,
  KanjiEntry,
  NormalizedQuiz,
  UserProgress,
  VocabRecord,
} from './types';
import { clearProgress, loadProgress, saveProgress } from './utils/storage';
import { DashboardView, type NavTab } from './components/DashboardView';
import { QuizView } from './components/QuizView';
import { MockExamView } from './components/MockExamView';
import { KanjiView } from './components/KanjiView';
import { AlphabetView } from './components/AlphabetView';
import { AudioLibraryView } from './components/AudioLibraryView';
import { GrammarLibraryView } from './components/GrammarLibraryView';
import { VocabularyView } from './components/VocabularyView';
import { AISenseiPopup, type SenseiContext } from './components/AISenseiPopup';

const SECTION_META: Record<NavTab, { label: string; jp: string }> = {
  home: { label: 'Home', jp: 'ホーム' },
  alphabet: { label: 'Alphabet & Tracing', jp: 'ひらがな・かたかな' },
  vocabulary: { label: 'Vocabulary', jp: 'ことば' },
  kanji: { label: 'Kanji 400', jp: 'かんじ' },
  grammar: { label: 'Grammar & Particles', jp: 'ぶんぽう・じょし' },
  quiz: { label: 'Practice Quiz', jp: 'れんしゅう' },
  exam: { label: 'Mock Exam', jp: 'もぎしけん' },
  audio: { label: 'Audio Library', jp: 'おんせい' },
};

const LEARN_TABS: NavTab[] = ['alphabet', 'vocabulary', 'kanji', 'grammar', 'audio'];

export default function App() {
  const [tab, setTab] = useState<NavTab>('home');
  const [quizInitialBook, setQuizInitialBook] = useState<BookId | 'all'>('all');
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

  const [activeSheet, setActiveSheet] = useState<'none' | 'learn' | 'more'>('none');
  const [senseiOpen, setSenseiOpen] = useState(false);
  const [senseiContext, setSenseiContext] = useState<SenseiContext>({
    section: 'MyJFT Study',
    topic: '',
    studiedText: '',
  });

  useEffect(() => {
    let active = true;
    async function fetchAll() {
      try {
        const [sumRes, qRes, kRes, aRes, audRes, imgRes, vocRes] = await Promise.all([
          fetch('/api/summary'),
          fetch('/api/quizzes'),
          fetch('/api/kanji'),
          fetch('/api/alphabet'),
          fetch('/api/audio'),
          fetch('/api/grammar-images'),
          fetch('/api/vocabulary'),
        ]);
        if (
          !sumRes.ok ||
          !qRes.ok ||
          !kRes.ok ||
          !aRes.ok ||
          !audRes.ok ||
          !imgRes.ok ||
          !vocRes.ok
        ) {
          throw new Error('Failed to load MyJFT curriculum data from server.');
        }
        const [sumData, qData, kData, aData, audData, imgData, vocData] = await Promise.all([
          sumRes.json(),
          qRes.json(),
          kRes.json(),
          aRes.json(),
          audRes.json(),
          imgRes.json(),
          vocRes.json(),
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
    if (next === 'quiz' && tab !== 'quiz') setQuizInitialBook('all');
    setActiveSheet('none');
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
    updateProgress((prev) => ({
      ...prev,
      answered: {
        ...prev.answered,
        [quizId]: { selected, correct, timestamp: Date.now() },
      },
    }));
  };

  const handleToggleLearnedKanji = (id: string) => {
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
    updateProgress((prev) => {
      const current = prev.vocabMastered || [];
      const exists = current.includes(id);
      return {
        ...prev,
        vocabMastered: exists ? current.filter((x) => x !== id) : [...current, id],
      };
    });
  };

  const openSenseiWithContext = (section: string, topic = '', studiedText = '') => {
    setActiveSheet('none');
    setSenseiContext({ section, topic, studiedText });
    setSenseiOpen(true);
  };

  const openFloatingSensei = () => {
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
                : tab === 'audio'
                  ? `Official Irodori MP3 audio library (${audioTracks.length} grammar & vocabulary tracks).`
                  : `JFT-Basic roadmap overview. Answered: ${Object.keys(progress.answered).length}/${quizzes.length}, Kanji: ${progress.learnedKanji.length}/${kanji.length}, Kana: ${progress.kanaMastered.length}/${alphabet.length}.`;
    openSenseiWithContext(label, `${label} Quick Review`, defaultText);
  };

  const handleFinishExam = (record: UserProgress['mockExams'][number]) => {
    updateProgress((prev) => ({
      ...prev,
      mockExams: [record, ...prev.mockExams].slice(0, 20),
    }));
  };

  const handleStartBookQuiz = (bookId: BookId) => {
    setQuizInitialBook(bookId);
    setActiveSheet('none');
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

  const learnItems: Array<{
    id: NavTab;
    title: string;
    subtitle: string;
    meta: string;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      id: 'alphabet',
      title: 'Alphabet & Tracing',
      subtitle: 'ひらがな・かたかな・ScriptPad',
      meta: `${progress.kanaMastered.length}/${alphabet.length}`,
      icon: <Languages className="h-5 w-5" />,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'vocabulary',
      title: 'Vocabulary',
      subtitle: '54 lessons · Images & MP3 audio',
      meta: `${vocabulary.length} words`,
      icon: <Sparkles className="h-5 w-5" />,
      accent: 'bg-teal-50 text-teal-700',
    },
    {
      id: 'kanji',
      title: 'Kanji 400 Studio',
      subtitle: 'Visuals, strokes & Sinhala stories',
      meta: `${progress.learnedKanji.length}/${kanji.length}`,
      icon: <BookOpen className="h-5 w-5" />,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      id: 'grammar',
      title: 'Grammar & Particles',
      subtitle: '29 patterns · 13 particles · 5 ex each',
      meta: `${grammarImages.length} photos`,
      icon: <FileText className="h-5 w-5" />,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      id: 'audio',
      title: 'Audio Library',
      subtitle: 'Official Irodori grammar & vocab MP3',
      meta: `${audioTracks.length} MP3s`,
      icon: <Headphones className="h-5 w-5" />,
      accent: 'bg-indigo-50 text-indigo-700',
    },
  ];

  const isLearnActive = LEARN_TABS.includes(tab);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Pure Mobile-First iOS / Android App Shell */}
      <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-slate-50 shadow-sm sm:border-x sm:border-slate-200">
        {/* Sticky Mobile App Header with Back Button on Sub-Pages */}
        <header className="safe-top sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3.5 pb-2.5 backdrop-blur">
          <div className="flex min-w-0 items-center gap-2">
            {tab !== 'home' ? (
              <button
                onClick={() => navigateTo('home')}
                aria-label="Back to Home"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-95 hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 font-jp text-base font-bold text-white shadow-xs">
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

          <button
            onClick={() => navigateTo(tab === 'exam' ? 'home' : 'exam')}
            className="shrink-0 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition active:scale-95"
          >
            {tab === 'exam' ? 'Exit CBT' : 'Paper 01–16'}
          </button>
        </header>

        {/* Scrollable Mobile Content Area */}
        <main className="flex-1 px-3.5 pb-28 pt-4 sm:px-4">
          {tab === 'home' && (
            <DashboardView
              summary={summary}
              progress={progress}
              images={grammarImages}
              onNavigate={navigateTo}
              onStartBookQuiz={handleStartBookQuiz}
              onResetProgress={() => setProgress(clearProgress())}
            />
          )}
          {tab === 'alphabet' && (
            <AlphabetView
              alphabet={alphabet}
              mastered={progress.kanaMastered}
              onToggleMastered={handleToggleMasteredKana}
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
              onAnswer={handleAnswer}
            />
          )}
          {tab === 'exam' && (
            <MockExamView quizzes={quizzes} onFinishExam={handleFinishExam} />
          )}
          {tab === 'audio' && <AudioLibraryView tracks={audioTracks} />}
        </main>

        {/* Universal AI Sensei Floating Button (available on all sections EXCEPT Mock Exam) */}
        {tab !== 'exam' && activeSheet === 'none' && (
          <button
            onClick={openFloatingSensei}
            className="fixed bottom-20 right-4 z-30 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-lg ring-2 ring-white transition active:scale-95 hover:bg-emerald-500"
            title="AI Sensei Review"
          >
            <span className="text-sm leading-none">🧑‍🏫</span>
            <span>AI Sensei</span>
          </button>
        )}

        {/* Universal AI Sensei Popup Modal */}
        <AISenseiPopup
          open={senseiOpen && tab !== 'exam'}
          context={senseiContext}
          onClose={() => setSenseiOpen(false)}
        />

        {/* In-App Bottom Sheet: Learn / More */}
        {activeSheet !== 'none' && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 pt-8 backdrop-blur-[1px]"
            onClick={() => setActiveSheet('none')}
          >
            <div
              className="flex max-h-[82dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Pinned Sheet Header (always visible) */}
              <div className="shrink-0 border-b border-slate-100 px-4 pb-2.5 pt-2.5">
                <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-200" />
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-slate-900">
                      {activeSheet === 'learn' ? 'Study Modules' : 'All Sections & Tools'}
                    </h2>
                    <p className="truncate text-[11px] text-slate-500">
                      {activeSheet === 'learn'
                        ? 'Pick a lesson studio to continue studying'
                        : 'Quick jump to any MyJFT section or resource'}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSheet('none')}
                    aria-label="Close menu"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition active:scale-95 hover:bg-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Sheet Body */}
              <div className="safe-bottom flex-1 overflow-y-auto px-4 pt-3">
                {activeSheet === 'learn' ? (
                  <div className="space-y-2 pb-2">
                    {learnItems.map((item) => {
                      const selected = tab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => navigateTo(item.id)}
                          className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition active:scale-[0.99] ${
                            selected
                              ? 'border-emerald-400 bg-emerald-50/70'
                              : 'border-slate-200 bg-white hover:border-emerald-300'
                          }`}
                        >
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                          >
                            {item.icon}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-900">{item.title}</div>
                            <div className="truncate text-[11px] text-slate-500">
                              {item.subtitle}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <span className="font-mono-num text-[11px] font-semibold text-emerald-700">
                              {item.meta}
                            </span>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2.5 pb-2">
                    <div className="grid grid-cols-2 gap-2">
                      {learnItems.map((item) => {
                        const selected = tab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => navigateTo(item.id)}
                            className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition active:scale-[0.99] ${
                              selected
                                ? 'border-emerald-400 bg-emerald-50/70'
                                : 'border-slate-200 bg-white hover:border-emerald-300'
                            }`}
                          >
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                            >
                              {item.icon}
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-slate-900">
                                {item.title}
                              </div>
                              <div className="font-mono-num truncate text-[10px] font-semibold text-emerald-700">
                                {item.meta}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                      <button
                        onClick={() => navigateTo('quiz')}
                        className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition active:scale-[0.99] ${
                          tab === 'quiz'
                            ? 'border-emerald-400 bg-emerald-50/70'
                            : 'border-slate-200 bg-white hover:border-emerald-300'
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                          <ListChecks className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-slate-900">Practice</div>
                          <div className="font-mono-num truncate text-[10px] font-semibold text-emerald-700">
                            {quizzes.length} Qs
                          </div>
                        </div>
                      </button>
                    </div>

                    <button
                      onClick={() => navigateTo('exam')}
                      className="flex w-full items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800 transition active:scale-[0.99]"
                    >
                      <span className="flex items-center gap-2">
                        <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                        Mock Exams (Paper 01–16 · 50Q · 60m)
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </button>

                    {tab !== 'exam' && (
                      <button
                        onClick={openFloatingSensei}
                        className="flex w-full items-center justify-between rounded-2xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white transition active:scale-[0.99]"
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-sm">🧑‍🏫</span>
                          Open AI Sensei Review
                        </span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}

                    <a
                      href="https://www.irodori.jpf.go.jp/en/resources.html"
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700"
                    >
                      <span>Official Irodori Resources (irodori.jpf.go.jp)</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Crisp Native 5-Tab iOS / Android Bottom Navigation Bar (No Horizontal Scroll) */}
        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto max-w-lg border-t border-slate-200 bg-white/95 px-2 pt-1.5 backdrop-blur">
          <div className="grid grid-cols-5 gap-1">
            <button
              onClick={() => navigateTo('home')}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition active:scale-95 ${
                tab === 'home' && activeSheet === 'none'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-500'
              }`}
            >
              <Home className="h-5 w-5" />
              <span>Home</span>
            </button>

            <button
              onClick={() => setActiveSheet((s) => (s === 'learn' ? 'none' : 'learn'))}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition active:scale-95 ${
                isLearnActive || activeSheet === 'learn'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-500'
              }`}
            >
              <GraduationCap className="h-5 w-5" />
              <span>Learn</span>
            </button>

            <button
              onClick={() => navigateTo('quiz')}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition active:scale-95 ${
                tab === 'quiz' && activeSheet === 'none'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-500'
              }`}
            >
              <ListChecks className="h-5 w-5" />
              <span>Practice</span>
            </button>

            <button
              onClick={() => navigateTo('exam')}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition active:scale-95 ${
                tab === 'exam' && activeSheet === 'none'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-500'
              }`}
            >
              <ClipboardCheck className="h-5 w-5" />
              <span>Mock Exam</span>
            </button>

            <button
              onClick={() => setActiveSheet((s) => (s === 'more' ? 'none' : 'more'))}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition active:scale-95 ${
                activeSheet === 'more' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500'
              }`}
            >
              <MoreHorizontal className="h-5 w-5" />
              <span>More</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}

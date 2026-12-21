import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  FileText,
  Headphones,
  Home,
  Languages,
  ListChecks,
  Loader2,
  Sparkles,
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

const TOP_MENU_ITEMS: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
  { id: 'home', label: 'Home', icon: <Home className="h-3.5 w-3.5" /> },
  { id: 'alphabet', label: 'Alphabet', icon: <Languages className="h-3.5 w-3.5" /> },
  { id: 'vocabulary', label: 'Vocab', icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: 'kanji', label: 'Kanji', icon: <BookOpen className="h-3.5 w-3.5" /> },
  { id: 'grammar', label: 'Grammar', icon: <FileText className="h-3.5 w-3.5" /> },
  { id: 'quiz', label: 'Practice', icon: <ListChecks className="h-3.5 w-3.5" /> },
  { id: 'exam', label: 'Mock Exam', icon: <ClipboardCheck className="h-3.5 w-3.5" /> },
  { id: 'audio', label: 'Audio', icon: <Headphones className="h-3.5 w-3.5" /> },
];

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

  const [senseiOpen, setSenseiOpen] = useState(false);
  const [senseiContext, setSenseiContext] = useState<SenseiContext>({
    section: 'MyJFT Study',
    topic: '',
    studiedText: '',
  });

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
    if (next === 'quiz' && tab !== 'quiz') setQuizInitialBook('all');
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
    setSenseiContext({ section, topic, studiedText });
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
                <button
                  onClick={openTopSensei}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition active:scale-95 hover:bg-emerald-500"
                  title="AI Sensei Review"
                >
                  <span className="text-xs leading-none">🧑‍🏫</span>
                  <span>Sensei</span>
                </button>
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

          {/* Row 2: All 8 App Menus Always Visible in a Compact 2x4 Top Grid */}
          <nav
            aria-label="Main navigation"
            className="grid grid-cols-4 gap-1 border-t border-slate-100 px-2.5 py-1.5"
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

        {/* Universal AI Sensei Popup Modal (available on all sections EXCEPT Mock Exam) */}
        <AISenseiPopup
          open={senseiOpen && tab !== 'exam'}
          context={senseiContext}
          onClose={() => setSenseiOpen(false)}
        />
      </div>
    </div>
  );
}

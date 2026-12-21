import React, { useMemo, useState, useEffect } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { BookId, NormalizedQuiz, TaskCategory, UserProgress } from '../types';
import { BOOK_META, CATEGORY_LABELS, shuffleArray } from '../utils/format';
import { speakJapanese, stopSpeaking } from '../utils/speech';
import { ReadingDocumentCard } from './ReadingDocumentCard';
import { AudioPlayerWidget } from './AudioPlayerWidget';
import { findMatchedImage, getAuditedImageUrl } from '../data/imageCatalog';
import practiceBanner from '../assets/images/practice_quiz_banner_1797848213895.jpg';
import {
  getEnglishOptionHint,
  getEnglishQuestionHint,
  renderJapaneseWithFurigana,
  splitOptionText,
} from '../utils/japanese';

type PracticeLangMode = 'jp_si_en' | 'jp_si' | 'jp_en' | 'jp';

interface QuizViewProps {
  quizzes: NormalizedQuiz[];
  progress: UserProgress;
  initialBook?: BookId | 'all';
  onAnswer: (quizId: string, selected: string, correct: boolean) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  quizzes,
  progress,
  initialBook = 'all',
  onAnswer,
}) => {
  const [bookFilter, setBookFilter] = useState<BookId | 'all'>(initialBook);
  const [lessonFilter, setLessonFilter] = useState<number | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'all'>('all');
  const [showFurigana, setShowFurigana] = useState(true);
  const [langMode, setLangMode] = useState<PracticeLangMode>('jp_si_en');
  const showSinhala = langMode === 'jp_si_en' || langMode === 'jp_si';
  const showEnglish = langMode === 'jp_si_en' || langMode === 'jp_en';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [speakingQ, setSpeakingQ] = useState(false);

  useEffect(() => {
    setBookFilter(initialBook);
    setLessonFilter('all');
    setCurrentIndex(0);
    setShuffledOrder(null);
  }, [initialBook]);

  useEffect(() => () => stopSpeaking(), []);

  const availableLessons = useMemo(() => {
    const set = new Set<number>();
    for (const q of quizzes) {
      if (bookFilter === 'all' || q.book_id === bookFilter) set.add(q.lesson);
    }
    return [...set].sort((a, b) => a - b);
  }, [quizzes, bookFilter]);

  const filtered = useMemo(() => {
    const base = quizzes.filter((q) => {
      if (bookFilter !== 'all' && q.book_id !== bookFilter) return false;
      if (lessonFilter !== 'all' && q.lesson !== lessonFilter) return false;
      if (categoryFilter !== 'all' && q.task_category !== categoryFilter) return false;
      return true;
    });
    if (!shuffledOrder) return base;
    const map = new Map(base.map((q) => [q.quiz_id, q]));
    const ordered: NormalizedQuiz[] = [];
    for (const id of shuffledOrder) {
      const item = map.get(id);
      if (item) {
        ordered.push(item);
        map.delete(id);
      }
    }
    ordered.push(...map.values());
    return ordered;
  }, [quizzes, bookFilter, lessonFilter, categoryFilter, shuffledOrder]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filtered.length - 1));
  const current = filtered[safeIndex];
  const savedAnswer = current ? progress.answered[current.quiz_id] : undefined;

  const handleFilterChange = (fn: () => void) => {
    stopSpeaking();
    setSpeakingQ(false);
    setCurrentIndex(0);
    setShuffledOrder(null);
    fn();
  };

  const renderQuestionJapanese = (q: NormalizedQuiz) =>
    renderJapaneseWithFurigana(q.question_japanese, showFurigana, q.question_furigana);

  const filteredCorrect = filtered.filter((q) => progress.answered[q.quiz_id]?.correct).length;
  const filteredAnswered = filtered.filter((q) => progress.answered[q.quiz_id]).length;

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white">
        <div className="relative h-28 w-full overflow-hidden">
          <img
            src={practiceBanner}
            alt="Japanese study session desk with headphones and flashcards"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-4 text-white">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
              Irodori · Complete Question Bank
            </div>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight drop-shadow-xs">
              Practice Quizzes <span className="font-jp font-semibold text-emerald-100">れんしゅう</span>
            </h1>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono-num text-sm text-slate-600">
            {filtered.length} questions · {filteredAnswered} answered · {filteredCorrect} correct
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
              {(
                [
                  { id: 'jp_si_en', label: 'JP + SI + EN' },
                  { id: 'jp_si', label: 'JP + SI' },
                  { id: 'jp_en', label: 'JP + EN' },
                  { id: 'jp', label: 'JP' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setLangMode(m.id)}
                  className={`rounded-md px-2.5 py-1 transition whitespace-nowrap ${
                    langMode === m.id
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowFurigana((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                showFurigana
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              Furigana: {showFurigana ? 'On' : 'Off'}
            </button>
            <button
              onClick={() => {
                stopSpeaking();
                setSpeakingQ(false);
                setShuffledOrder(shuffleArray(filtered.map((q) => q.quiz_id)));
                setCurrentIndex(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Shuffle className="h-3.5 w-3.5" /> Shuffle
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <select
            value={bookFilter}
            onChange={(e) =>
              handleFilterChange(() => {
                setBookFilter(e.target.value as BookId | 'all');
                setLessonFilter('all');
              })
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Books (617)</option>
            <option value="starter">Book 1 — Starter (A1)</option>
            <option value="elem1">Book 2 — Elementary 1 (A2.1)</option>
            <option value="elem2">Book 3 — Elementary 2 (A2.2)</option>
          </select>

          <select
            value={lessonFilter}
            onChange={(e) =>
              handleFilterChange(() =>
                setLessonFilter(e.target.value === 'all' ? 'all' : Number(e.target.value)),
              )
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Lessons</option>
            {availableLessons.map((l) => (
              <option key={l} value={l}>
                Lesson {l}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) =>
              handleFilterChange(() => setCategoryFilter(e.target.value as TaskCategory | 'all'))
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Task Types</option>
            <option value="listening">Listening</option>
            <option value="reading">Reading</option>
            <option value="grammar_vocab">Grammar &amp; Vocab</option>
          </select>
        </div>
      </div>

      {!current ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No questions match the selected filters.
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-800">
                {BOOK_META[current.book_id].short} · Lesson {current.lesson}
              </span>
              <span aria-hidden="true">·</span>
              <span>{CATEGORY_LABELS[current.task_category]}</span>
              <span aria-hidden="true">·</span>
              <span>
                {current.question_type === 'true_false' ? 'True / False' : 'Multiple Choice'}
              </span>
            </div>
            <span className="font-mono-num font-semibold text-slate-700">
              {safeIndex + 1} / {filtered.length}
            </span>
          </div>

          {showSinhala && current.can_do_title_sinhala && (
            <p className="mt-3 font-si text-xs font-medium text-slate-500">
              Can-do: {current.can_do_title_sinhala}
            </p>
          )}

          {/* Upgraded Multi-Speaker Listening Player */}
          {current.audio_script_japanese && (
            <AudioPlayerWidget
              scriptJapanese={current.audio_script_japanese}
              scriptSinhala={current.audio_script_sinhala}
              showSinhala={showSinhala}
            />
          )}

          {/* Reconstructed Japanese Reading Card for Image Questions */}
          {(current.has_image || current.task_category === 'reading') && (
            <ReadingDocumentCard quiz={current} />
          )}

          {/* Visually Audited Scene Visual matching question context */}
          {(() => {
            const matchedScene = findMatchedImage(
              `${current.question_japanese} ${current.audio_script_japanese || ''}`,
              '',
              current.question_sinhala,
            );
            if (!matchedScene) return null;
            return (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-2.5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white bg-white p-1 shadow-xs">
                  <img
                    src={getAuditedImageUrl(matchedScene)}
                    alt={matchedScene.label_en}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    Scene Visual
                  </div>
                  <div className="font-jp truncate text-xs font-bold text-slate-900">
                    {matchedScene.label_jp}
                  </div>
                  {showEnglish && (
                    <div className="truncate text-[11px] text-slate-600">{matchedScene.label_en}</div>
                  )}
                  {showSinhala && (
                    <div className="font-si truncate text-[11px] text-emerald-800">
                      {matchedScene.label_si}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Question Prompt */}
          <div className="mt-5 flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-jp text-lg font-bold leading-loose text-slate-900 sm:text-xl">
                {renderQuestionJapanese(current)}
              </div>
              {showSinhala && current.question_sinhala && (
                <p className="font-si text-sm text-emerald-800">{current.question_sinhala}</p>
              )}
              {showEnglish && (
                <p className="text-xs font-medium text-slate-500">
                  EN: {getEnglishQuestionHint(current)}
                </p>
              )}
            </div>
            <button
              onClick={() => {
                if (speakingQ) {
                  stopSpeaking();
                  setSpeakingQ(false);
                } else {
                  setSpeakingQ(true);
                  speakJapanese(current.question_japanese, 0.9, () => setSpeakingQ(false));
                }
              }}
              title="Read question aloud"
              className="shrink-0 rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
            >
              {speakingQ ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>

          {/* Options */}
          <div className="mt-6 space-y-2.5">
            {current.options.map((opt) => {
              const isSelected = savedAnswer?.selected === opt.id;
              const isCorrectOption = current.correct_answer === opt.id;
              let cls =
                'border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40';
              if (savedAnswer) {
                if (isCorrectOption) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                else if (isSelected && !isCorrectOption)
                  cls = 'border-rose-400 bg-rose-50 text-rose-950';
                else cls = 'border-slate-200 bg-slate-50 text-slate-500';
              }
              return (
                <button
                  key={opt.id}
                  onClick={() =>
                    onAnswer(current.quiz_id, opt.id, opt.id === current.correct_answer)
                  }
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition ${cls}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
                      {opt.id === 'True' ? '◯' : opt.id === 'False' ? '✕' : opt.id}
                    </span>
                    <div className="space-y-0.5">
                      {(() => {
                        const split = splitOptionText(opt.text);
                        const enHint = showEnglish ? getEnglishOptionHint(opt.id, opt.text) : '';
                        return (
                          <>
                            <div className="font-jp text-sm font-semibold leading-relaxed sm:text-base">
                              {renderJapaneseWithFurigana(split.jp, showFurigana)}
                            </div>
                            {(showSinhala && split.si) || enHint ? (
                              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                                {showSinhala && split.si && (
                                  <span className="font-si text-emerald-800">{split.si}</span>
                                )}
                                {showSinhala && split.si && enHint && <span aria-hidden="true">·</span>}
                                {enHint && <span>{enHint}</span>}
                              </div>
                            ) : null}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                  {savedAnswer && isCorrectOption && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  )}
                  {savedAnswer && isSelected && !isCorrectOption && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  )}
                </button>
              );
            })}
          </div>

          {savedAnswer && (
            <div
              className={`mt-5 rounded-xl border p-4 ${
                savedAnswer.correct
                  ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                  : 'border-rose-200 bg-rose-50/80 text-rose-950'
              }`}
            >
              <div className="text-sm font-bold">
                {savedAnswer.correct
                  ? 'Correct! (නිවැරදියි)'
                  : `Incorrect — Correct answer: ${current.correct_answer}`}
              </div>
              {current.explanation_sinhala && (
                <p className="font-si mt-1.5 text-sm leading-relaxed">
                  {current.explanation_sinhala}
                </p>
              )}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <button
              disabled={safeIndex === 0}
              onClick={() => {
                stopSpeaking();
                setSpeakingQ(false);
                setCurrentIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>

            <span className="hidden font-mono-num text-xs text-slate-400 sm:block">
              {current.quiz_id}
            </span>

            <button
              disabled={safeIndex >= filtered.length - 1}
              onClick={() => {
                stopSpeaking();
                setSpeakingQ(false);
                setCurrentIndex((i) => Math.min(filtered.length - 1, i + 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, RotateCcw, Volume2, X, XCircle } from 'lucide-react';
import type { NormalizedQuiz, SrsItem } from '../types';
import { buildReviewQuestion, type ReviewQuestion } from '../utils/reviewQuestions';
import { speakJapanese } from '../utils/speech';
import { ConfettiBurst } from './ConfettiBurst';

interface ReviewSessionProps {
  dueItems: SrsItem[];
  quizzes: NormalizedQuiz[];
  /** Record a review outcome (answered map + SRS schedule advance/reset). */
  onReviewAnswer: (questionId: string, selected: string, correct: boolean) => void;
  onClose: () => void;
}

const MAX_SESSION = 20;

/** Mixed-type spaced-repetition review session (dashboard card expands into this). */
export const ReviewSession: React.FC<ReviewSessionProps> = ({
  dueItems,
  quizzes,
  onReviewAnswer,
  onClose,
}) => {
  const questions = useMemo<ReviewQuestion[]>(() => {
    const built: ReviewQuestion[] = [];
    for (const item of dueItems) {
      const q = buildReviewQuestion(item.id, quizzes);
      if (q) built.push(q);
      if (built.length >= MAX_SESSION) break;
    }
    return built;
    // Build once per mount so answering does not reshuffle the session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [burst, setBurst] = useState(0);

  const q = questions[idx];
  const finished = idx >= questions.length;

  if (questions.length === 0) {
    return (
      <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-center">
        <div className="text-5xl">🌱</div>
        <p className="font-si mt-2 text-sm font-semibold text-slate-700">
          අද review කරන්න දෙයක් නැහැ. වැරදෙන ප්‍රශ්න හෙට මෙතනට එනවා.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-3 rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition active:scale-95"
        >
          Close
        </button>
      </section>
    );
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <section className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 text-center">
        {pct >= 70 && <ConfettiBurst pieces={36} />}
        <div className="anim-pop text-6xl">{pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '💪' : '🌱'}</div>
        <h2 className="font-mono-num mt-2 text-3xl font-bold text-slate-900">
          {score}/{questions.length}
        </h2>
        <p className="font-si mt-1 text-sm font-semibold text-slate-700">
          {pct >= 70
            ? 'නියමයි! හරි ගිය ඒවා දවස් 3කින් / 7කින් ආයෙත් එනවා.'
            : 'වැරදුණු ඒවා හෙට ආයෙත් එනවා — එතකොට හරි යයි.'}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition active:scale-95"
        >
          <RotateCcw className="h-4 w-4" /> Done
        </button>
      </section>
    );
  }

  const answer = (opt: string) => {
    if (picked !== null) return;
    const correct = opt === q.correct;
    setPicked(opt);
    onReviewAnswer(q.id, opt, correct);
    if (correct) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
      setBurst((b) => b + 1);
    } else {
      setStreak(0);
    }
  };

  return (
    <section key={q.id} className="anim-card-in relative rounded-3xl border border-amber-200 bg-white p-4">
      {burst > 0 && picked === q.correct && <ConfettiBurst key={burst} pieces={18} />}
      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">{q.kindLabel}</span>
        <span className="font-mono-num">
          {idx + 1}/{questions.length}
        </span>
        <span className="inline-flex items-center gap-1 text-amber-600">
          <Flame className="h-3.5 w-3.5" /> {streak}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close review"
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition active:scale-95"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="progress-bar h-full rounded-full bg-amber-500"
          style={{ width: `${(idx / questions.length) * 100}%` }}
        />
      </div>

      {q.context && (
        <div className="font-jp mt-4 whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
          {q.context}
        </div>
      )}
      <div
        className={`mt-4 whitespace-pre-line text-center font-bold leading-relaxed text-slate-900 ${
          q.promptSi ? 'font-si text-lg' : 'font-jp text-2xl'
        }`}
      >
        {q.prompt}
      </div>
      {q.promptSub && (
        <p className="font-si mt-1 text-center text-[12px] text-slate-500">{q.promptSub}</p>
      )}
      {q.speakText && (
        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={() => q.speakText && speakJapanese(q.speakText, 0.85)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-teal-600 px-4 py-2 text-xs font-bold text-white transition active:scale-95"
          >
            <Volume2 className="h-4 w-4" /> Listen
          </button>
        </div>
      )}

      <div className="mt-4 grid gap-2">
        {q.options.map((opt) => {
          const isPicked = picked === opt;
          const isCorrect = opt === q.correct;
          const cls =
            picked === null
              ? 'border-slate-200 bg-white hover:border-emerald-400'
              : isCorrect
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                : isPicked
                  ? 'anim-shake border-rose-400 bg-rose-50 text-rose-900'
                  : 'border-slate-200 bg-white opacity-60';
          return (
            <button
              key={opt}
              type="button"
              disabled={picked !== null}
              onClick={() => answer(opt)}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-[15px] font-semibold transition active:scale-[0.99] ${cls}`}
            >
              <span>{opt}</span>
              {picked !== null && isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
              {picked !== null && isPicked && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="anim-pop mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
          <p className="font-si text-[12px] leading-relaxed text-slate-700">{q.explanation}</p>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => i + 1);
              setPicked(null);
            }}
            className="mt-3 w-full rounded-2xl bg-slate-900 py-2.5 text-sm font-bold text-white transition active:scale-[0.99]"
          >
            {idx + 1 >= questions.length ? 'Finish' : 'Next →'}
          </button>
        </div>
      )}
    </section>
  );
};

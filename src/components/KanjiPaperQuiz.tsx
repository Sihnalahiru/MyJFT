import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, RotateCcw, Shuffle, Volume2, XCircle } from 'lucide-react';
import { KANJI_PAPER_QUESTIONS, KANJI_PAPER_TITLE, KANJI_PAPER_TITLE_SI } from '../data/kanjiPaper';
import { speakJapanese } from '../utils/speech';
import { shuffleArray } from '../utils/format';

interface KanjiPaperQuizProps {
  onAnswer?: (quizId: string, selected: string, correct: boolean) => void;
}

/** 📌 Kanji Paper Update — 39 kanji reading/meaning questions, unlimited replay. */
export const KanjiPaperQuiz: React.FC<KanjiPaperQuizProps> = ({ onAnswer }) => {
  const [order, setOrder] = useState<number[]>(() => KANJI_PAPER_QUESTIONS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  const q = KANJI_PAPER_QUESTIONS[order[pos]];
  const total = KANJI_PAPER_QUESTIONS.length;
  const progress = useMemo(
    () => Math.round((answeredCount / total) * 100),
    [answeredCount, total],
  );

  const restart = (shuffle: boolean) => {
    setOrder(
      shuffle
        ? shuffleArray(KANJI_PAPER_QUESTIONS.map((_, i) => i))
        : KANJI_PAPER_QUESTIONS.map((_, i) => i),
    );
    setPos(0);
    setSelected(null);
    setScore(0);
    setAnsweredCount(0);
    setShowHint(false);
    setFinished(false);
  };

  const choose = (idx: number) => {
    if (selected !== null || finished) return;
    setSelected(idx);
    const correct = idx === q.correctIndex;
    if (correct) setScore((s) => s + 1);
    setAnsweredCount((c) => c + 1);
    onAnswer?.(q.id, q.options[idx].text, correct);
  };

  const next = () => {
    if (pos >= total - 1) {
      setFinished(true);
      return;
    }
    setPos((p) => p + 1);
    setSelected(null);
    setShowHint(false);
  };

  const parts = q.sentence.split(/【|】/);

  return (
    <section className="overflow-hidden rounded-3xl border border-amber-300 bg-gradient-to-br from-amber-50 to-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-amber-900">{KANJI_PAPER_TITLE}</h2>
          <p className="font-si text-xs font-medium text-amber-800">
            {KANJI_PAPER_TITLE_SI} · ප්‍රශ්න {total}ක් · unlimited
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => restart(true)}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-800"
          >
            <Shuffle className="h-4 w-4" /> Shuffle
          </button>
          <button
            type="button"
            onClick={() => restart(false)}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-800"
          >
            <RotateCcw className="h-4 w-4" /> Restart
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-amber-100">
          <div
            className="h-full rounded-full bg-amber-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="font-mono-num text-xs font-semibold text-amber-900">
          {finished ? total : pos + 1}/{total} · Score {score}
        </span>
      </div>

      {finished ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-white/80 p-5 text-center">
          <div className="text-3xl">🎉</div>
          <p className="font-si mt-2 text-base font-bold text-slate-900">
            ඉවරයි! ලකුණු {score}/{total}
          </p>
          <p className="font-si mt-1 text-sm text-slate-600">
            වැරදුණු ප්‍රශ්න Review එකට add වුණා. ආයෙත් practice කරන්න පුළුවන් — cap එකක් නෑ.
          </p>
          <button
            type="button"
            onClick={() => restart(true)}
            className="mt-4 inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white"
          >
            <Shuffle className="h-4 w-4" /> ආයෙත් (Shuffle)
          </button>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-white/80 p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="font-jp text-lg font-bold leading-relaxed text-slate-900">
              {parts.map((part, i) =>
                i === 1 ? (
                  <span key={i} className="rounded-md bg-amber-200 px-1 text-amber-900 underline decoration-amber-500 decoration-2 underline-offset-4">
                    {part}
                  </span>
                ) : (
                  <span key={i}>{part}</span>
                ),
              )}
            </p>
            <button
              type="button"
              aria-label="Listen to sentence"
              onClick={() => speakJapanese(q.speakText)}
              className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full bg-amber-100 text-amber-800 transition active:scale-95"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="font-si mt-2 inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-amber-800"
          >
            {showHint ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showHint ? 'සිංහල අදහස හංගන්න' : 'සිංහල අදහස බලන්න (hint)'}
          </button>
          {(showHint || selected !== null) && (
            <p className="font-si rounded-xl bg-amber-50 px-3 py-2 text-sm text-slate-700">{q.si}</p>
          )}

          <div className="mt-3 grid gap-2">
            {q.options.map((opt, idx) => {
              const isCorrect = idx === q.correctIndex;
              const isSelected = idx === selected;
              const revealed = selected !== null;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => choose(idx)}
                  className={`flex min-h-[52px] touch-manipulation items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                    revealed && isCorrect
                      ? 'border-emerald-500 bg-emerald-50'
                      : revealed && isSelected
                        ? 'border-rose-400 bg-rose-50'
                        : 'border-slate-200 bg-white hover:border-amber-400'
                  }`}
                >
                  <span>
                    <span className="font-jp block text-base font-bold text-slate-900">{opt.text}</span>
                    {opt.si && (
                      <span className="font-si block text-xs text-slate-500">{opt.si}</span>
                    )}
                  </span>
                  {revealed && isCorrect && <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />}
                  {revealed && isSelected && !isCorrect && (
                    <XCircle className="h-6 w-6 shrink-0 text-rose-500" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div
              className={`font-si mt-3 rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                selected === q.correctIndex
                  ? 'bg-emerald-50 text-emerald-900'
                  : 'bg-rose-50 text-rose-900'
              }`}
            >
              <strong>{selected === q.correctIndex ? '✅ හරි!' : '❌ වැරදියි.'}</strong>{' '}
              {q.explanationSi}
            </div>
          )}

          {selected !== null && (
            <button
              type="button"
              onClick={next}
              className="mt-3 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white"
            >
              {pos >= total - 1 ? 'ඉවර කරන්න' : 'ඊළඟ ප්‍රශ්නය →'}
            </button>
          )}
        </div>
      )}
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Check, Volume2, X } from 'lucide-react';
import {
  READING_CATEGORIES,
  READING_PASSAGES,
  type ReadingCategoryId,
} from '../data/readingComprehension';
import type { UserProgress } from '../types';
import { speakJapanese } from '../utils/speech';
import { UmiNotesCard } from './UmiNotesCard';
import { UMI_READING_NOTES } from '../data/umiPaper';

interface ReadingViewProps {
  progress: UserProgress;
  onAnswer: (quizId: string, selected: string, correct: boolean) => void;
}

export const ReadingView: React.FC<ReadingViewProps> = ({ progress, onAnswer }) => {
  const [category, setCategory] = useState<ReadingCategoryId>('notices');
  const [passageId, setPassageId] = useState<string>(
    () => READING_PASSAGES.find((p) => p.category === 'notices')?.id ?? READING_PASSAGES[0].id,
  );
  const [showVocab, setShowVocab] = useState(false);

  const passages = useMemo(
    () => READING_PASSAGES.filter((p) => p.category === category),
    [category],
  );
  const passage = passages.find((p) => p.id === passageId) ?? passages[0];

  const totalQuestions = READING_PASSAGES.reduce((n, p) => n + p.questions.length, 0);
  const answeredReading = READING_PASSAGES.flatMap((p) => p.questions).filter(
    (q) => progress.answered[q.id],
  );
  const correctReading = answeredReading.filter((q) => progress.answered[q.id]?.correct).length;

  const passageDone = (id: string) => {
    const p = READING_PASSAGES.find((x) => x.id === id);
    if (!p) return 0;
    return p.questions.filter((q) => progress.answered[q.id]).length;
  };

  if (!passage) return null;

  return (
    <div className="animate-fade-slide space-y-4">
      <UmiNotesCard sessionLabel="4 වන සැසිය: කියවීම (DOKKAI / READING)" notes={UMI_READING_NOTES} />
      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Reading Comprehension</h1>
            <p className="font-si text-[11px] text-slate-600">
              කෙටි දැන්වීම්, පණිවිඩ සහ ටිකට්පත් කියවා තේරුම් ගැනීම
            </p>
          </div>
          <span className="font-mono-num shrink-0 rounded-2xl bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-900">
            {correctReading}/{totalQuestions}
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-emerald-100">
          <div
            className="progress-bar h-full rounded-full bg-emerald-500"
            style={{
              width: `${totalQuestions ? Math.round((answeredReading.length / totalQuestions) * 100) : 0}%`,
            }}
          />
        </div>
        <p className="mt-2 text-[11px] font-medium text-slate-500">
          {answeredReading.length} answered · {correctReading} correct ·{' '}
          {READING_PASSAGES.length} passages
        </p>
      </section>

      <div className="flex flex-wrap gap-1.5">
        {READING_CATEGORIES.map((cat) => {
          const inCat = READING_PASSAGES.filter((p) => p.category === cat.id);
          const doneQs = inCat.reduce((n, p) => n + passageDone(p.id), 0);
          const totalQs = inCat.reduce((n, p) => n + p.questions.length, 0);
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                const first = READING_PASSAGES.find((p) => p.category === cat.id);
                if (first) setPassageId(first.id);
                setShowVocab(false);
              }}
              className={`rounded-2xl border px-3 py-2 text-left transition active:scale-[0.98] ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
              }`}
            >
              <span className="block text-xs font-bold">
                {cat.emoji} {cat.title}
              </span>
              <span className={`font-si block text-[10px] ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                {cat.si} · {doneQs}/{totalQs}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {passages.map((p) => {
          const done = passageDone(p.id);
          const active = passage.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPassageId(p.id);
                setShowVocab(false);
              }}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                active
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300'
              }`}
            >
              {p.emoji} {p.title} · {done}/{p.questions.length}
            </button>
          );
        })}
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {passage.emoji} {passage.title}
            </h2>
            <p className="font-si text-[11px] text-slate-500">{passage.titleSi}</p>
          </div>
          <button
            type="button"
            onClick={() => speakJapanese(passage.lines.join(' '), 0.8)}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 transition active:scale-95"
          >
            <Volume2 className="h-3.5 w-3.5" /> Listen
          </button>
        </div>

        <div className="font-jp mt-3 space-y-1.5 rounded-2xl bg-amber-50/70 px-4 py-3 text-[15px] leading-relaxed text-slate-900">
          {passage.lines.map((line, i) => (
            <p key={i} className={i === 0 ? 'font-bold' : ''}>
              {line}
            </p>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowVocab((v) => !v)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 transition active:scale-95"
        >
          <BookOpenCheck className="h-3.5 w-3.5" />
          {showVocab ? 'Hide key words' : 'Key words help'}
        </button>
        {showVocab && (
          <div className="mt-2 space-y-1.5">
            {passage.keyVocab.map((v) => (
              <div
                key={v.jp}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-1.5 text-sm"
              >
                <span className="font-jp font-semibold text-slate-800">
                  {v.jp}
                  <span className="ml-2 text-xs font-medium text-slate-500">{v.reading}</span>
                </span>
                <span className="font-si text-xs text-slate-600">{v.si}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        {passage.questions.map((q, qi) => {
          const saved = progress.answered[q.id];
          return (
            <div key={q.id} className="rounded-3xl border border-slate-200 bg-white p-4">
              <div className="font-jp text-sm font-bold text-slate-900">
                Q{qi + 1}. {q.questionJp}
              </div>
              <div className="font-si mt-0.5 text-[11px] text-slate-500">{q.questionSi}</div>
              <div className="mt-3 space-y-2">
                {q.options.map((opt, oi) => {
                  const isCorrect = oi === q.correctIndex;
                  const isPicked = saved?.selected === String(oi);
                  let cls = 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300';
                  if (saved && isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  else if (saved && isPicked && !isCorrect)
                    cls = 'border-rose-400 bg-rose-50 text-rose-800';
                  else if (saved) cls = 'border-slate-200 bg-slate-50 text-slate-400';
                  return (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => onAnswer(q.id, String(oi), isCorrect)}
                      className={`font-jp flex w-full items-center justify-between gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-semibold transition active:scale-[0.99] ${cls}`}
                    >
                      <span>{opt}</span>
                      {saved && isCorrect && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
                      {saved && isPicked && !isCorrect && (
                        <X className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>
              {saved && (
                <p
                  className={`font-si mt-2.5 rounded-xl px-3 py-2 text-[11px] font-medium leading-relaxed ${
                    saved.correct ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'
                  }`}
                >
                  {saved.correct ? 'හරි! ' : 'නැවත බලන්න. '}
                  {q.explanationSi}
                </p>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
};

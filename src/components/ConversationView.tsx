import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Play, RotateCcw, Volume2, XCircle } from 'lucide-react';
import {
  CONVERSATION_CATEGORIES,
  CONVERSATION_QUESTIONS,
  type ConversationCategoryId,
  type ConversationQuestion,
} from '../data/conversation';
import { speakJapanese } from '../utils/speech';
import { shuffleArray } from '../utils/format';
import { ConfettiBurst } from './ConfettiBurst';
import { UmiNotesCard } from './UmiNotesCard';
import { UMI_EXPRESSIONS } from '../data/umiPaper';

interface ConversationViewProps {
  answered: Record<string, { correct: boolean }>;
  onAnswer: (quizId: string, selected: string, correct: boolean) => void;
}

const ROUND_SIZE = 10;

function buildRound(category: ConversationCategoryId | 'all'): ConversationQuestion[] {
  const pool =
    category === 'all'
      ? CONVERSATION_QUESTIONS
      : CONVERSATION_QUESTIONS.filter((q) => q.category === category);
  // Category rounds have 6 questions; top up from other categories to 10.
  const picked = shuffleArray(pool).slice(0, ROUND_SIZE);
  if (picked.length < ROUND_SIZE) {
    const rest = shuffleArray(CONVERSATION_QUESTIONS.filter((q) => !picked.includes(q)));
    picked.push(...rest.slice(0, ROUND_SIZE - picked.length));
  }
  return shuffleArray(picked);
}

/** Animated speech-bubble scene header (pure SVG + CSS, Safari-safe). */
const ConversationScene: React.FC = () => (
  <svg viewBox="0 0 320 92" className="h-24 w-full" role="img" aria-label="Conversation illustration">
    <rect x="0" y="0" width="320" height="92" rx="18" fill="#ecfdf5" />
    <circle cx="52" cy="46" r="20" fill="#fbbf24" className="svg-origin anim-bounce-soft" />
    <circle cx="46" cy="42" r="2.6" fill="#92400e" />
    <circle cx="58" cy="42" r="2.6" fill="#92400e" />
    <path d="M45 52 Q52 58 59 52" stroke="#92400e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <circle cx="268" cy="46" r="20" fill="#38bdf8" className="svg-origin anim-bounce-soft" style={{ animationDelay: '0.4s' }} />
    <circle cx="262" cy="42" r="2.6" fill="#075985" />
    <circle cx="274" cy="42" r="2.6" fill="#075985" />
    <path d="M261 52 Q268 58 275 52" stroke="#075985" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <g className="svg-origin anim-float">
      <rect x="88" y="16" width="88" height="34" rx="12" fill="#ffffff" stroke="#6ee7b7" strokeWidth="2" />
      <path d="M96 50 L88 62 L112 50 Z" fill="#ffffff" stroke="#6ee7b7" strokeWidth="2" />
      <text x="132" y="39" textAnchor="middle" fontSize="15" fontWeight="700" fill="#047857">すみません</text>
    </g>
    <g className="svg-origin anim-float" style={{ animationDelay: '0.7s' }}>
      <rect x="150" y="44" width="88" height="34" rx="12" fill="#059669" />
      <path d="M224 78 L234 88 L210 78 Z" fill="#059669" />
      <text x="194" y="67" textAnchor="middle" fontSize="15" fontWeight="700" fill="#ffffff">どうぞ！</text>
    </g>
    <text x="160" y="14" textAnchor="middle" fontSize="11" fill="#0f766e" className="anim-count-pop svg-origin">💬</text>
  </svg>
);

export const ConversationView: React.FC<ConversationViewProps> = ({ answered, onAnswer }) => {
  const [category, setCategory] = useState<ConversationCategoryId | 'all'>('all');
  const [round, setRound] = useState<ConversationQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<Array<{ q: ConversationQuestion; correct: boolean }>>([]);
  const [streak, setStreak] = useState(0);
  const [burst, setBurst] = useState(0);

  const masteredCount = useMemo(
    () => CONVERSATION_QUESTIONS.filter((q) => answered[q.id]?.correct).length,
    [answered],
  );
  const q = round?.[idx];
  const finished = round !== null && idx >= round.length;
  const score = results.filter((r) => r.correct).length;

  const start = (cat: ConversationCategoryId | 'all' = category) => {
    setRound(buildRound(cat));
    setIdx(0);
    setPicked(null);
    setResults([]);
    setStreak(0);
  };

  const answer = (oi: number) => {
    if (!q || picked !== null) return;
    const correct = oi === q.correctIndex;
    setPicked(oi);
    setResults((r) => [...r, { q, correct }]);
    onAnswer(q.id, String(oi), correct);
    if (correct) {
      setStreak((s) => s + 1);
      setBurst((b) => b + 1);
      speakJapanese(q.correctLineJp, 0.85);
    } else {
      setStreak(0);
    }
  };

  return (
    <div className="space-y-4">
      <UmiNotesCard sessionLabel="2 වන සැසිය: සංවාද සහ ප්‍රකාශන" notes={UMI_EXPRESSIONS} />
      <section className="animate-fade-slide overflow-hidden rounded-3xl border border-emerald-200 bg-white">
        <ConversationScene />
        <div className="p-4 pt-2">
          <h1 className="text-lg font-bold text-slate-900">
            Conversation &amp; Expression <span className="font-jp text-sm text-emerald-700">かいわ と ひょうげん</span>
          </h1>
          <p className="font-si mt-0.5 text-[13px] leading-relaxed text-slate-600">
            විභාගයේ 2 වෙනි කොටස — අවස්ථාවට ගැලපෙන නිවැරදි කියමන තෝරන්න. ප්‍රශ්න{' '}
            {CONVERSATION_QUESTIONS.length}ක්, හරි ගිය ඒවා {masteredCount}ක්.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
                category === 'all' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              🌏 All
            </button>
            {CONVERSATION_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
                  category === c.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {c.emoji} {c.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      {!round && (
        <section className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-5 text-center">
          <div className="anim-bounce-soft text-6xl">💬</div>
          <h2 className="mt-2 text-base font-bold text-slate-900">Practice Round · ප්‍රශ්න {ROUND_SIZE}ක්</h2>
          <p className="font-si mx-auto mt-1 max-w-sm text-[13px] text-slate-600">
            වැරදුණු ප්‍රශ්න හෙට review එකට එනවා — ඒක තමයි මතක තියාගන්න හොඳම විදිහ.
          </p>
          <button
            type="button"
            onClick={() => start()}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition active:scale-95"
          >
            <Play className="h-4 w-4" /> Start
          </button>
        </section>
      )}

      {round && finished && (
        <section className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 text-center">
          {score >= 7 && <ConfettiBurst pieces={36} />}
          <div className="anim-pop text-6xl">{score >= 9 ? '🏆' : score >= 7 ? '🎉' : score >= 5 ? '💪' : '🌱'}</div>
          <h2 className="font-mono-num mt-2 text-3xl font-bold text-slate-900">
            {score}/{round.length}
          </h2>
          <p className="font-si mt-1 text-sm font-semibold text-slate-700">
            {score >= 9
              ? 'නියමයි මචන්! Conversation කොටස ගොඩ!'
              : score >= 7
                ? 'හොඳයි! තව ටිකක් පුහුණු වුණාම සම්පූර්ණ ලකුණු!'
                : score >= 5
                  ? 'හොඳ ආරම්භයක් — වැරදුණු ඒවා හෙට review එකේ එනවා.'
                  : 'කමක් නැහැ, explanations කියවලා ආයෙත් try කරන්න.'}
          </p>
          {results.some((r) => !r.correct) && (
            <div className="mt-4 space-y-2 text-left">
              {results
                .filter((r) => !r.correct)
                .map(({ q: wq }) => (
                  <div key={wq.id} className="rounded-2xl border border-rose-200 bg-white p-3 text-xs">
                    <div className="font-si font-semibold text-slate-700">{wq.situationSi}</div>
                    <div className="font-jp mt-1 font-bold text-emerald-700">{wq.correctLineJp}</div>
                    <div className="font-si mt-0.5 text-slate-500">{wq.explanationSi}</div>
                  </div>
                ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => start()}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition active:scale-95"
          >
            <RotateCcw className="h-4 w-4" /> Play Again
          </button>
        </section>
      )}

      {round && q && !finished && (
        <section key={q.id} className="anim-card-in relative rounded-3xl border border-slate-200 bg-white p-4">
          {burst > 0 && picked === q.correctIndex && <ConfettiBurst key={burst} pieces={18} />}
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
            <span className="font-mono-num">
              {idx + 1}/{round.length}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600">
              <Flame className="h-3.5 w-3.5" /> {streak}
            </span>
            <span className="font-mono-num">Score {score}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="progress-bar h-full rounded-full bg-emerald-500"
              style={{ width: `${(idx / round.length) * 100}%` }}
            />
          </div>

          <p className="font-si mt-4 rounded-2xl bg-teal-50 p-3 text-[13px] font-semibold leading-relaxed text-teal-900">
            {q.situationSi}
          </p>
          <div className="font-jp mt-3 whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50 p-4 text-base font-semibold leading-relaxed text-slate-900">
            {q.dialogueJp}
          </div>

          <div className="mt-3 grid gap-2">
            {q.options.map((opt, oi) => {
              const isPicked = picked === oi;
              const isCorrect = oi === q.correctIndex;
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
                  key={oi}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => answer(oi)}
                  className={`font-jp flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-[15px] font-semibold transition active:scale-[0.99] ${cls}`}
                >
                  <span>{opt}</span>
                  {picked !== null && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                  {picked !== null && isPicked && !isCorrect && <XCircle className="h-5 w-5 text-rose-500" />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="anim-pop mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-jp text-sm font-bold text-emerald-800">{q.correctLineJp}</span>
                <button
                  type="button"
                  onClick={() => speakJapanese(q.correctLineJp, 0.85)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition active:scale-95"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Listen
                </button>
              </div>
              <p className="font-si mt-1 text-[12px] leading-relaxed text-slate-600">{q.explanationSi}</p>
              <button
                type="button"
                onClick={() => {
                  setIdx((i) => i + 1);
                  setPicked(null);
                }}
                className="mt-3 w-full rounded-2xl bg-slate-900 py-2.5 text-sm font-bold text-white transition active:scale-[0.99]"
              >
                {idx + 1 >= round.length ? 'Finish' : 'Next →'}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

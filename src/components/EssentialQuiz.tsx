import React, { useMemo, useState } from 'react';
import { Check, Flame, Play, RotateCcw, Trophy, Volume2, X } from 'lucide-react';
import {
  ESSENTIAL_CATEGORIES,
  ESSENTIAL_VOCABULARY,
  type EssentialCategoryId,
  type EssentialWord,
} from '../data/essentialVocabulary';
import { COUNTER_TYPES } from '../data/counters';
import { speakJapanese } from '../utils/speech';
import { shuffleArray } from '../utils/format';
import { ConfettiBurst } from './ConfettiBurst';

type QuizKind = 'jp-to-si' | 'si-to-jp' | 'listening' | 'counter';

interface QuizQuestion {
  id: string; // recorded in progress.answered as essential-quiz-…
  kind: QuizKind;
  prompt: string;
  promptSub: string;
  promptSi?: boolean;
  options: string[];
  correct: string;
  speakText: string;
  explanation: string;
}

interface EssentialQuizProps {
  category: EssentialCategoryId;
  onAnswer?: (quizId: string, selected: string, correct: boolean) => void;
}

const ROUND_SIZE = 10;

function wordQuestion(word: EssentialWord, kind: Exclude<QuizKind, 'counter'>): QuizQuestion {
  const pool = ESSENTIAL_VOCABULARY.filter((w) => w.category === word.category && w.id !== word.id);
  const distractors = shuffleArray(pool).slice(0, 3);
  if (kind === 'jp-to-si') {
    return {
      id: `essential-quiz-${word.id}-jp2si`,
      kind,
      prompt: word.jp,
      promptSub: `${word.reading} · ${word.romaji} — තේරුම මොකක්ද?`,
      options: shuffleArray([word.si, ...distractors.map((d) => d.si)]),
      correct: word.si,
      speakText: word.reading,
      explanation: `${word.jp}（${word.reading}）= ${word.si}`,
    };
  }
  if (kind === 'si-to-jp') {
    return {
      id: `essential-quiz-${word.id}-si2jp`,
      kind,
      prompt: word.si,
      promptSub: 'ජපන් වචනය මොකක්ද?',
      promptSi: true,
      options: shuffleArray([word.jp, ...distractors.map((d) => d.jp)]),
      correct: word.jp,
      speakText: word.reading,
      explanation: `${word.si} = ${word.jp}（${word.reading}）`,
    };
  }
  return {
    id: `essential-quiz-${word.id}-listen`,
    kind,
    prompt: '🔊',
    promptSub: 'ඇහෙන වචනය තෝරන්න (tap Listen)',
    options: shuffleArray([word.jp, ...distractors.map((d) => d.jp)]),
    correct: word.jp,
    speakText: word.reading,
    explanation: `ඇහුණේ: ${word.jp}（${word.reading}）= ${word.si}`,
  };
}

function counterQuestion(): QuizQuestion {
  const counter = COUNTER_TYPES[Math.floor(Math.random() * COUNTER_TYPES.length)];
  const reading = counter.readings[Math.floor(Math.random() * counter.readings.length)];
  const distractors = shuffleArray(
    COUNTER_TYPES.filter((c) => c.id !== counter.id)
      .map((c) => c.readings[reading.n - 1].kana)
      .filter((k) => k !== reading.kana),
  ).slice(0, 3);
  return {
    id: `essential-quiz-counter-${counter.id}-${reading.n}`,
    kind: 'counter',
    prompt: `${reading.n} ${counter.exampleNounJp}`,
    promptSub: `${counter.exampleNounSi} ${reading.n}ක් — හරි කියවීම තෝරන්න (${counter.symbol})`,
    options: shuffleArray([reading.kana, ...distractors]),
    correct: reading.kana,
    speakText: reading.kana,
    explanation: `${reading.jp} = ${reading.kana} (${reading.romaji})${reading.irregular ? ' ⭐ විශේෂ කියවීමක්' : ''}`,
  };
}

function buildRound(category: EssentialCategoryId): QuizQuestion[] {
  const words = shuffleArray(ESSENTIAL_VOCABULARY.filter((w) => w.category === category));
  const kinds: Array<Exclude<QuizKind, 'counter'>> = ['jp-to-si', 'si-to-jp', 'listening'];
  const questions: QuizQuestion[] = [];
  // Counter questions: heavy when Counters category, a sprinkle elsewhere.
  const counterCount = category === 'counters' ? 5 : 2;
  for (let i = 0; i < counterCount; i += 1) questions.push(counterQuestion());
  let wi = 0;
  while (questions.length < ROUND_SIZE && wi < words.length) {
    questions.push(wordQuestion(words[wi], kinds[wi % kinds.length]));
    wi += 1;
  }
  return shuffleArray(questions).slice(0, ROUND_SIZE);
}

const KIND_LABEL: Record<QuizKind, string> = {
  'jp-to-si': '🇯🇵 → 🇱🇰 තේරුම',
  'si-to-jp': '🇱🇰 → 🇯🇵 වචනය',
  listening: '🎧 Listening',
  counter: '🔢 Counter',
};

export const EssentialQuiz: React.FC<EssentialQuizProps> = ({ category, onAnswer }) => {
  const [round, setRound] = useState<QuizQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<Array<{ q: QuizQuestion; picked: string; correct: boolean }>>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [burst, setBurst] = useState(0);

  const catTitle = useMemo(
    () => ESSENTIAL_CATEGORIES.find((c) => c.id === category),
    [category],
  );
  const score = results.filter((r) => r.correct).length;
  const q = round?.[idx];
  const finished = round !== null && idx >= round.length;

  const start = () => {
    setRound(buildRound(category));
    setIdx(0);
    setPicked(null);
    setResults([]);
    setStreak(0);
    setBestStreak(0);
  };

  const answer = (opt: string) => {
    if (!q || picked) return;
    const correct = opt === q.correct;
    setPicked(opt);
    setResults((r) => [...r, { q, picked: opt, correct }]);
    onAnswer?.(q.id, opt, correct);
    if (correct) {
      const next = streak + 1;
      setStreak(next);
      setBestStreak((b) => Math.max(b, next));
      setBurst((b) => b + 1);
      speakJapanese(q.speakText, 0.85);
    } else {
      setStreak(0);
    }
  };

  if (!round) {
    return (
      <section className="animate-fade-slide rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-5 text-center">
        <div className="anim-bounce-soft text-6xl">🎯</div>
        <h2 className="mt-2 text-lg font-bold text-slate-900">
          {catTitle?.emoji} {catTitle?.title} Quiz
        </h2>
        <p className="font-si mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-slate-600">
          ප්‍රශ්න {ROUND_SIZE}ක් — තේරුම, වචනය, listening සහ counter ප්‍රශ්න මිශ්‍රව.
          හරි උත්තර daily vocabulary target එකටත් එකතු වෙනවා.
        </p>
        <button
          type="button"
          onClick={start}
          className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition active:scale-95"
        >
          <Play className="h-4 w-4" /> Start Quiz
        </button>
      </section>
    );
  }

  if (finished) {
    const wrong = results.filter((r) => !r.correct);
    const pct = Math.round((score / round.length) * 100);
    return (
      <section className="relative animate-fade-slide overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5">
        {pct >= 70 && <ConfettiBurst pieces={36} />}
        <div className="text-center">
          <div className="anim-pop text-6xl">{pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '💪' : '🌱'}</div>
          <h2 className="font-mono-num mt-2 text-3xl font-bold text-slate-900">
            {score}/{round.length}
          </h2>
          <p className="font-si mt-1 text-sm font-semibold text-slate-700">
            {pct >= 90
              ? 'නියමයි මචන්! විභාගයට ලෑස්තියි වගේ!'
              : pct >= 70
                ? 'හොඳයි! තව ටිකක් පුහුණු වුණාම 250ට ළඟයි!'
                : pct >= 50
                  ? 'හොඳ ආරම්භයක් — වැරදුණු ඒවා බලලා ආයෙත් try කරන්න.'
                  : 'කමක් නැහැ, flashcards වලින් ඉගෙනගෙන ආයෙත් එන්න.'}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-amber-700">
            <Flame className="h-4 w-4" /> Best streak: {bestStreak}
          </p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-emerald-100">
            <div className="progress-bar h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
          </div>
          <button
            type="button"
            onClick={start}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition active:scale-95"
          >
            <RotateCcw className="h-4 w-4" /> Play again
          </button>
        </div>
        {wrong.length > 0 && (
          <div className="mt-5 space-y-2">
            <h3 className="font-si text-sm font-bold text-slate-800">වැරදුණු ඒවා ආයෙත් බලන්න:</h3>
            {wrong.map((r, i) => (
              <div key={`${r.q.id}-${i}`} className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2.5">
                <div className="text-[11px] font-bold text-rose-500">{KIND_LABEL[r.q.kind]}</div>
                <div className="font-jp text-sm font-semibold text-slate-800">{r.q.explanation}</div>
                <div className="font-si text-[11px] text-slate-500">ඔයා තෝරපු එක: {r.picked}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  if (!q) return null;

  return (
    <section className="relative animate-fade-slide overflow-hidden rounded-3xl border border-slate-200 bg-white p-4">
      {burst > 0 && picked === q.correct && <ConfettiBurst key={burst} pieces={20} />}
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="rounded-xl bg-teal-100 px-2.5 py-1 text-teal-900">{KIND_LABEL[q.kind]}</span>
        <span className="inline-flex items-center gap-2 text-slate-500">
          <span className="inline-flex items-center gap-1 text-amber-600">
            <Flame className={`h-4 w-4 ${streak >= 3 ? 'anim-wiggle' : ''}`} /> {streak}
          </span>
          <span className="font-mono-num">
            {idx + 1}/{round.length} · ⭐ {score}
          </span>
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="progress-bar h-full rounded-full bg-teal-500"
          style={{ width: `${Math.round(((idx + (picked ? 1 : 0)) / round.length) * 100)}%` }}
        />
      </div>

      <div key={q.id + idx} className="anim-card-in py-5 text-center">
        <div className={`${q.promptSi ? 'font-si' : 'font-jp'} text-4xl font-bold text-slate-900`}>{q.prompt}</div>
        <p className="font-si mt-2 text-[13px] text-slate-500">{q.promptSub}</p>
        <button
          type="button"
          onClick={() => speakJapanese(q.speakText, 0.8)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition active:scale-95"
        >
          <Volume2 className="h-4 w-4" /> Listen
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {q.options.map((opt) => {
          const isCorrect = opt === q.correct;
          const isPicked = opt === picked;
          return (
            <button
              key={opt}
              type="button"
              disabled={Boolean(picked)}
              onClick={() => answer(opt)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-3.5 text-base font-bold transition active:scale-[0.97] ${
                picked && isCorrect
                  ? 'anim-pop border-emerald-500 bg-emerald-500 text-white'
                  : picked && isPicked
                    ? 'anim-shake border-rose-400 bg-rose-100 text-rose-700'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-teal-300'
              }`}
            >
              {picked && isCorrect && <Check className="h-5 w-5 shrink-0" />}
              {picked && isPicked && !isCorrect && <X className="h-5 w-5 shrink-0" />}
              <span className={q.kind === 'jp-to-si' ? 'font-si' : 'font-jp'}>{opt}</span>
            </button>
          );
        })}
      </div>

      {picked && (
        <div className={`anim-pop mt-3 rounded-2xl px-3 py-2.5 text-center ${picked === q.correct ? 'bg-emerald-50' : 'bg-rose-50'}`}>
          <p className="font-jp text-sm font-semibold text-slate-800">{q.explanation}</p>
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setIdx((i) => i + 1);
            }}
            className="mt-2 w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition active:scale-[0.98]"
          >
            {idx + 1 >= round.length ? (
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-4 w-4" /> See result
              </span>
            ) : (
              'Next →'
            )}
          </button>
        </div>
      )}
    </section>
  );
};

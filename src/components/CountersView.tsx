import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, Sparkles, Volume2, X } from 'lucide-react';
import { COUNTER_TYPES, type CounterType } from '../data/counters';
import { speakJapanese } from '../utils/speech';
import { shuffleArray } from '../utils/format';
import { ConfettiBurst } from './ConfettiBurst';

interface MiniQ {
  prompt: string;
  promptSi: string;
  options: string[];
  correct: string;
  speak: string;
}

function makeMiniQuestions(counter: CounterType): MiniQ[] {
  const picks = shuffleArray(counter.readings).slice(0, 3);
  return picks.map((r) => {
    const distractors = shuffleArray(
      COUNTER_TYPES.filter((c) => c.id !== counter.id)
        .map((c) => c.readings[r.n - 1].kana)
        .filter((k) => k !== r.kana),
    ).slice(0, 3);
    return {
      prompt: `${r.n} ${counter.exampleNounJp} = ?`,
      promptSi: `${counter.exampleNounSi} ${r.n}ක් කියන්නේ කොහොමද?`,
      options: shuffleArray([r.kana, ...distractors]),
      correct: r.kana,
      speak: r.kana,
    };
  });
}

export const CountersView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = COUNTER_TYPES.find((c) => c.id === selectedId) || null;

  if (!selected) {
    return (
      <section className="space-y-3">
        <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
          <h2 className="text-base font-bold text-slate-900">
            🔢 Counter Types — ගණන් කිරීමේ ඒකක {COUNTER_TYPES.length}ක්
          </h2>
          <p className="font-si mt-1 text-[12px] leading-relaxed text-slate-600">
            ජපන් භාෂාවේ දේවල් ගණන් කරන්න වර්ගය අනුව වෙනස් ඒකක තියෙනවා — මිනිසුන්ට ～人,
            සතුන්ට ～匹, මුදලට ～円 වගේ. Card එකක් tap කරලා 1–10 කියවීම් බලන්න.
            <span className="font-bold text-rose-600"> රෝස පාට</span> ඒවා විශේෂ කියවීම්.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {COUNTER_TYPES.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className="animate-fade-slide rounded-3xl border border-slate-200 bg-white p-3 text-left shadow-xs transition hover:border-emerald-300 active:scale-[0.97]"
              style={{ animationDelay: `${Math.min(i, 12) * 0.04}s` }}
            >
              <span className="anim-bounce-soft block text-3xl" style={{ animationDelay: `${(i % 6) * 0.18}s` }}>
                {c.emoji}
              </span>
              <span className="font-jp mt-1 block text-xl font-bold text-slate-900">
                {c.symbol}
                <span className="ml-1.5 text-sm font-medium text-slate-500">{c.kana}</span>
              </span>
              <span className="block text-[11px] font-bold text-emerald-700">{c.titleEn}</span>
              <span className="font-si block text-[11px] leading-snug text-slate-500">{c.countsSi}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  return <CounterDetail key={selected.id} counter={selected} onBack={() => setSelectedId(null)} />;
};

const CounterDetail: React.FC<{ counter: CounterType; onBack: () => void }> = ({ counter, onBack }) => {
  const [questions, setQuestions] = useState<MiniQ[]>(() => makeMiniQuestions(counter));
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [burst, setBurst] = useState(0);
  const q = questions[qIdx];
  const finished = qIdx >= questions.length;

  const restart = () => {
    setQuestions(makeMiniQuestions(counter));
    setQIdx(0);
    setPicked(null);
    setScore(0);
  };

  const answer = (opt: string) => {
    if (picked || !q) return;
    setPicked(opt);
    if (opt === q.correct) {
      setScore((s) => s + 1);
      setBurst((b) => b + 1);
      speakJapanese(q.speak, 0.85);
    }
  };

  return (
    <section className="animate-fade-slide space-y-3">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition active:scale-95"
      >
        <ChevronLeft className="h-4 w-4" /> All counter types
      </button>

      <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-4">
        <div className="flex items-center gap-3">
          <span className="anim-bounce-soft text-5xl">{counter.emoji}</span>
          <div>
            <div className="font-jp text-3xl font-bold text-slate-900">
              {counter.symbol}
              <span className="ml-2 text-lg font-medium text-slate-500">{counter.kana}</span>
            </div>
            <div className="text-sm font-bold text-emerald-700">
              {counter.titleEn} · <span className="font-si">{counter.si}</span>
            </div>
            <div className="font-si text-[12px] text-slate-600">{counter.countsSi}</div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2.5">
          <div>
            <div className="font-jp text-sm font-semibold text-slate-800">{counter.exampleJp}</div>
            <div className="font-si text-[11px] text-slate-500">{counter.exampleSi}</div>
          </div>
          <button
            type="button"
            onClick={() => speakJapanese(counter.exampleJp, 0.85)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 transition active:scale-95"
            aria-label="Listen to example"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
        <div className="font-si mt-2 rounded-2xl bg-amber-50 px-3 py-2 text-[12px] text-amber-900">
          “කීයක්ද?” අහන්න: <span className="font-jp font-bold">{counter.question.jp}（{counter.question.kana}）</span>
          {' '}· {counter.question.romaji}
          <button
            type="button"
            onClick={() => speakJapanese(counter.question.kana, 0.85)}
            className="ml-2 inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900 transition active:scale-95"
          >
            <Volume2 className="h-3 w-3" /> Listen
          </button>
        </div>
        {counter.special && (
          <p className="font-si mt-2 rounded-2xl bg-rose-50 px-3 py-2 text-[12px] font-medium text-rose-800">
            ⭐ {counter.special}
          </p>
        )}
      </div>

      {/* 1–10 reading table */}
      <div className="rounded-3xl border border-slate-200 bg-white p-3">
        <h3 className="px-1 text-sm font-bold text-slate-900">
          1–10 කියවීම් <span className="font-si font-medium text-slate-500">(රෝස = විශේෂ කියවීම)</span>
        </h3>
        <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {counter.readings.map((r) => (
            <button
              key={r.n}
              type="button"
              onClick={() => speakJapanese(r.kana, 0.85)}
              className={`animate-fade-slide rounded-2xl border px-2 py-2 text-center transition active:scale-95 ${
                r.irregular
                  ? 'border-rose-300 bg-rose-50'
                  : 'border-slate-100 bg-slate-50 hover:border-emerald-200'
              }`}
              style={{ animationDelay: `${r.n * 0.05}s` }}
            >
              <span className="font-mono-num block text-[10px] font-bold text-slate-400">{r.n}</span>
              <span className="font-jp block text-lg font-bold text-slate-900">{r.jp}</span>
              <span className={`font-jp block text-sm font-semibold ${r.irregular ? 'text-rose-600' : 'text-emerald-700'}`}>
                {r.kana}
              </span>
              <span className="block text-[10px] text-slate-500">{r.romaji}</span>
            </button>
          ))}
        </div>
        <p className="font-si px-1 pt-2 text-[11px] text-slate-500">ඕනෑම එකක් tap කළාම ශබ්දය ඇහෙනවා 🔊</p>
      </div>

      {/* Mini practice */}
      <div className="relative overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-4">
        {burst > 0 && <ConfettiBurst key={burst} pieces={18} />}
        <div className="flex items-center justify-between">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-teal-600" /> Mini Practice
          </h3>
          <span className="font-mono-num rounded-xl bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-900">
            {Math.min(qIdx + 1, questions.length)}/{questions.length} · ⭐ {score}
          </span>
        </div>
        {finished ? (
          <div className="anim-pop py-3 text-center">
            <div className="text-4xl">{score === questions.length ? '🏆' : '💪'}</div>
            <p className="font-si mt-1 text-sm font-bold text-slate-800">
              {score}/{questions.length} — {score === questions.length ? 'නියමයි! ඔක්කොම හරි!' : 'හොඳයි, තව පුහුණු වෙමු!'}
            </p>
            <button
              type="button"
              onClick={restart}
              className="mt-3 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition active:scale-95"
            >
              Play again
            </button>
          </div>
        ) : q ? (
          <>
            <p className="font-jp mt-3 text-center text-xl font-bold text-slate-900">{q.prompt}</p>
            <p className="font-si text-center text-[12px] text-slate-500">{q.promptSi}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {q.options.map((opt) => {
                const isCorrect = opt === q.correct;
                const isPicked = opt === picked;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(picked)}
                    onClick={() => answer(opt)}
                    className={`font-jp inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-base font-bold transition active:scale-[0.97] ${
                      picked && isCorrect
                        ? 'anim-pop border-emerald-500 bg-emerald-500 text-white'
                        : picked && isPicked
                          ? 'anim-shake border-rose-400 bg-rose-100 text-rose-700'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                    }`}
                  >
                    {picked && isCorrect && <Check className="h-4 w-4" />}
                    {picked && isPicked && !isCorrect && <X className="h-4 w-4" />}
                    {opt}
                  </button>
                );
              })}
            </div>
            {picked && (
              <button
                type="button"
                onClick={() => {
                  setPicked(null);
                  setQIdx((i) => i + 1);
                }}
                className="mt-3 w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition active:scale-[0.98]"
              >
                {qIdx + 1 >= questions.length ? 'See result' : 'Next →'}
              </button>
            )}
          </>
        ) : null}
      </div>
    </section>
  );
};

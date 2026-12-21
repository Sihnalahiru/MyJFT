import React, { useMemo, useState } from 'react';
import { Check, Repeat2, Volume2 } from 'lucide-react';
import type { KanaEntry } from '../types';
import { shuffleArray } from '../utils/format';
import { speakJapanese } from '../utils/speech';
import { WRITING_PHRASES } from '../data/particlesAndPhrases';
import { PhraseTracingCard } from './PhraseTracingCard';
import { KanaSpeedDrill } from './KanaSpeedDrill';

interface AlphabetViewProps {
  alphabet: KanaEntry[];
  mastered: string[];
  onToggleMastered: (hiragana: string) => void;
  /** Full-chart rounds completed today (daily target is 2). */
  roundsToday: number;
  onCompleteRound: () => void;
}

type ScriptMode = 'hiragana' | 'katakana' | 'both';
type ViewMode = 'chart' | 'write' | 'quiz' | 'speed';

export const AlphabetView: React.FC<AlphabetViewProps> = ({
  alphabet,
  mastered,
  onToggleMastered,
  roundsToday,
  onCompleteRound,
}) => {
  const [script, setScript] = useState<ScriptMode>('both');
  const [mode, setMode] = useState<ViewMode>('chart');
  const [category, setCategory] = useState<'all' | 'seion' | 'dakuon' | 'handakuon'>('all');
  const [quizTarget, setQuizTarget] = useState<KanaEntry | null>(null);
  const [quizChoices, setQuizChoices] = useState<KanaEntry[]>([]);
  const [quizResult, setQuizResult] = useState<'correct' | 'wrong' | null>(null);

  const filtered = useMemo(
    () => (category === 'all' ? alphabet : alphabet.filter((k) => k.category === category)),
    [alphabet, category],
  );

  const startNextQuestion = () => {
    const pool = filtered.length >= 4 ? filtered : alphabet;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const distractors = shuffleArray(pool.filter((k) => k.hiragana !== target.hiragana)).slice(0, 3);
    setQuizTarget(target);
    setQuizChoices(shuffleArray([target, ...distractors]));
    setQuizResult(null);
  };

  const handleModeSwitch = (m: ViewMode) => {
    setMode(m);
    if (m === 'quiz' && !quizTarget) {
      startNextQuestion();
    }
  };

  const handleQuizAnswer = (choice: KanaEntry) => {
    if (!quizTarget || quizResult) return;
    if (choice.hiragana === quizTarget.hiragana) {
      setQuizResult('correct');
      if (!mastered.includes(quizTarget.hiragana)) {
        onToggleMastered(quizTarget.hiragana);
      }
    } else {
      setQuizResult('wrong');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Hiragana &amp; Katakana</h1>
            <p className="text-sm text-slate-500">
              {alphabet.length} pairs ({alphabet.length * 2} characters) • {mastered.length} mastered
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleModeSwitch('chart')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'chart'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              Chart
            </button>
            <button
              onClick={() => handleModeSwitch('write')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'write'
                  ? 'bg-amber-500 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              Write Phrases
            </button>
            <button
              onClick={() => handleModeSwitch('quiz')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'quiz'
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              Kana Quiz
            </button>
            <button
              onClick={() => handleModeSwitch('speed')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'speed'
                  ? 'bg-violet-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              ⚡ Speed Drill
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All (71)' },
                { id: 'seion', label: 'Seion (46)' },
                { id: 'dakuon', label: 'Dakuon (20)' },
                { id: 'handakuon', label: 'Handakuon (5)' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  category === c.id
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5">
            {(['hiragana', 'katakana', 'both'] as ScriptMode[]).map((s) => (
              <button
                key={s}
                onClick={() => setScript(s)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize transition ${
                  script === s
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50/80 to-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-slate-900">Daily alphabet rounds</div>
            <p className="font-si text-[11px] text-slate-600">
              සම්පූර්ණ Hiragana + Katakana chart එක කියවලා ඉවර වුණාම ඔබන්න — දවසට 2 වරක්
            </p>
          </div>
          <span className="font-mono-num shrink-0 rounded-2xl bg-teal-100 px-3 py-1.5 text-sm font-bold text-teal-900">
            {Math.min(roundsToday, 2)}/2{roundsToday > 2 ? ` (+${roundsToday - 2})` : ''}
          </span>
        </div>
        <div className="mt-3 flex gap-2">
          {[1, 2].map((n) => (
            <span
              key={n}
              className={`h-2.5 flex-1 rounded-full ${roundsToday >= n ? 'bg-teal-500' : 'bg-teal-100'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={onCompleteRound}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 py-3 text-sm font-bold text-white shadow-xs transition active:scale-[0.99] hover:bg-teal-500"
        >
          <Repeat2 className="h-4 w-4" />
          Full chart round complete (Hiragana + Katakana)
        </button>
      </section>

      {mode === 'speed' ? (
        <KanaSpeedDrill alphabet={alphabet} onRoundComplete={onCompleteRound} />
      ) : mode === 'write' ? (
        <div className="space-y-4">
          {WRITING_PHRASES.map((phrase) => (
            <PhraseTracingCard key={phrase.id} phrase={phrase} />
          ))}
        </div>
      ) : mode === 'chart' ? (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {filtered.map((item) => {
            const isMastered = mastered.includes(item.hiragana);
            return (
              <div
                key={item.hiragana}
                className={`group relative flex flex-col items-center rounded-2xl border p-3 transition ${
                  isMastered
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : 'border-slate-200 bg-white hover:border-emerald-300 hover:shadow-xs'
                }`}
              >
                <button
                  onClick={() => onToggleMastered(item.hiragana)}
                  title={isMastered ? 'Unmark mastered' : 'Mark mastered'}
                  className={`absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border text-[10px] transition ${
                    isMastered
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : 'border-slate-200 bg-white text-transparent group-hover:text-slate-300'
                  }`}
                >
                  <Check className="h-3 w-3" />
                </button>
                <button
                  onClick={() => speakJapanese(item.hiragana, 0.85)}
                  className="flex flex-col items-center"
                >
                  <div className="font-jp flex items-baseline gap-1.5 text-2xl font-bold text-slate-900">
                    {(script === 'hiragana' || script === 'both') && <span>{item.hiragana}</span>}
                    {(script === 'katakana' || script === 'both') && (
                      <span className={script === 'both' ? 'text-lg text-emerald-600' : ''}>
                        {item.katakana}
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-xs font-semibold text-slate-500">{item.romaji}</span>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        quizTarget && (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Identify the Romaji
            </div>
            <button
              onClick={() => speakJapanese(quizTarget.hiragana, 0.85)}
              className="mx-auto mt-4 flex flex-col items-center gap-2 rounded-2xl bg-slate-50 px-10 py-6 transition hover:bg-emerald-50"
            >
              <span className="font-jp text-6xl font-bold text-slate-900">
                {script === 'katakana' ? quizTarget.katakana : quizTarget.hiragana}
              </span>
              {script === 'both' && (
                <span className="font-jp text-2xl font-semibold text-emerald-600">
                  {quizTarget.katakana}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <Volume2 className="h-3.5 w-3.5" /> Listen
              </span>
            </button>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {quizChoices.map((c) => {
                const isTarget = c.hiragana === quizTarget.hiragana;
                let cls = 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300';
                if (quizResult) {
                  if (isTarget) cls = 'border-emerald-500 bg-emerald-50 text-emerald-800';
                  else cls = 'border-slate-200 bg-slate-50 text-slate-400';
                }
                return (
                  <button
                    key={c.hiragana}
                    onClick={() => handleQuizAnswer(c)}
                    className={`rounded-xl border-2 py-3 text-base font-bold transition ${cls}`}
                  >
                    {c.romaji}
                  </button>
                );
              })}
            </div>

            {quizResult && (
              <div className="mt-5 space-y-3">
                <div
                  className={`text-sm font-bold ${
                    quizResult === 'correct' ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {quizResult === 'correct'
                    ? 'Correct!'
                    : `Answer: ${quizTarget.romaji} (${quizTarget.hiragana} / ${quizTarget.katakana})`}
                </div>
                <button
                  onClick={startNextQuestion}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Next Character
                </button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};

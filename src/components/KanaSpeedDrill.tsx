import React, { useEffect, useRef, useState } from 'react';
import { Flame, Play, RotateCcw, Timer, Trophy } from 'lucide-react';
import type { KanaEntry } from '../types';
import { shuffleArray } from '../utils/format';
import { ConfettiBurst } from './ConfettiBurst';

interface KanaSpeedDrillProps {
  alphabet: KanaEntry[];
  /** Called when a 60s round finishes (counts toward the alphabet daily target). */
  onRoundComplete: () => void;
}

type DrillMode = 'hiragana' | 'katakana' | 'mixed';
const ROUND_SECONDS = 60;
const BEST_KEY = 'myjft_kana_speed_best_v1';

function loadBest(): Record<DrillMode, number> {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Record<DrillMode, number>>;
      return {
        hiragana: Number(p.hiragana) || 0,
        katakana: Number(p.katakana) || 0,
        mixed: Number(p.mixed) || 0,
      };
    }
  } catch {
    // ignore
  }
  return { hiragana: 0, katakana: 0, mixed: 0 };
}

interface DrillQuestion {
  kana: string;
  romaji: string;
  options: string[];
}

/** 60-second kana reading speed drill — exam speed for section 1. */
export const KanaSpeedDrill: React.FC<KanaSpeedDrillProps> = ({ alphabet, onRoundComplete }) => {
  const [mode, setMode] = useState<DrillMode>('mixed');
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [question, setQuestion] = useState<DrillQuestion | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState<Record<DrillMode, number>>(loadBest);
  const [newBest, setNewBest] = useState(false);
  const finishedRef = useRef(false);

  const nextQuestion = (m: DrillMode, avoidRomaji?: string): DrillQuestion => {
    const pool = alphabet.filter((k) => k.romaji !== avoidRomaji);
    const target = pool[Math.floor(Math.random() * pool.length)];
    const useKatakana = m === 'katakana' || (m === 'mixed' && Math.random() < 0.5);
    const distractors = shuffleArray(
      alphabet.filter((k) => k.romaji !== target.romaji),
    )
      .slice(0, 3)
      .map((k) => k.romaji);
    return {
      kana: useKatakana ? target.katakana : target.hiragana,
      romaji: target.romaji,
      options: shuffleArray([target.romaji, ...distractors]),
    };
  };

  const start = () => {
    finishedRef.current = false;
    setRunning(true);
    setFinished(false);
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setAttempts(0);
    setStreak(0);
    setPicked(null);
    setNewBest(false);
    setQuestion(nextQuestion(mode));
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!running || timeLeft !== 0 || finishedRef.current) return;
    finishedRef.current = true;
    setRunning(false);
    setFinished(true);
    onRoundComplete();
    setBest((prev) => {
      if (score > prev[mode]) {
        setNewBest(true);
        const next = { ...prev, [mode]: score };
        try {
          localStorage.setItem(BEST_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      }
      return prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, running]);

  const answer = (opt: string) => {
    if (!running || !question || picked !== null) return;
    const correct = opt === question.romaji;
    setPicked(opt);
    setAttempts((a) => a + 1);
    if (correct) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    window.setTimeout(() => {
      setPicked(null);
      setQuestion((q) => nextQuestion(mode, q?.romaji));
    }, correct ? 220 : 650);
  };

  const accuracy = attempts > 0 ? Math.round((score / attempts) * 100) : 100;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-4">
      {finished && newBest && <ConfettiBurst pieces={40} />}
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-base font-bold text-slate-900">
          <Timer className="h-5 w-5 text-violet-600" /> Kana Speed Drill
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-bold text-violet-800">
          <Trophy className="h-3.5 w-3.5" /> Best {best[mode]}
        </span>
      </div>
      <p className="font-si mt-0.5 text-[12px] text-slate-600">
        තත්පර 60ක් ඇතුළත kana කියවලා romaji එක තෝරන්න. Round එකක් ඉවර කළාම alphabet daily
        target එකට එකතු වෙනවා.
      </p>

      <div className="mt-3 flex gap-1.5">
        {(['hiragana', 'katakana', 'mixed'] as DrillMode[]).map((m) => (
          <button
            key={m}
            type="button"
            disabled={running}
            onClick={() => setMode(m)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-bold capitalize transition active:scale-95 disabled:opacity-50 ${
              mode === m ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {m === 'hiragana' ? 'あ Hiragana' : m === 'katakana' ? 'ア Katakana' : 'あア Mixed'}
          </button>
        ))}
      </div>

      {!running && !finished && (
        <button
          type="button"
          onClick={start}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 py-3 text-sm font-bold text-white transition active:scale-[0.99]"
        >
          <Play className="h-4 w-4" /> Start 60s Drill
        </button>
      )}

      {running && question && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-[12px] font-bold text-slate-600">
            <span className={`font-mono-num ${timeLeft <= 10 ? 'animate-pulse text-rose-600' : ''}`}>
              ⏱ {timeLeft}s
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600">
              <Flame className="h-4 w-4" /> {streak}
            </span>
            <span className="font-mono-num">
              Score {score} · {accuracy}%
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`progress-bar h-full rounded-full ${timeLeft <= 10 ? 'bg-rose-500' : 'bg-violet-500'}`}
              style={{ width: `${(timeLeft / ROUND_SECONDS) * 100}%` }}
            />
          </div>
          <div
            key={question.kana + attempts}
            className="anim-pop font-jp mt-4 text-center text-7xl font-bold text-slate-900"
          >
            {question.kana}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {question.options.map((opt) => {
              const isPicked = picked === opt;
              const isCorrect = opt === question.romaji;
              const cls =
                picked === null
                  ? 'border-slate-200 bg-white hover:border-violet-400'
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
                  className={`rounded-2xl border py-3.5 text-lg font-bold transition active:scale-[0.98] ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {finished && (
        <div className="mt-4 text-center">
          <div className="anim-pop text-6xl">{newBest ? '🏆' : score >= 30 ? '🎉' : score >= 20 ? '💪' : '🌱'}</div>
          <div className="font-mono-num mt-2 text-3xl font-bold text-slate-900">{score}</div>
          <p className="font-si mt-1 text-sm font-semibold text-slate-700">
            {newBest
              ? 'අලුත් personal best එකක්! නියමයි මචන්!'
              : `Accuracy ${accuracy}% · Best ${best[mode]} — තව round එකක් කරමුද?`}
          </p>
          <button
            type="button"
            onClick={start}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 text-sm font-bold text-white transition active:scale-95"
          >
            <RotateCcw className="h-4 w-4" /> Drill Again
          </button>
        </div>
      )}
    </section>
  );
};

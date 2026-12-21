import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Headphones, Play, RotateCcw, XCircle } from 'lucide-react';
import type { NormalizedQuiz } from '../types';
import { shuffleArray } from '../utils/format';
import { AudioPlayerWidget } from './AudioPlayerWidget';
import { ConfettiBurst } from './ConfettiBurst';

interface ListeningExamProps {
  quizzes: NormalizedQuiz[];
  onAnswer: (quizId: string, selected: string, correct: boolean) => void;
  /** Called once per answered question so the daily listening target fills. */
  onListeningDone?: (quizId: string) => void;
}

const ROUND_SIZE = 12;

/**
 * Exam-faithful listening: 12 questions like JFT-Basic section 3, each clip
 * playable at most twice, transcript/translation hidden until answered.
 */
export const ListeningExam: React.FC<ListeningExamProps> = ({
  quizzes,
  onAnswer,
  onListeningDone,
}) => {
  const pool = useMemo(
    () =>
      quizzes.filter(
        (q) =>
          q.task_category === 'listening' &&
          q.audio_script_japanese &&
          q.options.length >= 2,
      ),
    [quizzes],
  );

  const [round, setRound] = useState<NormalizedQuiz[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [burst, setBurst] = useState(0);

  const q = round?.[idx];
  const finished = round !== null && idx >= round.length;

  const start = () => {
    setRound(shuffleArray(pool).slice(0, ROUND_SIZE));
    setIdx(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
  };

  if (pool.length === 0) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-500">
        Listening questions are still loading…
      </section>
    );
  }

  if (!round) {
    return (
      <section className="animate-fade-slide rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-5 text-center">
        <div className="anim-bounce-soft text-6xl">🎧</div>
        <h2 className="mt-2 text-base font-bold text-slate-900">
          Listening Exam Mode <span className="font-jp text-sm text-sky-700">ちょうかい</span>
        </h2>
        <p className="font-si mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-slate-600">
          විභාගයේ විදිහටම ප්‍රශ්න {ROUND_SIZE}ක් — එක clip එකක් <b>2 වරක් විතරයි</b> අහන්න
          පුළුවන්. Transcript එක උත්තරේ දුන්නට පස්සේ පේනවා.
        </p>
        <button
          type="button"
          onClick={start}
          className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition active:scale-95"
        >
          <Play className="h-4 w-4" /> Start Exam Round
        </button>
      </section>
    );
  }

  if (finished) {
    const pct = Math.round((score / round.length) * 100);
    return (
      <section className="relative overflow-hidden rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-5 text-center">
        {pct >= 70 && <ConfettiBurst pieces={36} />}
        <div className="anim-pop text-6xl">{pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '💪' : '🌱'}</div>
        <h2 className="font-mono-num mt-2 text-3xl font-bold text-slate-900">
          {score}/{round.length}
        </h2>
        <p className="font-si mt-1 text-sm font-semibold text-slate-700">
          {pct >= 80
            ? 'නියමයි! Listening කොටස විභාග මට්ටමේ!'
            : pct >= 60
              ? 'හොඳයි! තව ටිකක් ඇහුවාම 200ට ළඟයි.'
              : 'වැරදුණු ඒවා හෙට review එකේ එනවා. ආයෙත් try කරමු.'}
        </p>
        <button
          type="button"
          onClick={start}
          className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white transition active:scale-95"
        >
          <RotateCcw className="h-4 w-4" /> New Round
        </button>
      </section>
    );
  }

  if (!q) return null;
  const correctText = q.options.find((o) => o.id === q.correct_answer)?.text;

  const answer = (optId: string) => {
    if (picked !== null) return;
    const correct = optId === q.correct_answer;
    setPicked(optId);
    onAnswer(q.quiz_id, optId, correct);
    onListeningDone?.(q.quiz_id);
    if (correct) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
      setBurst((b) => b + 1);
    } else {
      setStreak(0);
    }
  };

  return (
    <section key={q.quiz_id} className="anim-card-in relative rounded-3xl border border-sky-200 bg-white p-4">
      {burst > 0 && picked === q.correct_answer && <ConfettiBurst key={burst} pieces={18} />}
      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 text-sky-800">
          <Headphones className="h-3.5 w-3.5" /> Listening Exam
        </span>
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
          className="progress-bar h-full rounded-full bg-sky-500"
          style={{ width: `${(idx / round.length) * 100}%` }}
        />
      </div>

      <div className="mt-4">
        <AudioPlayerWidget
          scriptJapanese={q.audio_script_japanese || ''}
          scriptSinhala={q.audio_script_sinhala}
          allowTranscript={picked !== null}
          showSinhala={picked !== null}
          maxPlays={2}
        />
      </div>
      <p className="font-si mt-2 text-center text-[11px] font-semibold text-sky-700">
        🔊 Clip එක 2 වරක් විතරයි අහන්න පුළුවන් — හොඳට අහගෙන ඉන්න!
      </p>

      {q.question_japanese && (
        <div className="font-jp mt-3 text-center text-base font-bold text-slate-900">
          {q.question_japanese}
        </div>
      )}

      <div className="mt-3 grid gap-2">
        {q.options.map((opt) => {
          const isPicked = picked === opt.id;
          const isCorrect = opt.id === q.correct_answer;
          const cls =
            picked === null
              ? 'border-slate-200 bg-white hover:border-sky-400'
              : isCorrect
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                : isPicked
                  ? 'anim-shake border-rose-400 bg-rose-50 text-rose-900'
                  : 'border-slate-200 bg-white opacity-60';
          return (
            <button
              key={opt.id}
              type="button"
              disabled={picked !== null}
              onClick={() => answer(opt.id)}
              className={`font-jp flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-[15px] font-semibold transition active:scale-[0.99] ${cls}`}
            >
              <span>{opt.text}</span>
              {picked !== null && isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
              {picked !== null && isPicked && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="anim-pop mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
          <div className="font-jp text-sm font-bold text-emerald-800">正解：{correctText}</div>
          {q.audio_script_japanese && (
            <div className="font-jp mt-1 whitespace-pre-line text-[13px] leading-relaxed text-slate-700">
              {q.audio_script_japanese}
            </div>
          )}
          {(q.audio_script_sinhala || q.explanation_sinhala) && (
            <p className="font-si mt-1 text-[12px] leading-relaxed text-slate-600">
              {q.explanation_sinhala || q.audio_script_sinhala}
            </p>
          )}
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
  );
};

import React from 'react';
import { Award, Cloud, Flame, Minus, Plus, Target, TrendingUp } from 'lucide-react';
import type { UserProgress } from '../types';
import type { NavTab } from './DashboardView';
import {
  DAILY_SECTIONS,
  DAILY_TARGETS,
  dailyPercent,
  dailyStreak,
  dayPercent,
  planDay,
  planDayKey,
  planPhase,
  todayState,
  type DailySection,
  type DailyTargetState,
} from '../utils/dailyTargets';
import { ESSENTIAL_VOCABULARY } from '../data/essentialVocabulary';
import { READING_PASSAGES } from '../data/readingComprehension';

interface DailyTargetCardProps {
  state: DailyTargetState;
  progress: UserProgress;
  /** 0-100 overall curriculum progress from the dashboard. */
  overallPct: number;
  onNavigate: (tab: NavTab) => void;
  onAdjust: (section: DailySection, delta: number) => void;
  /** True when the daily-target state is cloud-synced across devices. */
  synced?: boolean;
}

const SECTION_META: Record<
  DailySection,
  { label: string; si: string; emoji: string; tab: NavTab; manual: boolean }
> = {
  alphabetRounds: { label: 'Alphabet full chart ×2', si: 'අක්ෂර මාලාව සම්පූර්ණයෙන් 2 වරක්', emoji: 'あ', tab: 'alphabet', manual: true },
  vocab: { label: 'Vocabulary', si: 'වචන', emoji: '📖', tab: 'essential', manual: false },
  kanji: { label: 'Kanji', si: 'කන්ජි', emoji: '漢', tab: 'kanji', manual: false },
  grammar: { label: 'Grammar patterns', si: 'ව්‍යාකරණ', emoji: '✏️', tab: 'grammar', manual: true },
  reading: { label: 'Reading passages', si: 'කියවීමේ අභ්‍යාස', emoji: '📰', tab: 'reading', manual: false },
  listening: { label: 'Listening', si: 'සවන්දීම', emoji: '🎧', tab: 'audio', manual: true },
  quiz: { label: 'Practice quiz', si: 'ප්‍රශ්න පුහුණුව', emoji: '❓', tab: 'quiz', manual: false },
};

function encouragement(pct: number): string {
  if (pct >= 100) return 'අද target එක සම්පූර්ණයි! නියමයි, හෙටත් මේ විදිහටම යමු 🎉';
  if (pct >= 75) return 'තව ටිකයි! අද target එක ඉවර කරන්න ලඟයි 💪';
  if (pct >= 50) return 'හොඳ ගමනක්! අඩක් ඉවරයි, ඉතිරියත් කරමු 🔥';
  if (pct > 0) return 'පටන් ගත්තා නේද? පියවරෙන් පියවර 250ට යමු 🌱';
  return 'අදත් පොඩි පියවරක් තියමු — alphabet round එකෙන් පටන් ගන්න 🌅';
}

export const DailyTargetCard: React.FC<DailyTargetCardProps> = ({
  state,
  progress,
  overallPct,
  onNavigate,
  onAdjust,
  synced = false,
}) => {
  const today = todayState(state);
  const pct = dailyPercent(today.counts);
  const day = planDay(state);
  const phase = planPhase(day);
  const streak = dailyStreak(state);

  const answeredValues = Object.values(progress.answered);
  const accuracy =
    answeredValues.length > 0
      ? answeredValues.filter((a) => a.correct).length / answeredValues.length
      : 0;
  const bestMock =
    progress.mockExams.length > 0
      ? Math.max(
          ...progress.mockExams.map(
            (e) => e.scaledScore ?? Math.round(10 + (e.score / Math.max(1, e.total)) * 240),
          ),
        )
      : 0;
  // Estimate only: mock performance weighs most, then quiz accuracy, then
  // overall curriculum coverage. Labelled as an estimate in the UI.
  const predicted = Math.max(
    0,
    Math.min(
      250,
      Math.round(
        bestMock > 0
          ? bestMock * 0.5 + accuracy * 250 * 0.3 + (overallPct / 100) * 250 * 0.2
          : accuracy * 250 * 0.6 + (overallPct / 100) * 250 * 0.4,
      ),
    ),
  );

  const weakSection = DAILY_SECTIONS.reduce((weakest, s) =>
    today.counts[s] / DAILY_TARGETS[s] < today.counts[weakest] / DAILY_TARGETS[weakest]
      ? s
      : weakest,
  );

  const essentialMastered = ESSENTIAL_VOCABULARY.filter((w) =>
    (progress.vocabMastered || []).includes(w.id),
  ).length;
  const readingAnswered = READING_PASSAGES.flatMap((p) => p.questions).filter(
    (q) => progress.answered[q.id],
  ).length;
  const badges = [
    { label: '3-day streak', earned: streak >= 3 },
    { label: '7-day streak', earned: streak >= 7 },
    { label: 'First mock', earned: progress.mockExams.length > 0 },
    { label: 'Mock 200+', earned: bestMock >= 200 },
    { label: '100 words', earned: (progress.vocabMastered || []).length >= 100 },
    { label: 'Essential 50', earned: essentialMastered >= 50 },
    { label: 'Reading 12Q', earned: readingAnswered >= 12 },
    { label: 'Kanji 100', earned: progress.learnedKanji.length >= 100 },
  ];

  const ringR = 30;
  const ringC = 2 * Math.PI * ringR;

  return (
    <section className="animate-fade-slide rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50/80 to-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-teal-800">
            <Target className="h-3.5 w-3.5" />
            Daily Target · 30-Day Plan
            {synced && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold normal-case tracking-normal text-emerald-700">
                <Cloud className="h-3 w-3" /> Synced
              </span>
            )}
          </div>
          <h2 className="mt-0.5 text-base font-bold text-slate-900">
            Day {day}/30 · {phase.label}
          </h2>
          <p className="font-si text-[11px] text-slate-600">
            {phase.si} · ඉලක්කය ලකුණු 250
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-amber-900">
              <Flame className="h-3.5 w-3.5" /> {streak}-day streak
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-emerald-900">
              <TrendingUp className="h-3.5 w-3.5" /> Est. score {predicted}/250
            </span>
          </div>
        </div>
        <div className="relative shrink-0" aria-label={`Today ${pct}% complete`}>
          <svg width="76" height="76" viewBox="0 0 76 76" className="-rotate-90">
            <circle cx="38" cy="38" r={ringR} fill="none" stroke="#ccfbf1" strokeWidth="8" />
            <circle
              cx="38"
              cy="38"
              r={ringR}
              fill="none"
              stroke="#0d9488"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ringC}
              strokeDashoffset={ringC - (ringC * pct) / 100}
              className="progress-ring"
            />
          </svg>
          <span className="font-mono-num absolute inset-0 flex items-center justify-center text-base font-bold text-teal-900">
            {pct}%
          </span>
        </div>
      </div>

      <p className="font-si mt-2 rounded-xl bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-teal-900">
        {encouragement(pct)}
      </p>

      <div className="mt-3 space-y-1.5">
        {DAILY_SECTIONS.map((section) => {
          const meta = SECTION_META[section];
          const count = today.counts[section];
          const target = DAILY_TARGETS[section];
          const ratio = Math.min(100, Math.round((count / target) * 100));
          const done = count >= target;
          return (
            <div
              key={section}
              className={`flex items-center gap-2 rounded-2xl border px-3 py-2 ${
                done ? 'border-emerald-300 bg-emerald-50/80' : 'border-slate-200 bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => onNavigate(meta.tab)}
                className="min-w-0 flex-1 text-left transition active:scale-[0.99]"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold text-slate-800">
                    {meta.emoji} {meta.label}
                    <span className="font-si ml-1.5 font-medium text-slate-500">{meta.si}</span>
                  </span>
                  <span className="font-mono-num shrink-0 text-[11px] font-bold text-teal-800">
                    {done ? '✓ ' : ''}
                    {count}/{target}
                  </span>
                </span>
                <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <span
                    className={`progress-bar block h-full rounded-full ${done ? 'bg-emerald-500' : 'bg-teal-500'}`}
                    style={{ width: `${ratio}%` }}
                  />
                </span>
              </button>
              {meta.manual && (
                <span className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => onAdjust(section, -1)}
                    disabled={count <= 0}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition active:scale-95 disabled:opacity-40"
                    aria-label={`Decrease ${meta.label}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjust(section, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-teal-700 transition active:scale-95"
                    aria-label={`Mark one ${meta.label} done`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {pct < 100 && (
        <button
          type="button"
          onClick={() => onNavigate(SECTION_META[weakSection].tab)}
          className="font-si mt-3 w-full rounded-xl bg-teal-600 px-3 py-2.5 text-xs font-bold text-white transition active:scale-[0.99] hover:bg-teal-500"
        >
          ඊළඟට කරන්න: {SECTION_META[weakSection].label} ({SECTION_META[weakSection].si}) →
        </button>
      )}

      {/* 30-day strip */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-slate-500">
          <span>30-day journey</span>
          <span className="font-si normal-case">දවසට 50%+ = streak එකට ගණන් ගන්නවා</span>
        </div>
        <div className="grid grid-cols-10 gap-1">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
            const key = planDayKey(state, d);
            const p = dayPercent(state, key);
            const isToday = d === day;
            const isPast = d < day;
            return (
              <span
                key={d}
                title={`Day ${d}: ${p}%`}
                className={`font-mono-num flex h-6 items-center justify-center rounded-lg text-[9px] font-bold ${
                  p >= 100
                    ? 'bg-emerald-500 text-white'
                    : p >= 50
                      ? 'bg-teal-200 text-teal-900'
                      : isPast
                        ? 'bg-slate-200 text-slate-500'
                        : 'bg-slate-100 text-slate-400'
                } ${isToday ? 'ring-2 ring-teal-600 ring-offset-1' : ''}`}
              >
                {d}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {badges.map((b) => (
          <span
            key={b.label}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
              b.earned ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-400'
            }`}
          >
            <Award className="h-3 w-3" />
            {b.label}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[10px] text-slate-400">
        Estimated score is a guide from mock results, accuracy and coverage — not a guarantee.
        Daily targets are saved on this device.
      </p>
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
  PenTool,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type { KanjiEntry } from '../types';
import { getKanjiBreakdown } from '../data/kanjiMnemonics';
import { KanjiStrokePad } from './KanjiStrokePad';
import { KanjiPaperQuiz } from './KanjiPaperQuiz';
import { UmiNotesCard } from './UmiNotesCard';
import { KANJI_PAPER_NOTES } from '../data/kanjiPaper';
import { KanjiMnemonicVisual } from './KanjiMnemonicVisual';
import { speakJapanese } from '../utils/speech';
import { findMatchedImageForKanji, getAuditedImageUrl } from '../data/imageCatalog';
import kanjiBanner from '../assets/images/kanji_studio_banner_1797848211837.jpg';

interface KanjiViewProps {
  kanjiList: KanjiEntry[];
  learnedKanji: string[];
  reviewKanji: string[];
  onToggleLearned: (id: string) => void;
  onToggleReview: (id: string) => void;
  onAnswer?: (quizId: string, selected: string, correct: boolean) => void;
}

export const KanjiView: React.FC<KanjiViewProps> = ({
  kanjiList,
  learnedKanji,
  reviewKanji,
  onToggleLearned,
  onToggleReview,
  onAnswer,
}) => {
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'learned' | 'review' | 'unseen'>('all');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'grid' | 'flashcard'>('grid');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [detailKanji, setDetailKanji] = useState<KanjiEntry | null>(null);

  const grades = useMemo(() => {
    const s = new Set<string>();
    for (const k of kanjiList) s.add(k.grade_level);
    return [...s];
  }, [kanjiList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return kanjiList.filter((k) => {
      if (gradeFilter !== 'all' && k.grade_level !== gradeFilter) return false;
      const isLearned = learnedKanji.includes(k.id);
      const isReview = reviewKanji.includes(k.id);
      if (statusFilter === 'learned' && !isLearned) return false;
      if (statusFilter === 'review' && !isReview) return false;
      if (statusFilter === 'unseen' && (isLearned || isReview)) return false;
      if (!q) return true;
      return (
        k.kanji.includes(q) ||
        k.meanings.english.toLowerCase().includes(q) ||
        k.meanings.sinhala.toLowerCase().includes(q) ||
        k.readings.onyomi.romaji.toLowerCase().includes(q) ||
        k.readings.kunyomi.romaji.toLowerCase().includes(q) ||
        k.readings.onyomi.kana.includes(q) ||
        k.readings.kunyomi.kana.includes(q)
      );
    });
  }, [kanjiList, gradeFilter, statusFilter, search, learnedKanji, reviewKanji]);

  const safeIdx = Math.min(cardIndex, Math.max(0, filtered.length - 1));
  const activeCard = filtered[safeIdx];
  const detailBreakdown = detailKanji ? getKanjiBreakdown(detailKanji) : null;

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white">
        <div className="relative h-28 w-full overflow-hidden">
          <img
            src={kanjiBanner}
            alt="Japanese calligraphy study desk illustration"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-4 text-white">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
              Irodori · Complete 400 Kanji
            </div>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight drop-shadow-xs">
              Kanji <span className="font-jp font-semibold text-emerald-100">漢字</span>
            </h1>
            <p className="mt-0.5 text-[11px] text-emerald-50/90">
              Stroke order, audited visuals &amp; Sinhala stories
            </p>
          </div>
        </div>
      </div>

      <KanjiPaperQuiz onAnswer={onAnswer} />

      <UmiNotesCard
        sessionLabel="කන්ජි වචන"
        notes={KANJI_PAPER_NOTES}
      />

      {/* Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono-num text-sm text-slate-600">
            {filtered.length} shown · {learnedKanji.length}/{kanjiList.length} learned ·{' '}
            {reviewKanji.length} review
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'grid'
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Grid
            </button>
            <button
              onClick={() => {
                setMode('flashcard');
                setCardIndex(0);
                setFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'flashcard'
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Layers className="h-3.5 w-3.5" /> Flashcards
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCardIndex(0);
              }}
              placeholder="Search kanji, English, Sinhala, romaji..."
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-base focus:border-emerald-500 focus:outline-none sm:text-sm"
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => {
              setGradeFilter(e.target.value);
              setCardIndex(0);
            }}
            className="min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base font-medium text-slate-700 focus:border-emerald-500 focus:outline-none sm:text-sm"
          >
            <option value="all">All Levels (400)</option>
            {grades.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | 'learned' | 'review' | 'unseen');
              setCardIndex(0);
            }}
            className="min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base font-medium text-slate-700 focus:border-emerald-500 focus:outline-none sm:text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="learned">Learned</option>
            <option value="review">Needs Review</option>
            <option value="unseen">Not Yet Studied</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No kanji match your filters.
        </div>
      ) : mode === 'flashcard' && activeCard ? (
        <div className="mx-auto max-w-xl space-y-4">
          <div className="text-center font-mono-num text-xs font-semibold text-slate-500">
            Card {safeIdx + 1} of {filtered.length} · Click card to flip
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            className="perspective-1000 h-80 cursor-pointer select-none"
          >
            <div
              className={`transform-style-3d relative h-full w-full transition-transform duration-500 ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6">
                <span className="text-xs font-medium text-slate-400">
                  {activeCard.grade_level} · Lesson {activeCard.lesson}
                </span>
                <div className="mt-4 flex items-center gap-5">
                  {(() => {
                    const matched = findMatchedImageForKanji(
                      activeCard.kanji,
                      activeCard.meanings.english,
                      activeCard.meanings.sinhala,
                    );
                    if (matched) {
                      return (
                        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-emerald-200 bg-white p-1.5">
                          <img
                            src={getAuditedImageUrl(matched)}
                            alt={matched.label_en}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      );
                    }
                    return <KanjiMnemonicVisual kanji={activeCard} size="sm" />;
                  })()}
                  <div className="font-jp text-7xl font-bold text-slate-900">
                    {activeCard.kanji}
                  </div>
                </div>
                <div className="mt-4 text-xs text-slate-400">
                  {activeCard.stroke_count} strokes · Radical {activeCard.radical}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakJapanese(
                      activeCard.readings.kunyomi.kana ||
                        activeCard.readings.onyomi.kana ||
                        activeCard.kanji,
                    );
                  }}
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 touch-manipulation hover:bg-emerald-100"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Pronounce
                </button>
              </div>

              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
                <div className="font-jp text-3xl font-bold text-slate-900">{activeCard.kanji}</div>
                <div className="mt-2 text-lg font-bold text-slate-900">
                  {activeCard.meanings.english}
                </div>
                <div className="font-si mt-0.5 text-base font-semibold text-emerald-800">
                  {activeCard.meanings.sinhala}
                </div>
                <p className="font-si mt-3 text-xs leading-relaxed text-slate-700">
                  {getKanjiBreakdown(activeCard).story_si}
                </p>
                <div className="mt-3 text-xs text-slate-600">
                  On: <span className="font-jp font-semibold">{activeCard.readings.onyomi.kana || '—'}</span>{' '}
                  · Kun: <span className="font-jp font-semibold">{activeCard.readings.kunyomi.kana || '—'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => setDetailKanji(activeCard)}
              className="inline-flex items-center gap-1.5 min-h-11 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 touch-manipulation hover:bg-slate-50"
            >
              <PenTool className="h-3.5 w-3.5" /> Stroke Order &amp; Practice
            </button>
            <button
              onClick={() => onToggleReview(activeCard.id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-5 py-2.5 text-sm font-semibold touch-manipulation transition ${
                reviewKanji.includes(activeCard.id)
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" /> Review
            </button>
            <button
              onClick={() => onToggleLearned(activeCard.id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-5 py-2.5 text-sm font-semibold touch-manipulation transition ${
                learnedKanji.includes(activeCard.id)
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Learned
            </button>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              disabled={safeIdx === 0}
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1 min-h-11 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 touch-manipulation disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <button
              disabled={safeIdx >= filtered.length - 1}
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => Math.min(filtered.length - 1, i + 1));
              }}
              className="inline-flex items-center gap-1 min-h-11 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white touch-manipulation disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((k) => {
            const isLearned = learnedKanji.includes(k.id);
            const isReview = reviewKanji.includes(k.id);
            return (
              <div
                key={k.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isLearned
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : isReview
                      ? 'border-amber-200 bg-amber-50/40'
                      : 'border-slate-200 bg-white hover:border-emerald-300'
                }`}
              >
                <button
                  onClick={() => setDetailKanji(k)}
                  className="flex items-start justify-between gap-2 text-left"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="font-jp flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-3xl font-bold text-slate-900 transition hover:bg-emerald-100 hover:text-emerald-800">
                      {k.kanji}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900">
                        {k.meanings.english}
                      </div>
                      <div className="font-si truncate text-xs font-medium text-emerald-700">
                        {k.meanings.sinhala}
                      </div>
                      <div className="mt-1 font-mono-num text-[11px] text-slate-400">
                        L{k.lesson} · {k.stroke_count} str · {k.radical}
                      </div>
                    </div>
                  </div>
                  {(() => {
                    const matched = findMatchedImageForKanji(k.kanji, k.meanings.english, k.meanings.sinhala);
                    if (matched) {
                      return (
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-white p-1"
                          title={matched.label_en}
                        >
                          <img
                            src={getAuditedImageUrl(matched)}
                            alt={matched.label_en}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      );
                    }
                    return <KanjiMnemonicVisual kanji={k} size="sm" />;
                  })()}
                </button>

                <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    onClick={() => setDetailKanji(k)}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-600 touch-manipulation hover:bg-slate-50"
                  >
                    <PenTool className="h-3 w-3" /> Strokes
                  </button>
                  <button
                    onClick={() => onToggleLearned(k.id)}
                    className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-lg border py-2 text-xs font-semibold touch-manipulation transition ${
                      isLearned
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" /> Learned
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* KANJI DETAIL MODAL WITH STROKE ORDER, PRACTICE PAD & SINHALA BREAKDOWN */}
      {detailKanji && detailBreakdown && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-hidden overscroll-none bg-slate-950/70 p-3 touch-none select-none [-webkit-touch-callout:none] sm:items-center sm:p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setDetailKanji(null); }}
          onDoubleClick={(e) => e.preventDefault()}
        >
          <div
            className="relative z-10 my-auto max-h-[94dvh] w-full max-w-2xl overflow-y-auto overflow-x-hidden overscroll-contain rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl touch-pan-y sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-medium text-slate-500">
                  {detailKanji.grade_level} · Lesson {detailKanji.lesson} · {detailKanji.stroke_count} strokes · Radical {detailKanji.radical}
                </div>
                <h2 className="mt-1 flex items-baseline gap-3">
                  <span className="font-jp text-3xl font-bold text-slate-900">
                    {detailKanji.kanji}
                  </span>
                  <span className="text-lg font-bold text-slate-800">
                    {detailKanji.meanings.english}
                  </span>
                </h2>
                <div className="font-si text-sm font-semibold text-emerald-700">
                  {detailKanji.meanings.sinhala}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={(e) => { e.stopPropagation(); setDetailKanji(null); }}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 touch-manipulation hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-2 text-right text-[10px] font-medium text-slate-400">v2026.12.22-zoomfix</div>
            {/* Matched Visual Illustration (Audited Real Irodori Art + Mnemonic Anchor) */}
            <div className="mt-4 space-y-2.5">
              {(() => {
                const matched = findMatchedImageForKanji(
                  detailKanji.kanji,
                  detailKanji.meanings.english,
                  detailKanji.meanings.sinhala,
                );
                if (!matched) return null;
                return (
                  <div className="flex items-center gap-3.5 rounded-xl border border-emerald-200 bg-white p-3">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50 p-1">
                      <img
                        src={getAuditedImageUrl(matched)}
                        alt={matched.label_en}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        Matched Irodori Illustration
                      </div>
                      <div className="font-jp mt-0.5 text-sm font-bold text-slate-900">
                        {matched.label_jp} · {matched.label_en}
                      </div>
                      <div className="font-si text-xs font-medium text-emerald-700">
                        {matched.label_si}
                      </div>
                    </div>
                  </div>
                );
              })()}
              <KanjiMnemonicVisual kanji={detailKanji} size="lg" />
            </div>

            {/* Stroke Order + Practice Canvas */}
            <div className="mt-4">
              <KanjiStrokePad kanji={detailKanji.kanji} />
            </div>

            {/* Component Break-up & Sinhala Memorization Story */}
            <div className="mt-5 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                Kanji Formation Story &amp; Break-up (සිංහලෙන්)
              </div>
              <div className="flex flex-wrap gap-2">
                {detailBreakdown.components.map((comp, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 font-si text-xs font-medium text-slate-700"
                  >
                    {comp}
                  </span>
                ))}
              </div>
              <p className="font-si text-sm leading-relaxed text-slate-800">
                {detailBreakdown.story_si}
              </p>
              <p className="font-si text-xs text-emerald-900">
                <strong>Memory Tip:</strong> {detailBreakdown.memory_tip_si}
              </p>
            </div>

            {/* Readings + Audio */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div>
                  <div className="text-[11px] font-medium text-slate-400">Onyomi (音読み)</div>
                  <div className="font-jp text-sm font-bold text-slate-900">
                    {detailKanji.readings.onyomi.kana || '—'}{' '}
                    <span className="font-normal text-slate-500">
                      {detailKanji.readings.onyomi.romaji}
                    </span>
                  </div>
                </div>
                {detailKanji.readings.onyomi.kana && (
                  <button
                    type="button"
                    aria-label="Play onyomi audio"
                    onClick={(e) => { e.stopPropagation(); speakJapanese(detailKanji.readings.onyomi.kana); }}
                    className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 touch-manipulation hover:bg-emerald-100"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div>
                  <div className="text-[11px] font-medium text-slate-400">Kunyomi (訓読み)</div>
                  <div className="font-jp text-sm font-bold text-slate-900">
                    {detailKanji.readings.kunyomi.kana || '—'}{' '}
                    <span className="font-normal text-slate-500">
                      {detailKanji.readings.kunyomi.romaji}
                    </span>
                  </div>
                </div>
                {detailKanji.readings.kunyomi.kana && (
                  <button
                    type="button"
                    aria-label="Play kunyomi audio"
                    onClick={(e) => { e.stopPropagation(); speakJapanese(detailKanji.readings.kunyomi.kana); }}
                    className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 touch-manipulation hover:bg-emerald-100"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onToggleReview(detailKanji.id); }}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-5 py-2.5 text-sm font-semibold touch-manipulation transition ${
                  reviewKanji.includes(detailKanji.id)
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                {reviewKanji.includes(detailKanji.id) ? 'Marked for Review' : 'Mark Review'}
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onToggleLearned(detailKanji.id); }}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold touch-manipulation transition ${
                  learnedKanji.includes(detailKanji.id)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {learnedKanji.includes(detailKanji.id) ? 'Learned' : 'Mark Learned'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

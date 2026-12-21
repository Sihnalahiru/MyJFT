import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Headphones,
  Repeat,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { AudioTrack, BookId, VocabRecord } from '../types';
import { BOOK_META } from '../utils/format';
import { speakJapanese } from '../utils/speech';
import { getVisualBadge } from '../utils/visualBadge';
import { findMatchedImage, getAuditedImageUrl, resolveMediaUrl } from '../data/imageCatalog';
import vocabBanner from '../assets/images/vocab_study_banner_1797848210558.jpg';

interface VocabularyViewProps {
  vocabulary: VocabRecord[];
  audioTracks: AudioTrack[];
  mastered: string[];
  onToggleMastered: (id: string) => void;
  onOpenSensei: (topic: string, studiedText: string) => void;
}

const PAGE_SIZE = 24;

export const VocabularyView: React.FC<VocabularyViewProps> = ({
  vocabulary,
  audioTracks,
  mastered,
  onToggleMastered,
  onOpenSensei,
}) => {
  const [book, setBook] = useState<'all' | BookId>('starter');
  const [search, setSearch] = useState('');
  const [lessonFilter, setLessonFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'core' | 'kanji' | 'quiz'>('all');
  const [mode, setMode] = useState<'list' | 'flashcard'>('list');
  const [page, setPage] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [lightboxWord, setLightboxWord] = useState<(VocabRecord & { matchedLabelEn?: string; matchedLabelJp?: string }) | null>(null);
  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const [activeAudioLabel, setActiveAudioLabel] = useState<string>('');
  const [mp3Rate, setMp3Rate] = useState(1);
  const [mp3Repeat, setMp3Repeat] = useState(false);
  const inlineAudioRef = useRef<HTMLAudioElement | null>(null);
  const hasJapaneseChars = (text?: string | null) => /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(text || '');

  useEffect(() => {
    if (inlineAudioRef.current) {
      inlineAudioRef.current.playbackRate = mp3Rate;
    }
  }, [mp3Rate, activeAudioUrl]);

  const byBookCounts = useMemo(
    () => ({
      starter: vocabulary.filter((w) => w.book_id === 'starter').length,
      elem1: vocabulary.filter((w) => w.book_id === 'elem1').length,
      elem2: vocabulary.filter((w) => w.book_id === 'elem2').length,
    }),
    [vocabulary],
  );

  const bookWords = useMemo(
    () => (book === 'all' ? vocabulary : vocabulary.filter((w) => w.book_id === book)),
    [vocabulary, book],
  );

  const lessons = useMemo(
    () => [...new Set(bookWords.map((w) => w.lesson))].sort((a, b) => a - b),
    [bookWords],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookWords.filter((w) => {
      if (lessonFilter !== 'all' && w.lesson !== Number(lessonFilter)) return false;
      if (sourceFilter !== 'all' && w.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        w.jp.toLowerCase().includes(q) ||
        w.furigana.toLowerCase().includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.en.toLowerCase().includes(q) ||
        w.si.toLowerCase().includes(q) ||
        w.topic.toLowerCase().includes(q)
      );
    });
  }, [bookWords, lessonFilter, sourceFilter, search]);

  const bookAudioTracks = useMemo(
    () =>
      audioTracks.filter((t) => {
        if (t.type !== 'vocabulary') return false;
        if (book !== 'all' && t.book_id !== book) return false;
        if (lessonFilter !== 'all' && t.lesson !== Number(lessonFilter)) return false;
        return true;
      }),
    [audioTracks, book, lessonFilter],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageSlice = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const safeCardIdx = Math.min(cardIdx, Math.max(0, filtered.length - 1));
  const currentCard = filtered[safeCardIdx];

  const resetFilters = () => {
    setSearch('');
    setLessonFilter('all');
    setSourceFilter('all');
    setPage(0);
    setCardIdx(0);
    setFlipped(false);
  };

  const triggerSenseiReview = () => {
    const sample = filtered
      .slice(0, 12)
      .map((w) => `${w.jp}${w.furigana ? ` (${w.furigana})` : ''} = ${w.si}`)
      .join('\n');
    const topic = `${book === 'all' ? 'All Books (A1–A2)' : BOOK_META[book].short}${
      lessonFilter !== 'all' ? ` · Lesson ${lessonFilter}` : ''
    }`;
    onOpenSensei(`Vocabulary · ${topic}`, sample);
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white">
        <div className="relative h-28 w-full overflow-hidden">
          <img
            src={vocabBanner}
            alt="Japanese everyday life vocabulary items illustration"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/40 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-between gap-2 px-4">
            <div className="text-white">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
                Irodori · 54 Lessons Word Bank
              </div>
              <h1 className="mt-0.5 text-xl font-bold tracking-tight drop-shadow-xs">
                Vocabulary <span className="font-jp font-semibold text-emerald-100">ことば</span>
              </h1>
            </div>
            <button
              onClick={triggerSenseiReview}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-white shadow-xs transition active:scale-95 hover:bg-emerald-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Sensei
            </button>
          </div>
        </div>
      </div>

      {/* Official Irodori Vocabulary Summary Table (A1 + A2 = 54 lessons / 3,633 target) */}
      <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white">
        <div className="flex items-center justify-between bg-emerald-600 px-3.5 py-2.5 text-white">
          <span className="font-si text-xs font-bold">Irodori Vocabulary සාරාංශය (පාඩම් 54)</span>
          <a
            href="https://www.irodori.jpf.go.jp/en/resources.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-100 underline"
          >
            Official PDFs <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2 font-semibold">පොත (Book)</th>
                <th className="px-2 py-2 font-semibold">මට්ටම</th>
                <th className="px-2 py-2 font-semibold">පාඩම්</th>
                <th className="px-2 py-2 text-right font-semibold">නිල ඉලක්කය</th>
                <th className="px-3 py-2 text-right font-semibold text-emerald-700">ඇප් එකේ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-si">
              <tr>
                <td className="px-3 py-2 font-semibold text-slate-800">Book 1: Starter (入門)</td>
                <td className="px-2 py-2 font-mono-num text-slate-600">A1</td>
                <td className="px-2 py-2 text-slate-600">18</td>
                <td className="px-2 py-2 text-right font-mono-num text-slate-600">~1,182</td>
                <td className="px-3 py-2 text-right font-mono-num font-bold text-emerald-700">
                  {byBookCounts.starter}
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold text-slate-800">Book 2: Elementary 1 (初級1)</td>
                <td className="px-2 py-2 font-mono-num text-slate-600">A2</td>
                <td className="px-2 py-2 text-slate-600">18</td>
                <td className="px-2 py-2 text-right font-mono-num text-slate-600" rowSpan={2}>
                  ~2,451
                </td>
                <td className="px-3 py-2 text-right font-mono-num font-bold text-emerald-700">
                  {byBookCounts.elem1}
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold text-slate-800">Book 3: Elementary 2 (初級2)</td>
                <td className="px-2 py-2 font-mono-num text-slate-600">A2</td>
                <td className="px-2 py-2 text-slate-600">18</td>
                <td className="px-3 py-2 text-right font-mono-num font-bold text-emerald-700">
                  {byBookCounts.elem2}
                </td>
              </tr>
              <tr className="bg-emerald-50/70 font-bold">
                <td className="px-3 py-2 text-emerald-950">මුළු එකතුව (Total)</td>
                <td className="px-2 py-2 font-mono-num text-emerald-900">A1+A2</td>
                <td className="px-2 py-2 text-emerald-900">54</td>
                <td className="px-2 py-2 text-right font-mono-num text-emerald-900">3,633</td>
                <td className="px-3 py-2 text-right font-mono-num text-emerald-700">
                  {vocabulary.length}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="border-t border-emerald-100 bg-emerald-50/40 px-3.5 py-2 text-[10px] leading-relaxed text-slate-600 font-si">
          ඇප් එකේ ඇති සත්‍ය වචන <strong className="text-emerald-800">{vocabulary.length}</strong> කට නිවැරදි තේරුමට ගැළපෙන Irodori චිත්‍ර (strictly audited exact matches) හෝ visual badges සහ නිල Irodori Word List MP3 ශ්‍රව්‍ය පට (220 MP3s · 53/54 lessons) සම්බන්ධ කර ඇත.
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
            <div className="font-mono-num text-lg font-bold text-emerald-700">
              {mastered.length} / {vocabulary.length}
            </div>
            <div className="text-[10px] font-medium text-slate-500">Words mastered</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
            <div className="font-mono-num text-lg font-bold text-slate-900">
              {bookAudioTracks.length} MP3
            </div>
            <div className="text-[10px] font-medium text-slate-500">Official audio tracks</div>
          </div>
        </div>

        {/* Book Tabs */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'all', label: `All (${vocabulary.length})` },
              { id: 'starter', label: `Starter (${byBookCounts.starter})` },
              { id: 'elem1', label: `Elem 1 (${byBookCounts.elem1})` },
              { id: 'elem2', label: `Elem 2 (${byBookCounts.elem2})` },
            ] as const
          ).map((b) => (
            <button
              key={b.id}
              onClick={() => {
                setBook(b.id);
                setLessonFilter('all');
                setPage(0);
                setCardIdx(0);
                setFlipped(false);
              }}
              className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                book === b.id
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
              setCardIdx(0);
            }}
            placeholder="Search Japanese, furigana, romaji, Sinhala, English..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* Selects + Mode Toggle */}
        <div className="grid grid-cols-2 gap-2">
          <select
            value={lessonFilter}
            onChange={(e) => {
              setLessonFilter(e.target.value);
              setPage(0);
              setCardIdx(0);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All lessons (1–18)</option>
            {lessons.map((l) => (
              <option key={l} value={l}>
                Lesson {l}
              </option>
            ))}
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value as 'all' | 'core' | 'kanji' | 'quiz');
              setPage(0);
              setCardIdx(0);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All types</option>
            <option value="core">Core Words</option>
            <option value="kanji">Kanji Words</option>
            <option value="quiz">Quiz Phrases</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
            <button
              onClick={() => setMode('list')}
              className={`rounded-lg px-3 py-1 transition ${
                mode === 'list' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500'
              }`}
            >
              Cards
            </button>
            <button
              onClick={() => {
                setMode('flashcard');
                setFlipped(false);
              }}
              className={`rounded-lg px-3 py-1 transition ${
                mode === 'flashcard' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500'
              }`}
            >
              Flashcards
            </button>
          </div>
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      {/* Inline Official Word List MP3 Player */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Headphones className="h-4 w-4 text-emerald-600" />
            Official Word List MP3s ({bookAudioTracks.length})
          </div>
          {activeAudioLabel && (
            <span className="truncate text-[11px] font-medium text-emerald-700">
              {activeAudioLabel.replace('Word List ', '')}
            </span>
          )}
        </div>
        <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
          Each lesson MP3 plays the full official Irodori Word List track. Use <strong className="text-slate-700">Say</strong> on any word for individual Japanese pronunciation.
        </p>
        {activeAudioUrl && (
          <div className="mt-2.5 space-y-2">
            <audio
              ref={inlineAudioRef}
              src={resolveMediaUrl(activeAudioUrl)}
              loop={mp3Repeat}
              controls
              autoPlay
              onPlay={() => {
                if (inlineAudioRef.current) inlineAudioRef.current.playbackRate = mp3Rate;
              }}
              className="w-full"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-slate-500">Speed:</span>
                {[0.75, 1, 1.25].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setMp3Rate(r)}
                    className={`rounded-md border px-2 py-0.5 font-bold transition ${
                      mp3Rate === r
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {r === 1 ? '1.0x' : `${r}x`}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setMp3Repeat((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-bold transition ${
                  mp3Repeat
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <Repeat className="h-3 w-3" /> Repeat {mp3Repeat ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        )}
        {bookAudioTracks.length === 0 ? (
          <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
            No official Word List MP3 is included in the repository for this lesson. Use <strong>Say</strong> for Japanese pronunciation.
          </div>
        ) : (
          <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
            {bookAudioTracks.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setActiveAudioUrl(t.url);
                  setActiveAudioLabel(t.label);
                }}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap ${
                  activeAudioUrl === t.url
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {t.label.replace('Word List ', '')}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No vocabulary words match your filters.
        </div>
      ) : mode === 'flashcard' && currentCard ? (
        <div className="space-y-3">
          <div className="text-center text-xs font-semibold text-slate-500">
            Card <span className="font-mono-num">{safeCardIdx + 1}</span> / {filtered.length}
          </div>
          <button
            onClick={() => setFlipped((f) => !f)}
            className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-3xl border-2 border-emerald-200 bg-white p-6 text-center shadow-xs transition active:scale-[0.99]"
          >
            {!flipped ? (
              <>
                {(() => {
                  const matched = findMatchedImage(currentCard.jp, currentCard.en, currentCard.si);
                  if (matched) {
                    return (
                      <div className="mb-3 flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-emerald-200 bg-white p-2 shadow-xs">
                        <img
                          src={getAuditedImageUrl(matched)}
                          alt={matched.label_en}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </div>
                    );
                  }
                  const badge = getVisualBadge(currentCard.jp, currentCard.en, currentCard.si);
                  return (
                    <div
                      className={`mb-3 flex flex-col items-center justify-center rounded-2xl border px-4 py-2.5 ${badge.bgClass} ${badge.borderClass}`}
                    >
                      <span className="font-jp text-3xl leading-none">{badge.symbol}</span>
                      <span className={`mt-1 text-[10px] font-bold uppercase tracking-wide ${badge.textClass}`}>
                        {badge.label}
                      </span>
                    </div>
                  );
                })()}
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {BOOK_META[currentCard.book_id].short} · L{currentCard.lesson}
                </div>
                <div className="font-jp mt-1 text-2xl font-bold text-slate-900">
                  {currentCard.jp}
                </div>
                {currentCard.furigana && (
                  <div className="font-jp mt-1 text-sm text-emerald-700">
                    {currentCard.furigana}
                  </div>
                )}
                <div className="mt-4 text-[11px] font-medium text-slate-400">
                  Tap card to reveal Sinhala &amp; English
                </div>
              </>
            ) : (
              <>
                <div className="font-jp text-lg font-bold text-slate-700">{currentCard.jp}</div>
                <div className="font-si mt-2 text-2xl font-bold text-emerald-700">
                  {currentCard.si}
                </div>
                <div className="mt-1 text-sm font-medium text-slate-600">{currentCard.en}</div>
                {currentCard.romaji && (
                  <div className="mt-1 text-xs text-slate-400">{currentCard.romaji}</div>
                )}
              </>
            )}
          </button>

          <div className="flex items-center justify-between gap-2">
            <button
              disabled={safeCardIdx === 0}
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>

            <div className="flex gap-2">
              {hasJapaneseChars(currentCard.furigana || currentCard.jp) && (
                <button
                  onClick={() => speakJapanese(currentCard.furigana || currentCard.jp, 0.85)}
                  className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700"
                  title="Pronounce word"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={() => onToggleMastered(currentCard.id)}
                className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold ${
                  mastered.includes(currentCard.id)
                    ? 'bg-emerald-600 text-white'
                    : 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {mastered.includes(currentCard.id) ? 'Mastered' : 'Mark Done'}
              </button>
            </div>

            <button
              disabled={safeCardIdx >= filtered.length - 1}
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => Math.min(filtered.length - 1, i + 1));
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-800">{filtered.length}</strong> words
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-lg border border-slate-200 bg-white p-1.5 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono-num text-[11px] font-semibold">
                {safePage + 1} / {totalPages}
              </span>
              <button
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="rounded-lg border border-slate-200 bg-white p-1.5 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {pageSlice.map((w) => {
              const isDone = mastered.includes(w.id);
              return (
                <div
                  key={w.id}
                  className={`rounded-2xl border p-3 transition ${
                    isDone ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {(() => {
                      const matched = findMatchedImage(w.jp, w.en, w.si);
                      if (matched) {
                        const url = getAuditedImageUrl(matched);
                        return (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxWord({
                                ...w,
                                image_url: url,
                                matchedLabelEn: matched.label_en,
                                matchedLabelJp: matched.label_jp,
                              })
                            }
                            className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-white p-1 transition hover:border-emerald-500"
                            title={`Audited visual: ${matched.label_en}`}
                          >
                            <img
                              src={url}
                              alt={matched.label_en}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          </button>
                        );
                      }
                      const badge = getVisualBadge(w.jp, w.en, w.si);
                      return (
                        <div
                          className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border p-1 text-center ${badge.bgClass} ${badge.borderClass}`}
                          title={badge.label}
                        >
                          <span className="font-jp text-xl leading-none">{badge.symbol}</span>
                          <span
                            className={`mt-1 max-w-full truncate text-[8px] font-bold uppercase tracking-tight ${badge.textClass}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      );
                    })()}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[10px] font-semibold text-slate-400">
                          {BOOK_META[w.book_id].short} · L{w.lesson} · {w.source.toUpperCase()}
                        </span>
                        <button
                          onClick={() => onToggleMastered(w.id)}
                          className={`shrink-0 ${
                            isDone ? 'text-emerald-600' : 'text-slate-300 hover:text-emerald-500'
                          }`}
                          title="Mark mastered"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="font-jp mt-0.5 text-base font-bold leading-snug text-slate-900">
                        {w.jp}
                      </div>
                      {(w.furigana || w.romaji) && (
                        <div className="text-[11px] text-emerald-700">
                          <span className="font-jp">{w.furigana}</span>
                          {w.romaji ? ` · ${w.romaji}` : ''}
                        </div>
                      )}
                      <div className="font-si mt-1 text-xs font-semibold text-emerald-800">
                        {w.si}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500">{w.en}</span>
                        <div className="flex items-center gap-1.5">
                          {hasJapaneseChars(w.furigana || w.jp) && (
                            <button
                              onClick={() => speakJapanese(w.furigana || w.jp, 0.85)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-700"
                              title="Pronounce this exact word"
                            >
                              <Volume2 className="h-3 w-3" /> Say
                            </button>
                          )}
                          {w.audio_url && (
                            <button
                              onClick={() => {
                                setActiveAudioUrl(w.audio_url);
                                setActiveAudioLabel(w.audio_label || `L${w.lesson} Word List Audio`);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-800"
                              title={`Play official Lesson ${w.lesson} Word List MP3`}
                            >
                              <Headphones className="h-3 w-3" /> L{w.lesson} MP3
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {lightboxWord && lightboxWord.image_url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs"
          onClick={() => setLightboxWord(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-jp text-base font-bold text-slate-900">
                {lightboxWord.jp}
              </span>
              <button
                onClick={() => setLightboxWord(null)}
                className="rounded-lg p-1 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={lightboxWord.image_url}
              alt={lightboxWord.matchedLabelEn || lightboxWord.jp}
              referrerPolicy="no-referrer"
              className="mt-3 max-h-[55vh] w-full rounded-2xl border border-slate-100 bg-slate-50 object-contain p-2"
            />
            <div className="font-si mt-3 text-center text-sm font-bold text-emerald-700">
              {lightboxWord.si}
            </div>
            <div className="text-center text-xs text-slate-500">{lightboxWord.en}</div>
            {lightboxWord.matchedLabelEn && (
              <div className="mt-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-1.5 text-center text-[10px] font-semibold text-emerald-800">
                Audited visual: {lightboxWord.matchedLabelJp} · {lightboxWord.matchedLabelEn}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

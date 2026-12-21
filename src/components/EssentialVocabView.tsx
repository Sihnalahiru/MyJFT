import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Layers, List, Search, Volume2 } from 'lucide-react';
import {
  ESSENTIAL_CATEGORIES,
  ESSENTIAL_VOCABULARY,
  type EssentialCategoryId,
} from '../data/essentialVocabulary';
import { speakJapanese } from '../utils/speech';

interface EssentialVocabViewProps {
  mastered: string[];
  onToggleMastered: (id: string) => void;
}

export const EssentialVocabView: React.FC<EssentialVocabViewProps> = ({
  mastered,
  onToggleMastered,
}) => {
  const [category, setCategory] = useState<EssentialCategoryId>('time');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'list' | 'flashcard'>('flashcard');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const masteredSet = useMemo(() => new Set(mastered), [mastered]);
  const totalMastered = ESSENTIAL_VOCABULARY.filter((w) => masteredSet.has(w.id)).length;

  const words = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ESSENTIAL_VOCABULARY.filter((w) => w.category === category).filter(
      (w) =>
        !q ||
        w.jp.includes(q) ||
        w.reading.includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.en.toLowerCase().includes(q) ||
        w.si.includes(search.trim()),
    );
  }, [category, search]);

  const safeIdx = words.length > 0 ? Math.min(cardIdx, words.length - 1) : 0;
  const card = words[safeIdx];

  const pickCategory = (id: EssentialCategoryId) => {
    setCategory(id);
    setCardIdx(0);
    setFlipped(false);
  };

  const stepCard = (delta: number) => {
    if (words.length === 0) return;
    setCardIdx((safeIdx + delta + words.length) % words.length);
    setFlipped(false);
  };

  return (
    <div className="animate-fade-slide space-y-4">
      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Essential Vocabulary</h1>
            <p className="font-si text-[11px] text-slate-600">
              JFT විභාගයට නිතරම එන වචන මාලාව — කාණ්ඩ අනුව
            </p>
          </div>
          <span className="font-mono-num shrink-0 rounded-2xl bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-900">
            {totalMastered}/{ESSENTIAL_VOCABULARY.length}
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-emerald-100">
          <div
            className="progress-bar h-full rounded-full bg-emerald-500"
            style={{
              width: `${ESSENTIAL_VOCABULARY.length ? Math.round((totalMastered / ESSENTIAL_VOCABULARY.length) * 100) : 0}%`,
            }}
          />
        </div>

        <div className="mt-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              name="essential-vocab-search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCardIdx(0);
                setFlipped(false);
              }}
              placeholder="Search words…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-emerald-400"
            />
          </div>
          <button
            type="button"
            onClick={() => setMode(mode === 'list' ? 'flashcard' : 'list')}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-200 bg-white px-2.5 py-2 text-xs font-bold text-emerald-700 transition active:scale-95"
          >
            {mode === 'list' ? <Layers className="h-3.5 w-3.5" /> : <List className="h-3.5 w-3.5" />}
            {mode === 'list' ? 'Flashcards' : 'List'}
          </button>
        </div>
      </section>

      {/* Category chips with live counts */}
      <div className="flex flex-wrap gap-1.5">
        {ESSENTIAL_CATEGORIES.map((cat) => {
          const inCat = ESSENTIAL_VOCABULARY.filter((w) => w.category === cat.id);
          const done = inCat.filter((w) => masteredSet.has(w.id)).length;
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => pickCategory(cat.id)}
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
                {cat.si} · {done}/{inCat.length}
              </span>
            </button>
          );
        })}
      </div>

      {words.length === 0 ? (
        <p className="rounded-3xl border border-slate-200 bg-white p-4 text-center text-sm text-slate-500">
          No words match your search.
        </p>
      ) : mode === 'flashcard' && card ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>
              Card {safeIdx + 1} / {words.length}
            </span>
            <span className={masteredSet.has(card.id) ? 'text-emerald-700' : ''}>
              {masteredSet.has(card.id) ? '✓ Mastered' : 'Tap card to flip'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="mt-3 flex min-h-56 w-full flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-600 px-4 py-6 text-center text-white shadow-xs transition active:scale-[0.99]"
          >
            {!flipped ? (
              <>
                <span className="font-jp text-4xl font-bold">{card.jp}</span>
                <span className="font-jp mt-2 text-base text-emerald-100">{card.reading}</span>
                <span className="mt-1 text-sm text-emerald-100">{card.romaji}</span>
              </>
            ) : (
              <>
                <span className="font-si text-2xl font-bold">{card.si}</span>
                <span className="mt-1 text-sm text-emerald-100">{card.en}</span>
                <span className="font-jp mt-4 text-base font-semibold">{card.exampleJp}</span>
                <span className="font-si mt-1 text-sm text-emerald-50">{card.exampleSi}</span>
              </>
            )}
          </button>

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => stepCard(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-95"
              aria-label="Previous card"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => speakJapanese(card.exampleJp || card.reading, 0.85)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition active:scale-95"
            >
              <Volume2 className="h-4 w-4" /> Listen
            </button>
            <button
              type="button"
              onClick={() => onToggleMastered(card.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition active:scale-95 ${
                masteredSet.has(card.id)
                  ? 'bg-emerald-600 text-white'
                  : 'border border-emerald-300 bg-white text-emerald-700'
              }`}
            >
              <Check className="h-4 w-4" />
              {masteredSet.has(card.id) ? 'Mastered' : 'Know it'}
            </button>
            <button
              type="button"
              onClick={() => stepCard(1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-95"
              aria-label="Next card"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </section>
      ) : (
        <section className="space-y-2">
          {words.map((w) => {
            const done = masteredSet.has(w.id);
            return (
              <div
                key={w.id}
                className={`rounded-3xl border p-3.5 transition ${
                  done ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-jp text-lg font-bold text-slate-900">
                      {w.jp}
                      <span className="ml-2 text-sm font-medium text-slate-500">{w.reading}</span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-400">{w.romaji}</div>
                    <div className="font-si mt-1 text-sm font-semibold text-slate-800">{w.si}</div>
                    <div className="text-[11px] text-slate-500">{w.en}</div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakJapanese(w.exampleJp || w.reading, 0.85)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 transition active:scale-95"
                      aria-label={`Listen to ${w.jp}`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleMastered(w.id)}
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border transition active:scale-95 ${
                        done
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-200 bg-white text-slate-300'
                      }`}
                      aria-label={done ? 'Unmark mastered' : 'Mark mastered'}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2">
                  <div className="font-jp text-sm text-slate-800">{w.exampleJp}</div>
                  <div className="font-si text-[11px] text-slate-500">{w.exampleSi}</div>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};

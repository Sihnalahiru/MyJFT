import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  List,
  Search,
  Shuffle,
  Target,
  Volume2,
  X,
} from 'lucide-react';
import {
  ESSENTIAL_CATEGORIES,
  ESSENTIAL_VOCABULARY,
  type EssentialCategoryId,
} from '../data/essentialVocabulary';
import { speakJapanese } from '../utils/speech';
import { UmiNotesCard } from './UmiNotesCard';
import { UMI_VOCAB } from '../data/umiPaper';
import { shuffleArray } from '../utils/format';
import { CategoryScene } from './CategoryScene';
import { CountersView } from './CountersView';
import { EssentialQuiz } from './EssentialQuiz';
import { ConfettiBurst } from './ConfettiBurst';

interface EssentialVocabViewProps {
  mastered: string[];
  onToggleMastered: (id: string) => void;
  onAnswer?: (quizId: string, selected: string, correct: boolean) => void;
}

type Mode = 'flashcard' | 'quiz' | 'list';

export const EssentialVocabView: React.FC<EssentialVocabViewProps> = ({
  mastered,
  onToggleMastered,
  onAnswer,
}) => {
  const [category, setCategory] = useState<EssentialCategoryId>('time');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<Mode>('flashcard');
  const [deckOrder, setDeckOrder] = useState<string[] | null>(null);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownThisRound, setKnownThisRound] = useState<Set<string>>(new Set());
  const [burst, setBurst] = useState(0);
  const [deckDone, setDeckDone] = useState(false);

  const masteredSet = useMemo(() => new Set(mastered), [mastered]);
  const totalMastered = ESSENTIAL_VOCABULARY.filter((w) => masteredSet.has(w.id)).length;
  const activeCat = ESSENTIAL_CATEGORIES.find((c) => c.id === category);

  const words = useMemo(() => {
    const q = search.trim().toLowerCase();
    const inCat = ESSENTIAL_VOCABULARY.filter((w) => w.category === category).filter(
      (w) =>
        !q ||
        w.jp.includes(q) ||
        w.reading.includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.en.toLowerCase().includes(q) ||
        w.si.includes(search.trim()),
    );
    if (!deckOrder) return inCat;
    const byId = new Map(inCat.map((w) => [w.id, w]));
    const ordered = deckOrder.map((id) => byId.get(id)).filter((w): w is NonNullable<typeof w> => Boolean(w));
    return ordered.length === inCat.length ? ordered : inCat;
  }, [category, search, deckOrder]);

  const safeIdx = words.length > 0 ? Math.min(cardIdx, words.length - 1) : 0;
  const card = words[safeIdx];

  const pickCategory = (id: EssentialCategoryId) => {
    setCategory(id);
    setCardIdx(0);
    setFlipped(false);
    setDeckOrder(null);
    setKnownThisRound(new Set());
    setDeckDone(false);
  };

  const stepCard = (delta: number) => {
    if (words.length === 0) return;
    setCardIdx((safeIdx + delta + words.length) % words.length);
    setFlipped(false);
  };

  const shuffleDeck = () => {
    setDeckOrder(shuffleArray(words.map((w) => w.id)));
    setCardIdx(0);
    setFlipped(false);
    setDeckDone(false);
  };

  const advanceAfterMark = () => {
    if (safeIdx + 1 >= words.length) {
      setDeckDone(true);
      setBurst((b) => b + 1);
    } else {
      setCardIdx(safeIdx + 1);
      setFlipped(false);
    }
  };

  const markKnow = () => {
    if (!card) return;
    if (!masteredSet.has(card.id)) onToggleMastered(card.id);
    setKnownThisRound((s) => new Set(s).add(card.id));
    setBurst((b) => b + 1);
    advanceAfterMark();
  };

  const markDontKnow = () => {
    if (!card) return;
    // Keep it in the deck: move this card to the end so it comes back.
    const ids = words.map((w) => w.id);
    const rest = ids.filter((id) => id !== card.id);
    setDeckOrder([...rest, card.id]);
    setFlipped(false);
    if (safeIdx + 1 >= words.length) setCardIdx(0);
  };

  const modeTabs: Array<{ id: Mode; label: string; icon: React.ReactNode }> = [
    { id: 'flashcard', label: 'Flashcards', icon: <Layers className="h-4 w-4" /> },
    { id: 'quiz', label: 'Quiz', icon: <Target className="h-4 w-4" /> },
    { id: 'list', label: 'List', icon: <List className="h-4 w-4" /> },
  ];

  return (
    <div className="animate-fade-slide space-y-4">
      <UmiNotesCard sessionLabel="1 වන සැසිය: වචන මාලාව" notes={UMI_VOCAB} />
      {/* Animated category illustration */}
      <div key={category} className="animate-fade-slide">
        <CategoryScene category={category} />
      </div>

      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              {activeCat?.emoji} Essential Vocabulary
            </h1>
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

        {/* Mode tabs */}
        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-emerald-100/70 p-1.5">
          {modeTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMode(t.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition active:scale-[0.97] ${
                mode === t.id ? 'bg-emerald-600 text-white shadow-xs' : 'text-emerald-900 hover:bg-white/70'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {mode !== 'quiz' && (
          <div className="relative mt-3">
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
                setDeckOrder(null);
                setDeckDone(false);
              }}
              placeholder="Search words…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-emerald-400"
            />
          </div>
        )}
      </section>

      {/* Category chips with live counts + animated emoji */}
      <div className="flex flex-wrap gap-1.5">
        {ESSENTIAL_CATEGORIES.map((cat, i) => {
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
                <span
                  className={`mr-1 inline-block ${active ? 'anim-wiggle' : 'anim-bounce-soft'}`}
                  style={{ animationDelay: `${i * 0.16}s` }}
                >
                  {cat.emoji}
                </span>
                {cat.title}
              </span>
              <span className={`font-si block text-[10px] ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                {cat.si} · {done}/{inCat.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Counters get the full counter-types explorer above the word practice */}
      {category === 'counters' && mode !== 'quiz' && <CountersView />}

      {mode === 'quiz' ? (
        <EssentialQuiz key={category} category={category} onAnswer={onAnswer} />
      ) : words.length === 0 ? (
        <p className="rounded-3xl border border-slate-200 bg-white p-4 text-center text-sm text-slate-500">
          No words match your search.
        </p>
      ) : mode === 'flashcard' && card ? (
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-4">
          {burst > 0 && <ConfettiBurst key={burst} pieces={deckDone ? 38 : 16} />}
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>
              Card {safeIdx + 1} / {words.length} · ✓ {knownThisRound.size} known
            </span>
            <span className={masteredSet.has(card.id) ? 'text-emerald-700' : ''}>
              {masteredSet.has(card.id) ? '✓ Mastered' : 'Tap card to flip'}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="progress-bar h-full rounded-full bg-emerald-500"
              style={{ width: `${Math.round(((safeIdx + 1) / words.length) * 100)}%` }}
            />
          </div>

          {deckDone ? (
            <div className="anim-pop py-8 text-center">
              <div className="anim-bounce-soft text-6xl">🎉</div>
              <h2 className="font-si mt-2 text-lg font-bold text-slate-900">Deck එක ඉවරයි!</h2>
              <p className="font-si mt-1 text-sm text-slate-600">
                මේ වටේ වචන {knownThisRound.size}ක් දන්නවා කියලා mark කළා.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeckDone(false);
                    setCardIdx(0);
                    setFlipped(false);
                    setKnownThisRound(new Set());
                  }}
                  className="rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 transition active:scale-95"
                >
                  Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setKnownThisRound(new Set());
                    shuffleDeck();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition active:scale-95"
                >
                  <Shuffle className="h-4 w-4" /> Shuffle &amp; again
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 3D flip flashcard */}
              <div className="flashcard-scene mt-3" key={card.id}>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="anim-card-in block w-full text-left"
                  aria-label="Flip card"
                >
                  <span className={`flashcard-inner relative block min-h-60 ${flipped ? 'is-flipped' : ''}`}>
                    {/* Front */}
                    <span className="flashcard-face absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-600 px-4 py-6 text-center text-white shadow-xs">
                      <span className="anim-float text-4xl">{activeCat?.emoji}</span>
                      <span className="font-jp mt-2 text-5xl font-bold">{card.jp}</span>
                      <span className="font-jp mt-2 text-lg text-emerald-100">{card.reading}</span>
                      <span className="mt-1 text-sm text-emerald-100">{card.romaji}</span>
                      <span className="font-si mt-4 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold">
                        තේරුම බලන්න tap කරන්න 👆
                      </span>
                    </span>
                    {/* Back */}
                    <span className="flashcard-face flashcard-back absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-700 px-4 py-6 text-center text-white shadow-xs">
                      <span className="font-si text-3xl font-bold">{card.si}</span>
                      <span className="mt-1 text-sm text-emerald-100">{card.en}</span>
                      <span className="font-jp mt-5 rounded-2xl bg-white/15 px-4 py-2.5 text-lg font-semibold">
                        {card.exampleJp}
                      </span>
                      <span className="font-si mt-2 text-sm text-emerald-50">{card.exampleSi}</span>
                    </span>
                  </span>
                </button>
              </div>

              {/* Know / Don't know */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={markDontKnow}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-rose-300 bg-rose-50 py-3.5 text-sm font-bold text-rose-700 transition active:scale-[0.97]"
                >
                  <X className="h-5 w-5" /> Don't know
                </button>
                <button
                  type="button"
                  onClick={markKnow}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-xs transition active:scale-[0.97]"
                >
                  <Check className="h-5 w-5" /> Know it
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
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
                  onClick={shuffleDeck}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition active:scale-95"
                >
                  <Shuffle className="h-4 w-4" /> Shuffle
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
                  onClick={() => stepCard(1)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-95"
                  aria-label="Next card"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="space-y-2">
          {words.map((w, i) => {
            const done = masteredSet.has(w.id);
            return (
              <div
                key={w.id}
                className={`animate-fade-slide rounded-3xl border p-3.5 transition ${
                  done ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-white'
                }`}
                style={{ animationDelay: `${Math.min(i, 10) * 0.04}s` }}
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

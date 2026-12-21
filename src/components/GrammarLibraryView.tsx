import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Headphones,
  Image as ImageIcon,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { AudioTrack, BookId, GrammarImage, GrammarPdf } from '../types';
import { GRAMMAR_NOTES } from '../data/grammarNotes';
import { JAPANESE_PARTICLES, OFFICIAL_IRODORI_RESOURCES } from '../data/particlesAndPhrases';
import { BOOK_META, formatFileSize } from '../utils/format';
import { speakJapanese } from '../utils/speech';

interface GrammarLibraryViewProps {
  images: GrammarImage[];
  pdfs: GrammarPdf[];
  audioTracks: AudioTrack[];
  onOpenSensei: (topic: string, studiedText: string) => void;
}

const PAGE_SIZE = 24;

export const GrammarLibraryView: React.FC<GrammarLibraryViewProps> = ({
  images,
  pdfs,
  audioTracks,
  onOpenSensei,
}) => {
  const [subTab, setSubTab] = useState<'notes' | 'particles' | 'visuals' | 'pdfs' | 'official'>('notes');
  const [bookFilter, setBookFilter] = useState<BookId>('starter');
  const [page, setPage] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activePdf, setActivePdf] = useState<GrammarPdf | null>(null);
  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const [activeAudioLabel, setActiveAudioLabel] = useState('');

  const bookNotes = useMemo(
    () => GRAMMAR_NOTES.filter((n) => n.book_id === bookFilter),
    [bookFilter],
  );

  const filteredImages = useMemo(
    () => images.filter((img) => img.book_id === bookFilter),
    [images, bookFilter],
  );

  const totalPages = Math.max(1, Math.ceil(filteredImages.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const slice = filteredImages.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const lightboxImg = lightboxIdx !== null ? filteredImages[lightboxIdx] : null;

  // Map sequential textbook illustrations from assets/Book_{1,2,3}_Grammar_images to each lesson
  const getLessonImages = (bookId: BookId, lesson: number): Array<{ img: GrammarImage; globalIdx: number }> => {
    const bookImgs = images
      .filter((img) => img.book_id === bookId)
      .sort((a, b) => a.index - b.index);
    if (bookImgs.length === 0) return [];
    const totalLessons = 18;
    const perLesson = bookImgs.length / totalLessons;
    const start = Math.min(bookImgs.length - 1, Math.max(0, Math.floor((lesson - 1) * perLesson)));
    const end = Math.min(bookImgs.length, Math.max(start + 1, start + 5));
    return bookImgs.slice(start, end).map((img, i) => ({ img, globalIdx: start + i }));
  };

  // Pick a context-accurate real textbook illustration for a specific conversation example sentence
  const pickExampleImage = (
    text: string,
    defaultBook: BookId,
    defaultLesson: number,
    exIdx: number,
  ): { img: GrammarImage; globalIdx: number } | null => {
    const t = text.toLowerCase();
    let book: BookId = defaultBook;
    let lesson = defaultLesson;

    if (t.includes('スリランカ') || t.includes('名前') || t.includes('学生') || t.includes('会社員') || t.includes('エンジニア')) {
      book = 'starter'; lesson = 1;
    } else if (t.includes('鍵') || t.includes('かばん') || t.includes('紙') || t.includes('本') || t.includes('傘')) {
      book = 'starter'; lesson = 2;
    } else if (t.includes('トイレ') || t.includes('エレベーター') || t.includes('受付') || t.includes('会議室') || t.includes('階')) {
      book = 'starter'; lesson = 3;
    } else if (t.includes('起き') || t.includes('寝') || t.includes('朝') || t.includes('洗濯') || t.includes('働')) {
      book = 'starter'; lesson = 4;
    } else if (t.includes('食べ') || t.includes('飲み') || t.includes('ラーメン') || t.includes('カレー') || t.includes('お茶') || t.includes('コーヒー') || t.includes('ケーキ')) {
      book = 'starter'; lesson = 6;
    } else if (t.includes('部屋') || t.includes('ベッド') || t.includes('机') || t.includes('公園') || t.includes('猫')) {
      book = 'starter'; lesson = 7;
    } else if (t.includes('町') || t.includes('京都') || t.includes('東京') || t.includes('便利') || t.includes('静か')) {
      book = 'starter'; lesson = 8;
    } else if (t.includes('円') || t.includes('いくら') || t.includes('レシート') || t.includes('買い') || t.includes('スーパー')) {
      book = 'starter'; lesson = 11;
    } else if (t.includes('天気') || t.includes('雨') || t.includes('寒い') || t.includes('暑') || t.includes('晴れ') || t.includes('台風')) {
      book = 'starter'; lesson = 13;
    } else if (t.includes('電車') || t.includes('バス') || t.includes('駅') || t.includes('車') || t.includes('運転') || t.includes('道')) {
      book = 'elem1'; lesson = 3;
    } else if (t.includes('薬') || t.includes('痛') || t.includes('熱') || t.includes('病院') || t.includes('健康') || t.includes('アレルギー')) {
      book = 'elem1'; lesson = 5;
    } else if (t.includes('映画') || t.includes('音楽') || t.includes('趣味') || t.includes('スポーツ') || t.includes('サッカー')) {
      book = 'elem1'; lesson = 1;
    } else if (t.includes('地震') || t.includes('場合') || t.includes('中止')) {
      book = 'elem2'; lesson = 4;
    } else if (t.includes('プレゼント') || t.includes('誕生日') || t.includes('お土産') || t.includes('もら')) {
      book = 'elem2'; lesson = 13;
    }

    const bookImgs = images
      .filter((img) => img.book_id === book)
      .sort((a, b) => a.index - b.index);
    if (bookImgs.length === 0) return null;
    const base = Math.floor(((Math.max(1, Math.min(18, lesson)) - 1) / 18) * bookImgs.length);
    const globalIdx = (base + exIdx) % bookImgs.length;
    return { img: bookImgs[globalIdx], globalIdx };
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Irodori · Structured Grammar Notes &amp; Media
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Grammar <span className="font-jp font-semibold text-slate-700">文法</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {GRAMMAR_NOTES.length} pattern notes in Sinhala &amp; Japanese · {images.length} visual cards · {pdfs.length} worksheet PDFs
        </p>
      </div>

      {/* Mode Switcher — horizontal mobile scrollable */}
      <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            onClick={() => setSubTab('notes')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
              subTab === 'notes'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> Patterns ({GRAMMAR_NOTES.length})
          </button>
          <button
            onClick={() => setSubTab('particles')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
              subTab === 'particles'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Particles ({JAPANESE_PARTICLES.length})
          </button>
          <button
            onClick={() => setSubTab('visuals')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
              subTab === 'visuals'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" /> Photos ({images.length})
          </button>
          <button
            onClick={() => setSubTab('pdfs')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
              subTab === 'pdfs'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Download className="h-3.5 w-3.5" /> PDFs ({pdfs.length})
          </button>
          <button
            onClick={() => setSubTab('official')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
              subTab === 'official'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ExternalLink className="h-3.5 w-3.5" /> Official Site
          </button>
        </div>

        {(subTab === 'notes' || subTab === 'visuals') && (
          <div className="flex gap-1.5">
            {(['starter', 'elem1', 'elem2'] as BookId[]).map((b) => (
              <button
                key={b}
                onClick={() => {
                  setBookFilter(b);
                  setPage(0);
                  setLightboxIdx(null);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  bookFilter === b
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {BOOK_META[b].short}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Inline MP3 player bar when playing a grammar track */}
      {activeAudioUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
            <span className="inline-flex items-center gap-1.5">
              <Headphones className="h-4 w-4" />
              {activeAudioLabel}
            </span>
            <button onClick={() => setActiveAudioUrl(null)} className="hover:text-emerald-700">
              <X className="h-4 w-4" />
            </button>
          </div>
          <audio src={activeAudioUrl} controls autoPlay className="mt-2 w-full" />
        </div>
      )}

      {/* TAB 1: STRUCTURED GRAMMAR PATTERN NOTES */}
      {subTab === 'notes' && (
        <div className="space-y-4">
          {bookNotes.map((note) => {
            const matchedAudio = note.audio_prefix
              ? audioTracks.filter((t) => t.filename.startsWith(note.audio_prefix!))
              : [];
            const matchedImages = getLessonImages(note.book_id, note.lesson);
            return (
              <article
                key={note.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-medium text-slate-500">
                    {BOOK_META[note.book_id].short} · Lesson {note.lesson} · {note.title_en}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() =>
                        onOpenSensei(
                          `Grammar: ${note.pattern}`,
                          `${note.structure}\n${note.explanation_si}\nExamples:\n${note.examples.map((e) => `${e.jp} = ${e.si}`).join('\n')}`,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      <Sparkles className="h-3 w-3" /> Sensei
                    </button>
                    <button
                      onClick={() => speakJapanese(note.examples[0]?.jp || note.pattern, 0.85)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Speak
                    </button>
                  </div>
                </div>

                <h2 className="font-jp mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
                  {note.pattern}
                </h2>
                <div className="mt-0.5 text-xs font-medium text-slate-500">{note.romaji}</div>
                <div className="font-si mt-1 text-sm font-semibold text-emerald-700">
                  {note.title_si}
                </div>

                {/* Structure Formula */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Structure Formula
                  </span>
                  <div className="font-jp font-si mt-1 font-semibold text-slate-900">
                    {note.structure}
                  </div>
                </div>

                {/* Explanation in Sinhala */}
                <p className="font-si mt-4 text-sm leading-relaxed text-slate-700">
                  {note.explanation_si}
                </p>

                {/* Tip */}
                <div className="font-si mt-3 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-2.5 text-xs leading-relaxed text-amber-950">
                  <strong>Exam Tip:</strong> {note.tip_si}
                </div>

                {/* Examples (5 illustrated conversation cards per pattern) */}
                <div className="mt-4 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-500">
                    Conversation Examples ({note.examples.length})
                  </div>
                  {note.examples.map((ex, idx) => {
                    const exImg = pickExampleImage(ex.jp, note.book_id, note.lesson, idx);
                    return (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                      >
                        {exImg && (
                          <button
                            onClick={() => {
                              setBookFilter(exImg.img.book_id);
                              setLightboxIdx(exImg.globalIdx);
                            }}
                            className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5"
                            title="Tap to enlarge illustration"
                          >
                            <img
                              src={exImg.img.url}
                              alt={`Example ${idx + 1} illustration`}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          </button>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-jp text-xs font-bold leading-snug text-slate-900">
                            {ex.jp}
                          </div>
                          <div className="text-[11px] text-slate-500">{ex.romaji}</div>
                          <div className="font-si mt-0.5 text-[11px] font-medium text-emerald-700">
                            {ex.si}
                          </div>
                        </div>
                        <button
                          onClick={() => speakJapanese(ex.jp, 0.85)}
                          title="Listen example"
                          className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-emerald-700"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Mapped Textbook Grammar Photos */}
                {matchedImages.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <ImageIcon className="h-3.5 w-3.5" /> Lesson Illustrations ({matchedImages.length} photos)
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {matchedImages.map(({ img, globalIdx }) => (
                        <button
                          key={`${img.book_id}_${img.filename}`}
                          onClick={() => {
                            setBookFilter(img.book_id);
                            setLightboxIdx(globalIdx);
                          }}
                          className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-emerald-400"
                        >
                          <div className="aspect-[4/3] overflow-hidden bg-slate-50 p-1">
                            <img
                              src={img.url}
                              alt={`${BOOK_META[note.book_id].short} L${note.lesson} illustration ${img.filename}`}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain transition group-hover:scale-105"
                            />
                          </div>
                          <div className="border-t border-slate-100 py-1 text-center font-mono-num text-[10px] font-medium text-slate-400">
                            Card #{img.filename.replace(/\.[^.]+$/, '')}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Linked official MP3 tracks */}
                {matchedAudio.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Headphones className="h-3.5 w-3.5" /> Official Grammar Audio (MP3)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {matchedAudio.map((track) => (
                        <button
                          key={track.id}
                          onClick={() => {
                            setActiveAudioUrl(track.url);
                            setActiveAudioLabel(track.label);
                          }}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            activeAudioUrl === track.url
                              ? 'border-emerald-500 bg-emerald-600 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          {track.label.replace('Grammar ', '')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* TAB: JAPANESE PARTICLES MASTER GUIDE */}
      {subTab === 'particles' && (
        <div className="space-y-3">
          {JAPANESE_PARTICLES.map((p) => (
            <article key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="font-jp flex h-12 min-w-12 items-center justify-center rounded-2xl bg-emerald-600 px-2 text-xl font-bold text-white">
                    {p.particle}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-emerald-700">
                      {p.reading} · {p.level}
                    </div>
                    <div className="text-sm font-bold text-slate-900">{p.role_en}</div>
                    <div className="font-si text-xs font-medium text-slate-600">{p.role_si}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      onOpenSensei(
                        `Particle: ${p.particle} (${p.reading})`,
                        `${p.role_si}\n${p.usage_si}\nMistake: ${p.mistake_si}\nExamples:\n${p.examples.map((e) => `${e.jp} = ${e.si}`).join('\n')}`,
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-2 text-[11px] font-bold text-white"
                  >
                    <Sparkles className="h-3 w-3" /> Sensei
                  </button>
                  <button
                    onClick={() => speakJapanese(p.examples[0]?.jp || p.particle, 0.85)}
                    className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="font-si mt-3 text-sm leading-relaxed text-slate-700">{p.usage_si}</p>
              <div className="font-si mt-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
                <strong>Common Mistake:</strong> {p.mistake_si}
              </div>
              <div className="mt-3 space-y-2">
                <div className="text-[11px] font-semibold text-slate-500">
                  Conversation Examples ({p.examples.length})
                </div>
                {p.examples.map((ex, idx) => {
                  const defaultBk: BookId = p.level.includes('Elementary 2')
                    ? 'elem2'
                    : p.level.includes('Elementary 1')
                      ? 'elem1'
                      : 'starter';
                  const exImg = pickExampleImage(ex.jp, defaultBk, idx + 1, idx);
                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-2.5"
                    >
                      {exImg && (
                        <button
                          onClick={() => {
                            setBookFilter(exImg.img.book_id);
                            setLightboxIdx(exImg.globalIdx);
                          }}
                          className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5"
                          title="Tap to enlarge illustration"
                        >
                          <img
                            src={exImg.img.url}
                            alt={`Particle ${p.particle} example ${idx + 1}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                          />
                        </button>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-jp text-xs font-bold leading-snug text-slate-900">
                          {ex.jp}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {ex.romaji} · {ex.en}
                        </div>
                        <div className="font-si text-[11px] font-medium text-emerald-700">
                          {ex.si}
                        </div>
                      </div>
                      <button
                        onClick={() => speakJapanese(ex.jp, 0.85)}
                        className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-emerald-700"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB: OFFICIAL IRODORI.JPF.GO.JP RESOURCES MAP */}
      {subTab === 'official' && (
        <div className="space-y-3">
          {OFFICIAL_IRODORI_RESOURCES.map((res) => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-400"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                  {res.category} · {res.level}
                </div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">{res.title}</div>
                <p className="font-si mt-1 text-xs leading-relaxed text-slate-600">{res.desc_si}</p>
              </div>
              <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
            </a>
          ))}
        </div>
      )}

      {/* TAB 2: VISUAL CARDS (489 PNG/JPGs) */}
      {subTab === 'visuals' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 pb-4 text-xs font-semibold text-slate-600">
            <span>
              {BOOK_META[bookFilter].label} · {filteredImages.length} visual cards
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono-num">
                {safePage + 1} / {totalPages}
              </span>
              <button
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {slice.map((img, i) => {
              const globalIdx = safePage * PAGE_SIZE + i;
              return (
                <button
                  key={`${img.book_id}_${img.filename}`}
                  onClick={() => setLightboxIdx(globalIdx)}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-emerald-400"
                >
                  <div className="aspect-square overflow-hidden bg-white">
                    <img
                      src={img.url}
                      alt={`${BOOK_META[img.book_id].short} grammar card ${img.filename}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain p-1 transition group-hover:scale-105"
                    />
                  </div>
                  <div className="border-t border-slate-100 py-1 text-center font-mono-num text-[11px] font-medium text-slate-500">
                    #{img.filename.replace(/\.[^.]+$/, '')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: PDF WORKSHEETS */}
      {subTab === 'pdfs' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {pdfs.map((pdf) => (
              <div
                key={pdf.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="text-xs font-medium text-slate-400">
                    {formatFileSize(pdf.size_bytes)} · PDF Document
                  </div>
                  <div className="mt-1 text-base font-bold text-slate-900">{pdf.title}</div>
                  <div className="mt-1 text-xs text-slate-500">{pdf.subtitle}</div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setActivePdf(activePdf?.id === pdf.id ? null : pdf)}
                    className="flex-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    {activePdf?.id === pdf.id ? 'Hide Preview' : 'Preview PDF'}
                  </button>
                  <a
                    href={pdf.url}
                    download={pdf.filename}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                  <a
                    href={pdf.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {activePdf && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white">
                <span>{activePdf.title}</span>
                <button onClick={() => setActivePdf(null)}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <iframe src={activePdf.url} title={activePdf.title} className="h-[560px] w-full bg-white" />
            </div>
          )}
        </div>
      )}

      {/* Lightbox */}
      {lightboxImg && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative flex max-h-[90vh] max-w-4xl flex-col items-center rounded-2xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between gap-4">
              <span className="text-sm font-bold text-slate-900">
                {BOOK_META[lightboxImg.book_id].label} · {lightboxImg.filename}
              </span>
              <button
                onClick={() => setLightboxIdx(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={lightboxImg.url}
              alt={lightboxImg.filename}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] w-auto rounded-lg object-contain"
            />
            <div className="mt-4 flex items-center gap-4">
              <button
                disabled={lightboxIdx === 0}
                onClick={() => setLightboxIdx((i) => (i !== null ? Math.max(0, i - 1) : null))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <span className="font-mono-num text-xs text-slate-500">
                {lightboxIdx + 1} / {filteredImages.length}
              </span>
              <button
                disabled={lightboxIdx >= filteredImages.length - 1}
                onClick={() =>
                  setLightboxIdx((i) =>
                    i !== null ? Math.min(filteredImages.length - 1, i + 1) : null,
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

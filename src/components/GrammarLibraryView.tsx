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
import { getVisualBadge } from '../utils/visualBadge';
import {
  AUDITED_IMAGES,
  findMatchedImage,
  findMatchedImagesForTopic,
  getAuditedImageUrl,
  resolveMediaUrl,
} from '../data/imageCatalog';
import grammarBanner from '../assets/images/grammar_dialogue_banner_1797848213969.jpg';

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
  const [auditedPreview, setAuditedPreview] = useState<{ url: string; jp: string; en: string; si: string } | null>(null);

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

  const bookPhotoCount = useMemo(
    () => images.filter((img) => img.book_id === bookFilter).length,
    [images, bookFilter],
  );

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white">
        <div className="relative h-28 w-full overflow-hidden">
          <img
            src={grammarBanner}
            alt="Friends practicing Japanese conversation at a cafe"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-4 text-white">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
              Irodori · Structured Grammar &amp; Conversations
            </div>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight drop-shadow-xs">
              Grammar <span className="font-jp font-semibold text-emerald-100">文法</span>
            </h1>
            <p className="mt-0.5 text-[11px] text-emerald-50/90">
              {GRAMMAR_NOTES.length} patterns · {JAPANESE_PARTICLES.length} particles · {AUDITED_IMAGES.length} audited visuals
            </p>
          </div>
        </div>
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
          <audio src={resolveMediaUrl(activeAudioUrl)} controls autoPlay className="mt-2 w-full" />
        </div>
      )}

      {/* TAB 1: STRUCTURED GRAMMAR PATTERN NOTES */}
      {subTab === 'notes' && (
        <div className="space-y-4">
          {bookNotes.map((note) => {
            // Strict exact lesson match (append "_" so L1 never matches L10–L18)
            const matchedAudio = note.audio_prefix
              ? audioTracks.filter((t) =>
                  t.filename.toLowerCase().startsWith(`${note.audio_prefix!.toLowerCase()}_`),
                )
              : [];
            const noteVisuals = findMatchedImagesForTopic(
              [
                note.pattern,
                note.title_en,
                note.title_si,
                ...note.examples.map((e) => `${e.jp} ${e.si}`),
              ],
              3,
            );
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
                    const matchedEx = findMatchedImage(ex.jp, '', ex.si);
                    const badge = getVisualBadge(ex.jp, '', ex.si);
                    return (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                      >
                        {matchedEx ? (
                          <button
                            type="button"
                            onClick={() =>
                              setAuditedPreview({
                                url: getAuditedImageUrl(matchedEx),
                                jp: matchedEx.label_jp,
                                en: matchedEx.label_en,
                                si: matchedEx.label_si,
                              })
                            }
                            className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-white p-0.5 transition hover:border-emerald-500"
                            title={matchedEx.label_en}
                          >
                            <img
                              src={getAuditedImageUrl(matchedEx)}
                              alt={matchedEx.label_en}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          </button>
                        ) : (
                          <div
                            className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border text-center ${badge.bgClass} ${badge.borderClass}`}
                            title={badge.label}
                          >
                            <span className="font-jp text-lg leading-none">{badge.symbol}</span>
                            <span
                              className={`mt-0.5 max-w-full truncate px-0.5 text-[7px] font-bold uppercase tracking-tight ${badge.textClass}`}
                            >
                              {badge.label}
                            </span>
                          </div>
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

                {/* Visually Audited Scene Illustrations Matching This Lesson */}
                {noteVisuals.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <ImageIcon className="h-3.5 w-3.5 text-emerald-600" />
                        Matched Lesson Visuals ({noteVisuals.length})
                      </span>
                      {bookPhotoCount > 0 && (
                        <button
                          onClick={() => {
                            setBookFilter(note.book_id);
                            setPage(0);
                            setLightboxIdx(null);
                            setSubTab('visuals');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-[11px] font-semibold text-emerald-700"
                        >
                          All {bookPhotoCount} cards
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {noteVisuals.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            setAuditedPreview({
                              url: getAuditedImageUrl(v),
                              jp: v.label_jp,
                              en: v.label_en,
                              si: v.label_si,
                            })
                          }
                          className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left transition hover:border-emerald-400"
                        >
                          <div className="aspect-square bg-white p-1">
                            <img
                              src={getAuditedImageUrl(v)}
                              alt={v.label_en}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="truncate border-t border-slate-100 px-1.5 py-1 text-center font-jp text-[9px] font-semibold text-slate-700">
                            {v.label_jp}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Linked official MP3 tracks */}
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <Headphones className="h-3.5 w-3.5" /> Official Grammar Audio (MP3)
                  </div>
                  {matchedAudio.length > 0 ? (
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
                  ) : (
                    <div className="text-[11px] text-slate-500">
                      No separate MP3 file in repo for {BOOK_META[note.book_id].short} L{note.lesson} — use <strong>Speak</strong> on each example above for Japanese pronunciation.
                    </div>
                  )}
                </div>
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
                  const matchedEx = findMatchedImage(ex.jp, ex.en, ex.si);
                  const badge = getVisualBadge(ex.jp, ex.en, ex.si);
                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-2.5"
                    >
                      {matchedEx ? (
                        <button
                          type="button"
                          onClick={() =>
                            setAuditedPreview({
                              url: getAuditedImageUrl(matchedEx),
                              jp: matchedEx.label_jp,
                              en: matchedEx.label_en,
                              si: matchedEx.label_si,
                            })
                          }
                          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-white p-0.5 transition hover:border-emerald-500"
                          title={matchedEx.label_en}
                        >
                          <img
                            src={getAuditedImageUrl(matchedEx)}
                            alt={matchedEx.label_en}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                          />
                        </button>
                      ) : (
                        <div
                          className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border text-center ${badge.bgClass} ${badge.borderClass}`}
                          title={badge.label}
                        >
                          <span className="font-jp text-lg leading-none">{badge.symbol}</span>
                          <span
                            className={`mt-0.5 max-w-full truncate px-0.5 text-[7px] font-bold uppercase tracking-tight ${badge.textClass}`}
                          >
                            {badge.label}
                          </span>
                        </div>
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
              const bookFolder = img.book_id === 'elem1' ? 'book2' : img.book_id === 'elem2' ? 'book3' : 'book1';
              const audited = AUDITED_IMAGES.find((a) => a.book === bookFolder && a.file === img.filename);
              return (
                <button
                  key={`${img.book_id}_${img.filename}`}
                  onClick={() => setLightboxIdx(globalIdx)}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-emerald-400"
                >
                  <div className="aspect-square overflow-hidden bg-white">
                    <img
                      src={resolveMediaUrl(img.url)}
                      alt={audited ? audited.label_en : `${BOOK_META[img.book_id].short} card ${img.filename}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain p-1 transition group-hover:scale-105"
                    />
                  </div>
                  <div className="border-t border-slate-100 px-1.5 py-1 text-center">
                    {audited ? (
                      <>
                        <div className="font-jp truncate text-[10px] font-bold text-slate-800">{audited.label_jp}</div>
                        <div className="truncate text-[9px] text-slate-500">{audited.label_en}</div>
                      </>
                    ) : (
                      <div className="font-mono-num text-[11px] font-medium text-slate-500">
                        #{img.filename.replace(/\.[^.]+$/, '')}
                      </div>
                    )}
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
                    href={resolveMediaUrl(pdf.url)}
                    download={pdf.filename}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                  <a
                    href={resolveMediaUrl(pdf.url)}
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
              <iframe src={resolveMediaUrl(activePdf.url)} title={activePdf.title} className="h-[560px] w-full bg-white" />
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
              src={resolveMediaUrl(lightboxImg.url)}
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

      {/* Audited Illustration Lightbox Modal */}
      {auditedPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setAuditedPreview(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-jp text-base font-bold text-slate-900">
                {auditedPreview.jp}
              </span>
              <button
                onClick={() => setAuditedPreview(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={auditedPreview.url}
              alt={auditedPreview.en}
              referrerPolicy="no-referrer"
              className="mt-3 max-h-[55vh] w-full rounded-2xl border border-slate-100 bg-slate-50 object-contain p-2"
            />
            <div className="font-si mt-3 text-center text-sm font-bold text-emerald-700">
              {auditedPreview.si}
            </div>
            <div className="text-center text-xs text-slate-500">{auditedPreview.en}</div>
          </div>
        </div>
      )}
    </div>
  );
};

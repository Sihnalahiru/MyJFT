import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Headphones, Pause, Play, Repeat, SkipBack, SkipForward } from 'lucide-react';
import type { AudioTrack, BookId, NormalizedQuiz } from '../types';
import { ListeningExam } from './ListeningExam';
import { UmiNotesCard } from './UmiNotesCard';
import { UMI_LISTENING_NOTES } from '../data/umiPaper';
import { BOOK_META } from '../utils/format';
import { resolveMediaUrl } from '../data/imageCatalog';

interface AudioLibraryViewProps {
  tracks: AudioTrack[];
  quizzes?: NormalizedQuiz[];
  onAnswer?: (quizId: string, selected: string, correct: boolean) => void;
  onListeningDone?: (quizId: string) => void;
}

export const AudioLibraryView: React.FC<AudioLibraryViewProps> = ({
  tracks,
  quizzes = [],
  onAnswer,
  onListeningDone,
}) => {
  const [examMode, setExamMode] = useState(false);
  const [typeFilter, setTypeFilter] = useState<'grammar' | 'vocabulary'>('grammar');
  const [bookFilter, setBookFilter] = useState<BookId>('starter');
  const [lessonFilter, setLessonFilter] = useState<number | 'all'>('all');
  const [activeTrack, setActiveTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const bookTracks = useMemo(
    () => tracks.filter((t) => t.type === typeFilter && t.book_id === bookFilter),
    [tracks, typeFilter, bookFilter],
  );

  const availableLessons = useMemo(() => {
    const s = new Set<number>();
    for (const t of bookTracks) s.add(t.lesson);
    return [...s].sort((a, b) => a - b);
  }, [bookTracks]);

  const missingLessons = useMemo(() => {
    const present = new Set(availableLessons);
    const missing: number[] = [];
    for (let l = 1; l <= 18; l++) {
      if (!present.has(l)) missing.push(l);
    }
    return missing;
  }, [availableLessons]);

  const filtered = useMemo(
    () =>
      lessonFilter === 'all'
        ? bookTracks
        : bookTracks.filter((t) => t.lesson === lessonFilter),
    [bookTracks, lessonFilter],
  );

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, activeTrack]);

  const clearLoop = () => {
    setLoopA(null);
    setLoopB(null);
  };

  const fmtTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  const playTrack = (track: AudioTrack) => {
    clearLoop();
    setActiveTrack(track);
    setIsPlaying(true);
    window.setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
    }, 30);
  };

  const togglePlay = () => {
    if (!audioRef.current || !activeTrack) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
    }
  };

  const playAdjacent = (delta: number) => {
    if (!activeTrack || filtered.length === 0) return;
    const idx = filtered.findIndex((t) => t.id === activeTrack.id);
    const nextIdx = idx === -1 ? 0 : (idx + delta + filtered.length) % filtered.length;
    playTrack(filtered[nextIdx]);
  };

  const handleMarkA = () => {
    if (!audioRef.current || !activeTrack) return;
    const t = audioRef.current.currentTime;
    setLoopA(t);
    if (loopB !== null && loopB <= t + 0.5) setLoopB(null);
  };

  const handleMarkB = () => {
    if (!audioRef.current || !activeTrack) return;
    const t = audioRef.current.currentTime;
    const start = loopA ?? 0;
    if (t > start + 0.5) {
      setLoopA(start);
      setLoopB(t);
      audioRef.current.currentTime = start;
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current || loopA === null || loopB === null) return;
    if (audioRef.current.currentTime >= loopB) {
      audioRef.current.currentTime = loopA;
    }
  };

  return (
    <div className="space-y-5">
      <UmiNotesCard sessionLabel="3 වන සැසිය: සවන්දීම (CHOUKAI / LISTENING)" notes={UMI_LISTENING_NOTES} />
      <div className="grid grid-cols-2 gap-1.5 rounded-3xl border border-slate-200 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setExamMode(false)}
          className={`rounded-2xl py-2.5 text-xs font-bold transition active:scale-[0.99] ${
            !examMode ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          🎵 Audio Library
        </button>
        <button
          type="button"
          onClick={() => setExamMode(true)}
          className={`rounded-2xl py-2.5 text-xs font-bold transition active:scale-[0.99] ${
            examMode ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          🎧 Listening Exam Mode
        </button>
      </div>
      {examMode && onAnswer ? (
        <ListeningExam quizzes={quizzes} onAnswer={onAnswer} onListeningDone={onListeningDone} />
      ) : (
        <>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Official Audio Library</h1>
            <p className="text-sm text-slate-500">
              {tracks.filter((t) => t.type === 'grammar').length} Grammar &amp;{' '}
              {tracks.filter((t) => t.type === 'vocabulary').length} Vocabulary MP3 tracks
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setTypeFilter('grammar');
                setLessonFilter('all');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                typeFilter === 'grammar'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              Grammar Audio
            </button>
            <button
              onClick={() => {
                setTypeFilter('vocabulary');
                setLessonFilter('all');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                typeFilter === 'vocabulary'
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              Vocabulary Audio
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {(['starter', 'elem1', 'elem2'] as BookId[]).map((b) => (
            <button
              key={b}
              onClick={() => {
                setBookFilter(b);
                setLessonFilter('all');
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                bookFilter === b
                  ? `${BOOK_META[b].badge}`
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              {BOOK_META[b].short} ({BOOK_META[b].level})
            </button>
          ))}

          <select
            value={lessonFilter}
            onChange={(e) =>
              setLessonFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="ml-auto rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="all">All Lessons ({bookTracks.length})</option>
            {Array.from({ length: 18 }, (_, i) => i + 1).map((l) => (
              <option key={l} value={l}>
                Lesson {l}
                {!availableLessons.includes(l) ? ' (no MP3)' : ''}
              </option>
            ))}
          </select>
        </div>

        {missingLessons.length > 0 && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
            Note: Official repo MP3s are not included for{' '}
            <strong>
              {BOOK_META[bookFilter].short} {typeFilter} Lesson{' '}
              {missingLessons.join(', ')}
            </strong>
            . Use Vocabulary <strong>Say</strong> TTS for individual word pronunciation.
          </div>
        )}
      </div>

      {/* Player Bar */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-950 to-slate-900 p-4 text-white shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <Headphones className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <div className="text-sm font-semibold">
                {activeTrack ? activeTrack.label : 'Select a track below to play'}
              </div>
              <div className="text-xs text-emerald-200">
                {activeTrack ? activeTrack.filename : `${filtered.length} tracks in current list`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => playAdjacent(-1)}
              disabled={!activeTrack}
              className="rounded-lg bg-white/10 p-2 hover:bg-white/20 disabled:opacity-40"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={togglePlay}
              disabled={!activeTrack}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white hover:bg-emerald-400 disabled:opacity-40"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              onClick={() => playAdjacent(1)}
              disabled={!activeTrack}
              className="rounded-lg bg-white/10 p-2 hover:bg-white/20 disabled:opacity-40"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              onClick={() => setRepeat((r) => !r)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                repeat ? 'bg-emerald-500 text-white' : 'bg-white/10 text-emerald-100'
              }`}
              title="Repeat track"
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>
            <select
              value={playbackRate}
              onChange={(e) => setPlaybackRate(Number(e.target.value))}
              className="rounded-lg bg-white/10 px-2 py-1.5 text-xs font-semibold text-white focus:outline-none"
              aria-label="Playback speed"
            >
              <option value={0.5} className="text-slate-900">
                0.5x
              </option>
              <option value={0.75} className="text-slate-900">
                0.75x
              </option>
              <option value={1} className="text-slate-900">
                1.0x
              </option>
              <option value={1.25} className="text-slate-900">
                1.25x
              </option>
              <option value={1.5} className="text-slate-900">
                1.5x
              </option>
            </select>
          </div>
        </div>

        {/* A–B Shadowing Loop Controls */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5 text-[11px]">
          <span className="font-semibold text-emerald-200">Shadowing A–B:</span>
          <button
            type="button"
            onClick={handleMarkA}
            disabled={!activeTrack}
            className={`rounded-lg px-2.5 py-1 font-bold transition disabled:opacity-40 ${
              loopA !== null ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Set A{loopA !== null ? ` (${fmtTime(loopA)})` : ''}
          </button>
          <button
            type="button"
            onClick={handleMarkB}
            disabled={!activeTrack}
            className={`rounded-lg px-2.5 py-1 font-bold transition disabled:opacity-40 ${
              loopB !== null ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Set B{loopB !== null ? ` (${fmtTime(loopB)})` : ''}
          </button>
          {(loopA !== null || loopB !== null) && (
            <button
              type="button"
              onClick={clearLoop}
              className="rounded-lg bg-rose-500/80 px-2.5 py-1 font-bold text-white hover:bg-rose-500"
            >
              Clear Loop
            </button>
          )}
        </div>

        <audio
          ref={audioRef}
          src={activeTrack ? resolveMediaUrl(activeTrack.url) : undefined}
          loop={repeat}
          controls
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => {
            if (!repeat) playAdjacent(1);
          }}
          className="mt-3 w-full"
        />
      </div>

      {/* Track List */}
      <div className="grid grid-cols-1 gap-2">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center text-xs font-medium text-amber-900">
            No official MP3 track is included in the repository for this selected lesson.
          </div>
        ) : (
          filtered.map((track) => {
            const isActive = activeTrack?.id === track.id;
            return (
              <button
                key={track.id}
                onClick={() => playTrack(track)}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${
                  isActive
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-200 hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{track.label}</div>
                  <div className="truncate text-[11px] text-slate-400">{track.filename}</div>
                </div>
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isActive && isPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
        </>
      )}
    </div>
  );
};

import React, { useRef, useState } from 'react';
import { Eraser, Eye, EyeOff, Play, RotateCcw, Undo2, Volume2 } from 'lucide-react';
import type { WritingPhrase } from '../data/particlesAndPhrases';
import { speakJapanese } from '../utils/speech';

interface CharBoxProps {
  char: string;
  showGuide: boolean;
  resetSignal: number;
  undoSignal: number;
  onAudio: () => void;
}

const CharTraceBox: React.FC<CharBoxProps> = ({
  char,
  showGuide,
  resetSignal,
  undoSignal,
  onAudio,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastResetRef = useRef(resetSignal);
  const lastUndoRef = useRef(undoSignal);
  const historyRef = useRef<string[]>([]);

  if (lastResetRef.current !== resetSignal) {
    lastResetRef.current = resetSignal;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [];
  }

  if (lastUndoRef.current !== undoSignal) {
    lastUndoRef.current = undoSignal;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx && historyRef.current.length > 0) {
      const prev = historyRef.current.pop()!;
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = prev;
    }
  }

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    historyRef.current.push(canvas.toDataURL());
    if (historyRef.current.length > 10) historyRef.current.shift();
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  return (
    <div className="kanji-cross-bg relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-emerald-200/80 bg-white sm:h-22 sm:w-22">
      <button
        type="button"
        onClick={onAudio}
        title={`Pronounce ${char}`}
        className="absolute left-1 top-1 z-20 flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-amber-400/90 text-slate-900 shadow-xs touch-manipulation transition active:scale-95"
      >
        <Play className="h-2.5 w-2.5 fill-current" />
      </button>
      {showGuide && (
        <span className="font-jp pointer-events-none absolute inset-0 flex items-center justify-center text-5xl font-bold text-slate-200 select-none">
          {char}
        </span>
      )}
      <canvas
        ref={canvasRef}
        width={160}
        height={160}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="relative z-10 h-full w-full cursor-crosshair touch-none select-none [-webkit-touch-callout:none]"
      />
    </div>
  );
};

function renderPhraseIcon(icon: WritingPhrase['icon']) {
  const emojis: Record<WritingPhrase['icon'], string> = {
    wave: '👋',
    bow: '🙏',
    sun: '🌅',
    moon: '🌙',
    thanks: '✨',
    sorry: '🙇',
    meal: '🍱',
    home: '🏠',
  };
  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-4xl sm:h-22 sm:w-22">
      <span aria-hidden="true">{emojis[icon]}</span>
    </div>
  );
}

interface PhraseTracingCardProps {
  phrase: WritingPhrase;
}

export const PhraseTracingCard: React.FC<PhraseTracingCardProps> = ({ phrase }) => {
  const [showGuide, setShowGuide] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [undoSignal, setUndoSignal] = useState(0);
  const chars = Array.from(phrase.jp);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      {/* Header matching ScriptPad card ergonomics in MyJFT emerald style */}
      <div className="flex items-start gap-3">
        <button
          onClick={() => speakJapanese(phrase.jp, 0.8)}
          className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow-xs transition active:scale-95 hover:bg-amber-300"
          aria-label={`Play ${phrase.jp}`}
        >
          <Volume2 className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="font-jp text-2xl font-bold tracking-wide text-slate-900">
            {phrase.jp}
          </div>
          {phrase.kanji && (
            <div className="font-jp text-xs font-medium text-slate-400">{phrase.kanji}</div>
          )}
          <div className="mt-0.5 text-sm font-semibold text-amber-600">{phrase.romaji}</div>
          <div className="text-xs font-medium text-slate-700">{phrase.en}</div>
          <div className="font-si text-xs font-semibold text-emerald-700">{phrase.si}</div>
        </div>
      </div>

      {/* Compact Touch Toolbar */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-y border-slate-100 py-2">
        <button
          onClick={() => speakJapanese(phrase.jp, 0.72)}
          className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Slow
        </button>
        <button
          onClick={() => setShowGuide((g) => !g)}
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
            showGuide ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'
          }`}
        >
          {showGuide ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          Guide
        </button>
        <button
          onClick={() => setUndoSignal((n) => n + 1)}
          className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 active:scale-95"
        >
          <Undo2 className="h-3.5 w-3.5" /> Undo
        </button>
        <button
          onClick={() => setResetSignal((n) => n + 1)}
          className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 active:scale-95"
        >
          <Eraser className="h-3.5 w-3.5" /> Clear
        </button>
      </div>

      {/* Horizontal Scrollable Character-by-Character Tracing Boxes */}
      <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
        {renderPhraseIcon(phrase.icon)}
        {chars.map((ch, idx) => (
          <CharTraceBox
            key={`${phrase.id}_${idx}`}
            char={ch}
            showGuide={showGuide}
            resetSignal={resetSignal}
            undoSignal={undoSignal}
            onAudio={() => speakJapanese(ch, 0.8)}
          />
        ))}
      </div>
      <div className="mt-1.5 text-[11px] text-slate-400">
        Trace each square with your finger or stylus · Tap yellow play icons to hear each character
      </div>
    </div>
  );
};

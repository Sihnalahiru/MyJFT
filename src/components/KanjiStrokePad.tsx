import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Grid, Undo2 } from 'lucide-react';
import { getKanjiVgUrl } from '../data/kanjiMnemonics';

interface KanjiStrokePadProps {
  kanji: string;
}

export const KanjiStrokePad: React.FC<KanjiStrokePadProps> = ({ kanji }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [svgFailed, setSvgFailed] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const drawingRef = useRef(false);
  const activePointerRef = useRef<number | null>(null);

  useEffect(() => {
    setSvgFailed(false);
    clearCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kanji]);

  const getCtx = () => canvasRef.current?.getContext('2d') || null;

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    if (activePointerRef.current !== null) return; // ignore extra fingers
    e.preventDefault();
    activePointerRef.current = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* noop */ }
    setHistory((h) => [...h.slice(-15), canvas.toDataURL()]);
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || e.pointerId !== activePointerRef.current) return;
    e.preventDefault();
    const ctx = getCtx();
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (e?: React.PointerEvent<HTMLCanvasElement>) => {
    if (e && activePointerRef.current !== null && e.pointerId !== activePointerRef.current) return;
    drawingRef.current = false;
    activePointerRef.current = null;
  };

  const clearCanvas = () => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHistory([]);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (!canvas || !ctx || history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = last;
  };

  const svgUrl = getKanjiVgUrl(kanji);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* Stroke Order Diagram (KanjiVG SVG with graceful typographic fallback) */}
      <div className="flex flex-col">
        <div className="mb-1.5 text-xs font-semibold text-slate-600">
          Stroke Order Diagram
        </div>
        <div className="kanji-cross-bg relative flex aspect-square items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-3">
          {!svgFailed ? (
            <img
              src={svgUrl}
              alt={`Stroke order diagram for ${kanji}`}
              referrerPolicy="no-referrer"
              onError={() => setSvgFailed(true)}
              draggable={false}
              className="pointer-events-none relative z-10 h-full w-full select-none object-contain"
            />
          ) : (
            <span className="font-jp relative z-10 text-7xl font-bold text-slate-800">
              {kanji}
            </span>
          )}
        </div>
        <div className="mt-1.5 text-[11px] text-slate-400">
          {svgFailed ? 'Guide view (stroke diagram unavailable offline)' : 'Official numbered stroke order (KanjiVG)'}
        </div>
      </div>

      {/* Interactive Practice Canvas */}
      <div className="flex flex-col">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-600">Trace &amp; Practice</span>
          <div className="relative z-20 flex items-center gap-2">
            <button
              type="button"
              onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); setShowGuide((g) => !g); }} onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
              title="Toggle guide"
              aria-label="Toggle guide"
              aria-pressed={showGuide}
              className={`inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-xs font-semibold touch-manipulation transition ${
                showGuide ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <Grid className="h-4 w-4" /> Guide
            </button>
            <button
              type="button"
              onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); handleUndo(); }} onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
              disabled={history.length === 0}
              title="Undo stroke"
              aria-label="Undo stroke"
              className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-slate-100 px-3 text-xs font-semibold text-slate-700 touch-manipulation disabled:opacity-30"
            >
              <Undo2 className="h-4 w-4" /> Undo
            </button>
            <button
              type="button"
              onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); clearCanvas(); }} onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
              title="Clear pad"
              aria-label="Clear pad"
              className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-slate-100 px-3 text-xs font-semibold text-slate-700 touch-manipulation"
            >
              <Eraser className="h-4 w-4" /> Clear
            </button>
          </div>
        </div>
        <div
          className="kanji-cross-bg relative aspect-square touch-none overflow-hidden rounded-xl border border-slate-200 bg-white select-none [-webkit-touch-callout:none]"
          onDoubleClick={(e) => e.preventDefault()}
        >
          {showGuide && (
            <span className="font-jp pointer-events-none absolute inset-0 flex items-center justify-center text-7xl font-bold text-slate-200/80 select-none">
              {kanji}
            </span>
          )}
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            className="relative z-10 h-full w-full cursor-crosshair touch-none select-none [-webkit-touch-callout:none]"
          />
        </div>
        <div className="mt-1.5 text-[11px] text-slate-400">
          Draw with mouse or finger · Top to bottom, left to right
        </div>
      </div>
    </div>
  );
};

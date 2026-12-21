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
    canvas.setPointerCapture(e.pointerId);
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
    if (!drawingRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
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
              className="relative z-10 h-full w-full object-contain"
            />
          ) : (
            <span className="font-jp relative z-10 text-8xl font-bold text-slate-800">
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
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">Trace &amp; Practice</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowGuide((g) => !g)}
              title="Toggle guide"
              className={`rounded-md p-1 text-xs transition ${
                showGuide ? 'bg-emerald-50 text-emerald-700' : 'text-slate-400 hover:bg-slate-100'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Undo stroke"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={clearCanvas}
              title="Clear pad"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
            >
              <Eraser className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="kanji-cross-bg relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white">
          {showGuide && (
            <span className="font-jp pointer-events-none absolute inset-0 flex items-center justify-center text-8xl font-bold text-slate-200/80 select-none">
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
            onPointerLeave={handlePointerUp}
            className="relative z-10 h-full w-full cursor-crosshair touch-none"
          />
        </div>
        <div className="mt-1.5 text-[11px] text-slate-400">
          Draw with mouse or finger · Top to bottom, left to right
        </div>
      </div>
    </div>
  );
};

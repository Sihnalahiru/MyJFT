import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Headphones, Play, Square } from 'lucide-react';
import { canSpeakJapanese, stopSpeaking } from '../utils/speech';

interface AudioPlayerWidgetProps {
  scriptJapanese: string;
  scriptSinhala?: string | null;
  showSinhala?: boolean;
  allowTranscript?: boolean;
  maxPlays?: number;
}

export const AudioPlayerWidget: React.FC<AudioPlayerWidgetProps> = ({
  scriptJapanese,
  scriptSinhala,
  showSinhala = true,
  allowTranscript = true,
  maxPlays,
}) => {
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [playCount, setPlayCount] = useState(0);
  const [showScript, setShowScript] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(-1);

  useEffect(() => {
    stopSpeaking();
    setPlaying(false);
    setActiveLineIdx(-1);
    setPlayCount(0);
    setShowScript(false);
    return () => stopSpeaking();
  }, [scriptJapanese]);

  const lines = scriptJapanese
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const playDialogue = () => {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      setActiveLineIdx(-1);
      return;
    }
    if (maxPlays && playCount >= maxPlays) return;
    if (!canSpeakJapanese()) return;

    stopSpeaking();
    setPlaying(true);
    setPlayCount((c) => c + 1);

    const voices = window.speechSynthesis.getVoices();
    const jpVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'));

    let i = 0;
    const speakNext = () => {
      if (i >= lines.length) {
        setPlaying(false);
        setActiveLineIdx(-1);
        return;
      }
      const raw = lines[i];
      const speakerMatch = raw.match(/^([AB上司カルロスマリア]+)[:：]\s*(.*)$/);
      const isSecondSpeaker = speakerMatch ? /^[B]|カルロス|マリア/.test(speakerMatch[1]) : i % 2 === 1;
      const spoken = speakerMatch ? speakerMatch[2] : raw;

      setActiveLineIdx(i);
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = 'ja-JP';
      u.rate = rate;
      u.pitch = isSecondSpeaker ? 1.15 : 0.92;
      if (jpVoices.length > 0) {
        u.voice = jpVoices[isSecondSpeaker && jpVoices.length > 1 ? 1 : 0];
      }
      u.onend = () => {
        i += 1;
        window.setTimeout(speakNext, 180);
      };
      u.onerror = () => {
        setPlaying(false);
        setActiveLineIdx(-1);
      };
      window.speechSynthesis.speak(u);
    };

    speakNext();
  };

  const remaining = maxPlays ? Math.max(0, maxPlays - playCount) : null;

  return (
    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
          <Headphones className="h-4 w-4 text-amber-700" />
          <span>Listening Audio</span>
          {remaining !== null && (
            <span className="font-mono-num text-xs font-medium text-amber-800">
              · {remaining} {remaining === 1 ? 'play' : 'plays'} left
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            aria-label="Playback speed"
            className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-amber-900 focus:outline-none"
          >
            <option value={0.7}>0.7x Slow</option>
            <option value={0.9}>0.9x Normal</option>
            <option value={1.05}>1.05x Fast</option>
          </select>

          <button
            onClick={playDialogue}
            disabled={remaining === 0 && !playing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {playing ? (
              <>
                <Square className="h-3.5 w-3.5" /> Stop
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" /> {playCount > 0 ? 'Replay' : 'Play'}
              </>
            )}
          </button>

          {allowTranscript && (
            <button
              onClick={() => setShowScript((s) => !s)}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              {showScript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showScript ? 'Hide' : 'Script'}
            </button>
          )}
        </div>
      </div>

      {/* Line progress bar while playing */}
      {playing && lines.length > 0 && (
        <div className="mt-3 flex gap-1">
          {lines.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx < activeLineIdx
                  ? 'bg-amber-600'
                  : idx === activeLineIdx
                    ? 'bg-amber-400'
                    : 'bg-amber-200'
              }`}
            />
          ))}
        </div>
      )}

      {allowTranscript && showScript && (
        <div className="mt-3 space-y-2 border-t border-amber-200/80 pt-3 text-sm">
          <p className="font-jp whitespace-pre-line leading-relaxed text-slate-900">
            {scriptJapanese}
          </p>
          {showSinhala && scriptSinhala && (
            <p className="font-si whitespace-pre-line text-xs leading-relaxed text-slate-600">
              {scriptSinhala}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

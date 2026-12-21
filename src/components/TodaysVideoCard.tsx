import React, { useState } from 'react';
import { Check, Lock, Play, Youtube } from 'lucide-react';
import {
  channelVideosUrl,
  dailyVideoPicks,
  type DailyVideoPick,
} from '../data/youtubeChannels';
import { ConfettiBurst } from './ConfettiBurst';

interface TodaysVideoCardProps {
  /** Daily counted keys — a pick is Done when its key is in here. */
  countedKeys: string[];
  onWatch: (pick: DailyVideoPick) => void;
  onDone: (pick: DailyVideoPick) => void;
}

/**
 * Dashboard "Today's Video" — deterministic daily rotation:
 * 1 JFT channel (Takahashi/Saito/JFT Tutorial/GD Ind) + 1 Kaiwa channel
 * (30s Kaiwa/Samurai). Done adds +1 to the daily listening target.
 */
export const TodaysVideoCard: React.FC<TodaysVideoCardProps> = ({
  countedKeys,
  onWatch,
  onDone,
}) => {
  const picks = dailyVideoPicks();
  const [burst, setBurst] = useState(0);
  const doneCount = picks.filter((p) => countedKeys.includes(p.key)).length;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-emerald-50 p-4">
      {burst > 0 && <ConfettiBurst key={burst} pieces={26} />}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-rose-700">
            <Youtube className="h-3.5 w-3.5" /> Today's Video · අද වීඩියෝ
          </div>
          <h2 className="mt-0.5 text-base font-bold text-slate-900">
            {doneCount === picks.length
              ? 'අද videos දෙකම ඉවරයි 🎉'
              : 'අද බලන්න videos 2ක්'}
          </h2>
          <p className="font-si text-[11px] text-slate-600">
            JFT එකකුයි කයිවා එකකුයි. Done කළාම listening target එකට +1 යනවා.
          </p>
        </div>
        <span className="font-mono-num shrink-0 rounded-2xl bg-rose-100 px-3 py-1.5 text-sm font-bold text-rose-900">
          {doneCount}/{picks.length}
        </span>
      </div>

      <div className="mt-3 space-y-2">
        {picks.map((pick) => {
          const done = countedKeys.includes(pick.key);
          return (
            <div
              key={pick.key}
              className={`rounded-2xl border p-3 ${
                done ? 'border-emerald-200 bg-emerald-50/70' : 'border-slate-100 bg-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-emerald-600 text-base text-white">
                  {pick.channel.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-extrabold text-slate-900">
                    {pick.channel.name}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    {pick.kind === 'jft' ? '🎯 JFT A2 / Mock' : '💬 Daily Kaiwa'}
                  </div>
                </div>
                {done && (
                  <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    <Check className="h-3 w-3" /> Done
                  </span>
                )}
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onWatch(pick)}
                  className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2 py-2 text-[11px] font-bold text-white transition active:scale-[0.98] hover:bg-emerald-500"
                >
                  <Play className="h-3.5 w-3.5 fill-current" /> App එකේ
                </button>
                <a
                  href={channelVideosUrl(pick.channel)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1 rounded-xl bg-rose-600 px-2 py-2 text-[11px] font-bold text-white transition active:scale-[0.98] hover:bg-rose-500"
                >
                  <Lock className="h-3.5 w-3.5" /> 🔒 Lock screen
                </a>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => {
                    onDone(pick);
                    setBurst((b) => b + 1);
                  }}
                  className="flex items-center justify-center gap-1 rounded-xl border border-emerald-300 bg-white px-2 py-2 text-[11px] font-bold text-emerald-800 transition active:scale-[0.98] disabled:opacity-40"
                >
                  <Check className="h-3.5 w-3.5" /> Done
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

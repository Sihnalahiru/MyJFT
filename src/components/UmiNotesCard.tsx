import React, { useState } from 'react';
import { ChevronDown, Volume2 } from 'lucide-react';
import type { UmiNote } from '../data/umiPaper';
import { UMI_TITLE_SI } from '../data/umiPaper';
import { speakJapanese } from '../utils/speech';

interface UmiNotesCardProps {
  sessionLabel: string;
  notes: UmiNote[];
  defaultOpen?: boolean;
  title?: string;
  subtitle?: string;
}

/** Collapsible 📌 Paper Notes — UMI Set panel for a relevant section. */
export const UmiNotesCard: React.FC<UmiNotesCardProps> = ({
  sessionLabel,
  notes,
  defaultOpen = false,
  title = '📌 Paper Notes — UMI Set',
  subtitle,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="overflow-hidden rounded-3xl border border-amber-300 bg-gradient-to-br from-amber-50 to-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-[52px] w-full touch-manipulation items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span>
          <span className="block text-sm font-bold text-amber-900">
            {title}
          </span>
          <span className="font-si block text-[11px] font-medium text-amber-800">
            {subtitle ?? UMI_TITLE_SI} · {sessionLabel} · සටහන් {notes.length}ක්
          </span>
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-amber-800 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <ul className="space-y-1.5 px-3 pb-3">
          {notes.map((n, i) => (
            <li
              key={`${n.jp}-${i}`}
              className="flex items-start gap-2 rounded-2xl border border-amber-100 bg-white/80 p-2.5"
            >
              <div className="min-w-0 flex-1">
                <div className="font-jp text-sm font-bold leading-snug text-slate-900">{n.jp}</div>
                {n.romaji && <div className="text-[11px] font-medium text-slate-500">{n.romaji}</div>}
                <div className="font-si mt-0.5 text-[12px] leading-relaxed text-slate-700">{n.si}</div>
              </div>
              <button
                type="button"
                aria-label={`Listen: ${n.jp}`}
                onClick={() => speakJapanese(n.jp.replace(/[（(].*?[）)]/g, ''))}
                className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full bg-amber-100 text-amber-800 transition active:scale-95"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

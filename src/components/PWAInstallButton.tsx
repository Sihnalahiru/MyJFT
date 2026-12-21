import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
    } else {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={
          compact
            ? 'inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 transition active:scale-95 hover:bg-emerald-100'
            : 'inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 transition active:scale-[0.99] hover:bg-emerald-100'
        }
        title="Install MyJFT on your device"
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>{compact ? 'Install' : 'Install MyJFT App (Offline Ready)'}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Install MyJFT App</h3>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="font-si mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-800">
                    1
                  </span>
                  <span>
                    Safari හි පහළ ඇති <Share className="mx-0.5 inline h-3.5 w-3.5 text-emerald-700" />{' '}
                    <strong>Share</strong> බටනය ඔබන්න.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-800">
                    2
                  </span>
                  <span>
                    <strong>Add to Home Screen</strong> තෝරන්න.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-800">
                    3
                  </span>
                  <span>
                    දකුණු ඉහළ <strong>Add</strong> ඔබා App එක Home Screen එකට එක් කරන්න.
                  </span>
                </li>
              </ol>
            ) : (
              <p className="font-si mt-3 text-xs leading-relaxed text-slate-700">
                ඔබේ browser එකේ address bar හි <strong>Install</strong> icon එක හෝ menu (⋮) →{' '}
                <strong>Install app / Add to Home screen</strong> තෝරා offline භාවිතයට ස්ථාපනය
                කරන්න.
              </p>
            )}
            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 w-full rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

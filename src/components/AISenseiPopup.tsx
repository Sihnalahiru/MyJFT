import React, { useEffect, useState } from 'react';
import { Loader2, Send, Sparkles, Volume2, X } from 'lucide-react';
import { speakJapanese } from '../utils/speech';
import { buildLocalSenseiReview } from '../utils/localSensei';

export interface SenseiContext {
  section: string;
  topic?: string;
  studiedText?: string;
}

interface AISenseiPopupProps {
  open: boolean;
  context: SenseiContext;
  onClose: () => void;
}

export const AISenseiPopup: React.FC<AISenseiPopupProps> = ({ open, context, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<Array<{ q: string; a: string }>>([]);

  const [isOfflineMode, setIsOfflineMode] = useState(false);

  const fetchReview = async (customQ?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/sensei-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: context.section,
          topic: context.topic || '',
          studiedText: context.studiedText || '',
          userQuestion: customQ || '',
        }),
      });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        throw new Error('offline_fallback');
      }
      const data = await res.json();
      if (!data?.review) {
        throw new Error('offline_fallback');
      }
      setIsOfflineMode(false);
      if (customQ) {
        setHistory((prev) => [...prev, { q: customQ, a: data.review }]);
      } else {
        setReview(data.review);
      }
    } catch {
      // Seamlessly serve instant built-in Sinhala/JP/EN Sensei study review (zero red error on GitHub Pages)
      setIsOfflineMode(true);
      const localText = buildLocalSenseiReview({
        section: context.section,
        topic: context.topic || '',
        studiedText: context.studiedText || '',
        userQuestion: customQ || '',
      });
      if (customQ) {
        setHistory((prev) => [...prev, { q: customQ, a: localText }]);
      } else {
        setReview(localText);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setReview('');
      setError(null);
      setHistory([]);
      setQuestion('');
      void fetchReview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, context.section, context.topic]);

  if (!open) return null;

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;
    setQuestion('');
    void fetchReview(q);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-2 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-lg">
              🧑‍🏫
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-bold">
                <span>AI Sensei Review</span>
                <span className="font-jp text-xs font-medium text-emerald-100">せんせい</span>
              </div>
              <div className="truncate text-[11px] text-emerald-100">
                {context.topic || context.section}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl bg-white/15 p-1.5 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {loading && !review && (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-emerald-700">
              <Loader2 className="h-7 w-7 animate-spin" />
              <p className="font-si text-xs font-semibold">
                AI せんせい සමාලෝචනය සූදානම් කරමින්...
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
              <p className="font-semibold">{error}</p>
              <button
                onClick={() => void fetchReview()}
                className="mt-2 rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white"
              >
                Try Again
              </button>
            </div>
          )}

          {review && (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isOfflineMode ? 'Sensei Quick Study Guide' : 'Sensei Summary & Mini Quiz'}
                </span>
                <button
                  onClick={() => speakJapanese(review.replace(/[^\u3040-\u30ff\u4e00-\u9fafー。、？]/g, ' ').slice(0, 120), 0.9)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10px] font-semibold text-emerald-700 shadow-xs"
                  title="Listen Japanese words"
                >
                  <Volume2 className="h-3 w-3" /> Hear JP
                </button>
              </div>
              <div className="font-si font-jp whitespace-pre-wrap text-xs leading-relaxed text-slate-800">
                {review}
              </div>
            </div>
          )}

          {/* Follow-up Q&A */}
          {history.map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="ml-6 rounded-2xl bg-slate-900 px-3 py-2 text-xs text-white">
                {item.q}
              </div>
              <div className="mr-4 whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-3 font-si font-jp text-xs leading-relaxed text-slate-800">
                {item.a}
              </div>
            </div>
          ))}

          {loading && review && (
            <div className="flex items-center gap-2 text-xs text-emerald-700">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Sensei is typing...</span>
            </div>
          )}
        </div>

        {/* Ask Follow-Up Form */}
        <form
          onSubmit={handleAsk}
          className="safe-bottom flex items-center gap-2 border-t border-slate-200 bg-white px-3 pt-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Sensei ගෙන් අහන්න (උදා: තව example එකක් දෙන්න)..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { speakJapanese } from '../utils/speech';
import {
  buildLocalSenseiReview,
  ROLEPLAY_SCENARIOS,
  type SenseiMiniQuiz,
  type SenseiMode,
} from '../utils/localSensei';
import type { KanjiEntry, VocabRecord } from '../types';

export interface SenseiContext {
  section: string;
  topic?: string;
  studiedText?: string;
  mode?: SenseiMode;
  scenario?: string;
}

interface AISenseiPopupProps {
  open: boolean;
  context: SenseiContext;
  vocabulary?: VocabRecord[];
  kanji?: KanjiEntry[];
  onClose: () => void;
}

interface ChatTurn {
  q: string;
  a: string;
  miniQuiz?: SenseiMiniQuiz | null;
}

const REVIEW_CHIPS = [
  'තව examples 2ක් දෙන්න',
  'Polite vs Casual වෙනස',
  'මගේ වැරැද්ද explain කරන්න',
  'Mini Quiz එකක් දෙන්න',
  'Kanji story එකක්',
];

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

const MiniQuizCard: React.FC<{
  quiz: SenseiMiniQuiz;
  onAskAnother?: () => void;
}> = ({ quiz, onAskAnother }) => {
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [quiz.question]);

  const answered = selected !== null;
  const isCorrect = selected === quiz.answerIndex;

  return (
    <div className="mt-3 rounded-2xl border border-emerald-200 bg-white p-3 shadow-xs">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
          Interactive Mini-Quiz
        </span>
        {answered && (
          <span
            className={`text-[10px] font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-600'}`}
          >
            {isCorrect ? 'නිවැරදියි!' : 'නැවත උත්සාහ කරන්න'}
          </span>
        )}
      </div>
      <div className="font-si font-jp whitespace-pre-line text-xs font-bold leading-relaxed text-slate-900">
        {quiz.question}
      </div>
      <div className="mt-2.5 space-y-1.5">
        {quiz.options.map((opt, idx) => {
          const picked = selected === idx;
          const correctOpt = idx === quiz.answerIndex;
          let cls = 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-400';
          if (answered) {
            if (correctOpt) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
            else if (picked) cls = 'border-rose-400 bg-rose-50 text-rose-900';
            else cls = 'border-slate-100 bg-slate-50 text-slate-400';
          }
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelected(idx)}
              className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${cls}`}
            >
              <span className="font-jp font-si">{opt}</span>
              {answered && correctOpt && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
              {answered && picked && !correctOpt && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="mt-2.5 rounded-xl bg-emerald-50/80 px-2.5 py-2 text-[11px] leading-relaxed text-emerald-900">
          <div className="font-si font-jp">{quiz.explanation}</div>
          {onAskAnother && (
            <button
              type="button"
              onClick={onAskAnother}
              className="mt-1.5 font-bold text-emerald-700 underline"
            >
              තව Mini Quiz එකක් →
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const AISenseiPopup: React.FC<AISenseiPopupProps> = ({
  open,
  context,
  vocabulary = [],
  kanji = [],
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<SenseiMode>(context.mode || 'review');
  const [scenario, setScenario] = useState<string>(context.scenario || 'konbini');
  const [review, setReview] = useState<string>('');
  const [mainQuiz, setMainQuiz] = useState<SenseiMiniQuiz | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<ChatTurn[]>([]);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const SpeechRecCtor: SpeechRecognitionCtor | null =
    typeof window !== 'undefined'
      ? ((window as unknown as Record<string, SpeechRecognitionCtor | undefined>).SpeechRecognition ||
          (window as unknown as Record<string, SpeechRecognitionCtor | undefined>).webkitSpeechRecognition ||
          null)
      : null;

  const speakJPFromText = (text: string) => {
    const jpOnly = text
      .replace(/Reading:.*$/gm, '')
      .replace(/SI:.*$/gm, '')
      .replace(/Tip:.*$/gm, '')
      .replace(/[^\u3040-\u30ff\u4e00-\u9fafー。、？]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
    if (jpOnly) speakJapanese(jpOnly, 0.9);
  };

  const fetchReview = async (
    customQ?: string,
    overrideMode?: SenseiMode,
    overrideScenario?: string,
    overrideHistory?: ChatTurn[],
  ) => {
    const activeMode = overrideMode || mode;
    const activeScenario = overrideScenario || scenario;
    const activeHistory = overrideHistory ?? history;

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
          mode: activeMode,
          scenario: activeScenario,
          history: activeHistory.slice(-8).map((h) => ({ q: h.q, a: h.a })),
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
        setHistory((prev) => [
          ...prev,
          { q: customQ, a: data.review, miniQuiz: data.miniQuiz || null },
        ]);
      } else {
        setReview(data.review);
        setMainQuiz(data.miniQuiz || null);
      }
    } catch {
      setIsOfflineMode(true);
      const localRes = buildLocalSenseiReview({
        section: context.section,
        topic: context.topic || '',
        studiedText: context.studiedText || '',
        userQuestion: customQ || '',
        mode: activeMode,
        scenario: activeScenario,
        history: activeHistory.slice(-8).map((h) => ({ q: h.q, a: h.a })),
        vocabulary,
        kanji,
      });
      if (customQ) {
        setHistory((prev) => [
          ...prev,
          { q: customQ, a: localRes.review, miniQuiz: localRes.miniQuiz },
        ]);
      } else {
        setReview(localRes.review);
        setMainQuiz(localRes.miniQuiz);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      const nextMode = context.mode || 'review';
      const nextScenario = context.scenario || 'konbini';
      setMode(nextMode);
      setScenario(nextScenario);
      setReview('');
      setMainQuiz(null);
      setError(null);
      setHistory([]);
      setQuestion('');
      void fetchReview(undefined, nextMode, nextScenario, []);
    } else if (recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, context.section, context.topic, context.studiedText, context.mode]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, loading]);

  if (!open) return null;

  const switchMode = (nextMode: SenseiMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setReview('');
    setMainQuiz(null);
    setHistory([]);
    setQuestion('');
    void fetchReview(undefined, nextMode, scenario, []);
  };

  const switchScenario = (nextScenario: string) => {
    setScenario(nextScenario);
    setReview('');
    setMainQuiz(null);
    setHistory([]);
    setQuestion('');
    void fetchReview(undefined, 'roleplay', nextScenario, []);
  };

  const sendText = (raw: string) => {
    const q = raw.trim();
    if (!q || loading) return;
    setQuestion('');
    void fetchReview(q);
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    sendText(question);
  };

  const toggleMic = () => {
    if (!SpeechRecCtor) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRecCtor();
    rec.lang = 'ja-JP';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setQuestion((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const activeScenarioObj =
    ROLEPLAY_SCENARIOS.find((s) => s.id === scenario) || ROLEPLAY_SCENARIOS[0];
  const quickChips = mode === 'roleplay' ? activeScenarioObj.starterChips : REVIEW_CHIPS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-2 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-emerald-600 px-4 pb-2.5 pt-3 text-white">
          <div className="flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-lg">
                🧑‍🏫
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  <span>
                    {mode === 'roleplay'
                      ? 'Roleplay Sensei'
                      : mode === 'coach'
                        ? 'AI Sensei Coach'
                        : 'AI Sensei Review'}
                  </span>
                  <span className="font-jp text-xs font-medium text-emerald-100">せんせい</span>
                </div>
                <div className="truncate text-[11px] text-emerald-100">
                  {mode === 'roleplay'
                    ? `${activeScenarioObj.label} (${activeScenarioObj.jp})`
                    : context.topic || context.section}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl bg-white/15 p-1.5 text-white transition hover:bg-white/25"
              aria-label="Close AI Sensei"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Tabs: Review vs Roleplay */}
          <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-emerald-700/60 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => switchMode(context.mode === 'coach' ? 'coach' : 'review')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition ${
                mode !== 'roleplay' ? 'bg-white text-emerald-800 shadow-xs' : 'text-emerald-100'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {context.mode === 'coach' ? 'Coach & Quiz' : 'Review & Quiz'}
            </button>
            <button
              type="button"
              onClick={() => switchMode('roleplay')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition ${
                mode === 'roleplay' ? 'bg-white text-emerald-800 shadow-xs' : 'text-emerald-100'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Roleplay かいわ
            </button>
          </div>
        </div>

        {/* Roleplay Scenario Selector */}
        {mode === 'roleplay' && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-emerald-100 bg-emerald-50/70 px-3 py-2">
            {ROLEPLAY_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => switchScenario(sc.id)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                  scenario === sc.id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-emerald-200 bg-white text-emerald-800'
                }`}
              >
                {sc.label} · <span className="font-jp">{sc.jp}</span>
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Content */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
          {loading && !review && (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-emerald-700">
              <Loader2 className="h-7 w-7 animate-spin" />
              <p className="font-si text-xs font-semibold">
                {mode === 'roleplay'
                  ? 'සංවාදය ආරම්භ කරමින්...'
                  : 'AI せんせい සමාලෝචනය සූදානම් කරමින්...'}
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
                  {mode === 'roleplay'
                    ? `${activeScenarioObj.label} Roleplay`
                    : isOfflineMode
                      ? 'Sensei Study Guide'
                      : 'AI Sensei Summary'}
                </span>
                <button
                  onClick={() => speakJPFromText(review)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10px] font-semibold text-emerald-700 shadow-xs"
                  title="Listen Japanese words"
                >
                  <Volume2 className="h-3 w-3" /> Hear JP
                </button>
              </div>
              <div className="font-si font-jp whitespace-pre-wrap text-xs leading-relaxed text-slate-800">
                {review}
              </div>
              {mainQuiz && (
                <MiniQuizCard
                  quiz={mainQuiz}
                  onAskAnother={() => sendText('Mini Quiz එකක් දෙන්න')}
                />
              )}
            </div>
          )}

          {/* Multi-Turn Follow-Up History */}
          {history.map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="ml-8 rounded-2xl bg-slate-900 px-3 py-2 font-jp font-si text-xs text-white">
                {item.q}
              </div>
              <div className="mr-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-emerald-700">せんせい</span>
                  <button
                    onClick={() => speakJPFromText(item.a)}
                    className="inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-xs"
                  >
                    <Volume2 className="h-3 w-3" /> Hear JP
                  </button>
                </div>
                <div className="whitespace-pre-wrap font-si font-jp text-xs leading-relaxed text-slate-800">
                  {item.a}
                </div>
                {item.miniQuiz && (
                  <MiniQuizCard
                    quiz={item.miniQuiz}
                    onAskAnother={() => sendText('Mini Quiz එකක් දෙන්න')}
                  />
                )}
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

        {/* Quick Reply / Study Chips */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50/80 px-3 py-2">
          {quickChips.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={loading}
              onClick={() => sendText(chip)}
              className="shrink-0 rounded-full border border-emerald-200 bg-white px-2.5 py-1 font-si font-jp text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-40 whitespace-nowrap"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Ask Follow-Up Form with Optional Japanese Mic */}
        <form
          onSubmit={handleAsk}
          className="safe-bottom flex items-center gap-2 border-t border-slate-200 bg-white px-3 pt-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              mode === 'roleplay'
                ? 'Type or speak Japanese reply...'
                : 'Sensei ගෙන් අහන්න...'
            }
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          {SpeechRecCtor && (
            <button
              type="button"
              onClick={toggleMic}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                listening
                  ? 'border-rose-400 bg-rose-500 text-white animate-pulse'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
              title="Speak Japanese (Mic)"
              aria-label="Speak Japanese"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          )}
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

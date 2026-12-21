import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { PAST_PAPERS } from '../data/pastPapers';
import { speakJapanese } from '../utils/speech';

export const PastPapersView: React.FC = () => {
  const [paperId, setPaperId] = useState(PAST_PAPERS[0].id);
  const [sectionFilter, setSectionFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [showPdf, setShowPdf] = useState(false);

  const paper = PAST_PAPERS.find((p) => p.id === paperId) || PAST_PAPERS[0];

  const sections = useMemo(
    () => [...new Set(paper.questions.map((q) => q.section))],
    [paper],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return paper.questions.filter((item) => {
      if (sectionFilter !== 'all' && item.section !== sectionFilter) return false;
      if (!q) return true;
      return (
        item.jp.toLowerCase().includes(q) ||
        item.si.toLowerCase().includes(q) ||
        item.answer_jp.toLowerCase().includes(q) ||
        (item.answer_si || '').toLowerCase().includes(q) ||
        item.no.toLowerCase().includes(q)
      );
    });
  }, [paper, sectionFilter, search]);

  const totalQuestionsAll = PAST_PAPERS.reduce((acc, p) => acc + p.questions.length, 0);

  const toggleReveal = (key: string) => {
    setRevealedIds((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key],
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Japan Gate · Transcribed Past Papers
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Past Papers ({totalQuestionsAll} Questions)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          All 4 attached PDF papers transcribed into clean, searchable interactive text with Japanese audio and original PDF links.
        </p>
      </div>

      {/* Paper Selector */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PAST_PAPERS.map((p) => {
          const active = p.id === paper.id;
          return (
            <button
              key={p.id}
              onClick={() => {
                setPaperId(p.id);
                setSectionFilter('all');
                setSearch('');
                setShowPdf(false);
              }}
              className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-emerald-500 bg-emerald-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span className="font-mono-num text-[11px] font-medium text-slate-500">
                {p.questions.length} Qs · {p.pages} pages
              </span>
              <span className="mt-1 text-sm font-bold text-slate-900">
                {p.title.replace('Japan Gate — ', '')}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Paper Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{paper.title}</h2>
            <p className="text-xs text-slate-500">{paper.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setHideAnswers((v) => !v);
                setRevealedIds([]);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                hideAnswers
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {hideAnswers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {hideAnswers ? 'Quiz Mode (Hidden)' : 'Study Mode (Shown)'}
            </button>
            <button
              onClick={() => setShowPdf((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <FileText className="h-3.5 w-3.5" />
              {showPdf ? 'Hide PDF' : 'Original PDF'}
            </button>
            <a
              href={paper.pdf_url}
              download={paper.pdf_filename}
              className="rounded-xl border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              title="Download PDF"
            >
              <Download className="h-4 w-4" />
            </a>
            <a
              href={paper.pdf_url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              title="Open PDF"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question, kanji, Sinhala meaning, answer..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Sections ({paper.questions.length})</option>
            {sections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {showPdf && (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <div className="flex items-center justify-between bg-slate-900 px-4 py-2 text-xs text-white">
              <span>{paper.pdf_filename}</span>
              <button onClick={() => setShowPdf(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe src={paper.pdf_url} title={paper.title} className="h-[520px] w-full bg-white" />
          </div>
        )}
      </div>

      {/* Question Cards */}
      <div className="space-y-3">
        {filtered.map((q) => {
          const key = `${paper.id}_${q.no}`;
          const isRevealed = !hideAnswers || revealedIds.includes(key) || Boolean(selectedOptions[key]);
          return (
            <div
              key={key}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-num font-bold text-slate-900">{q.no}</span>
                  <span aria-hidden="true">·</span>
                  <span>{q.section}</span>
                  {q.tag && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-si text-emerald-700">{q.tag}</span>
                    </>
                  )}
                </div>
                <button
                  onClick={() => speakJapanese(q.jp, 0.85)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-emerald-700"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Listen
                </button>
              </div>

              <div className="font-jp mt-2.5 whitespace-pre-line text-base font-bold leading-relaxed text-slate-900">
                {q.jp}
              </div>
              <p className="font-si mt-1 text-sm text-slate-600">{q.si}</p>

              {/* Options (for Kami Paper & MCQ items) */}
              {q.options && q.options.length > 0 && (
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {q.options.map((opt) => {
                    const picked = selectedOptions[key] === opt;
                    const isAns = opt.trim() === q.answer_jp.trim() || q.answer_jp.startsWith(opt.split('.')[0] + '.');
                    let cls = 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300';
                    if (isRevealed && isAns) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                    else if (picked && !isAns) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                    return (
                      <button
                        key={opt}
                        onClick={() => setSelectedOptions((prev) => ({ ...prev, [key]: opt }))}
                        className={`rounded-xl border px-3 py-2 text-left font-jp text-sm transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Answer row */}
              {isRevealed ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-sm">
                  <div className="flex items-center gap-2 font-jp font-semibold text-emerald-950">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{q.answer_jp}</span>
                    {q.answer_si && (
                      <span className="font-si font-medium text-emerald-800">
                        · {q.answer_si}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => speakJapanese(q.answer_jp.replace(/^\d+\.\s*/, ''), 0.85)}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Play Answer
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => toggleReveal(key)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Eye className="h-3.5 w-3.5" /> Show Answer
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

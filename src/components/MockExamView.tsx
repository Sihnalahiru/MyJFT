import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { BookId, NormalizedQuiz, TaskCategory } from '../types';
import { PAST_PAPERS } from '../data/pastPapers';
import { LATEST_JFT_QUESTIONS } from '../data/latestJftQuestions';
import { UMI_CONV_EXPR, UMI_LISTENING, UMI_QUESTION_COUNT, UMI_READING, UMI_SCRIPT_VOCAB } from '../data/umiPaper';
import { KANJI_PAPER_MOCK } from '../data/kanjiPaper';
import { formatDuration } from '../utils/format';
import { AudioPlayerWidget } from './AudioPlayerWidget';
import { ReadingDocumentCard } from './ReadingDocumentCard';
import { stopSpeaking } from '../utils/speech';
import { CONVERSATION_QUESTIONS } from '../data/conversation';
import { estimateScaledScore, bandLabel, mockEncouragementSi } from '../utils/mockScore';
import { ConfettiBurst } from './ConfettiBurst';
import { findMatchedImage, getAuditedImageUrl } from '../data/imageCatalog';
import mockExamBanner from '../assets/images/mock_exam_banner_1797848212678.jpg';
import {
  getEnglishQuestionHint,
  renderJapaneseWithFurigana,
  splitOptionText,
  stripNonJapanese,
} from '../utils/japanese';

interface MockExamViewProps {
  quizzes: NormalizedQuiz[];
  onFinishExam: (record: {
    id: string;
    date: string;
    score: number;
    total: number;
    durationSec: number;
    books: BookId[];
    scaledScore?: number;
    sectionPct?: number[];
  }) => void;
  onAnswer?: (quizId: string, selected: string, correct: boolean) => void;
  onOpenSensei?: (topic: string, studiedText: string, mode?: 'review' | 'coach') => void;
  onPracticeCategory?: (category: TaskCategory) => void;
}

export interface ExamSectionDef {
  id: 'script_vocab' | 'conv_expr' | 'listening' | 'reading';
  number: number;
  jpTitle: string;
  enTitle: string;
  minutes: number;
  targetCount: number;
}

export const OFFICIAL_SECTIONS: ExamSectionDef[] = [
  {
    id: 'script_vocab',
    number: 1,
    jpTitle: 'もじ と ごい',
    enTitle: 'Script and Vocabulary',
    minutes: 13,
    targetCount: 13,
  },
  {
    id: 'conv_expr',
    number: 2,
    jpTitle: 'かいわ と ひょうげん',
    enTitle: 'Conversation and Expression',
    minutes: 13,
    targetCount: 12,
  },
  {
    id: 'listening',
    number: 3,
    jpTitle: 'ちょうかい',
    enTitle: 'Listening Comprehension',
    minutes: 20,
    targetCount: 12,
  },
  {
    id: 'reading',
    number: 4,
    jpTitle: 'どっかい',
    enTitle: 'Reading Comprehension',
    minutes: 14,
    targetCount: 13,
  },
];

export interface BuiltExamPaper {
  id: string;
  number: number;
  title_en: string;
  title_jp: string;
  badge: string;
  questionCount: number;
  totalMinutes: number;
  sections: Array<{ def: ExamSectionDef; items: NormalizedQuiz[] }>;
}

const TOTAL_PAPERS = 16;

function classifyPoolSection(secLabel: string): ExamSectionDef['id'] {
  const s = secLabel.toLowerCase();
  if (
    s.includes('sesi 1') ||
    s.includes('sesi i:') ||
    s.includes('文字') ||
    s.includes('語彙') ||
    s.includes('අකුරු')
  ) {
    return 'script_vocab';
  }
  if (
    s.includes('sesi 2') ||
    s.includes('sesi ii:') ||
    s.includes('文法') ||
    s.includes('表現') ||
    s.includes('සංවාද') ||
    s.includes('ව්‍යාකරණ')
  ) {
    return 'conv_expr';
  }
  if (
    s.includes('sesi 4: ශ්‍රවණ') ||
    s.includes('sesi 3: ශ්‍රවණ') ||
    s.includes('sesi iii:') ||
    s.includes('聴解') ||
    s.includes('ちょうかい') ||
    s.includes('listening')
  ) {
    return 'listening';
  }
  if (
    s.includes('sesi 5') ||
    s.includes('sesi iv:') ||
    s.includes('読解') ||
    s.includes('どっかい') ||
    s.includes('reading') ||
    s.includes('කියවීම')
  ) {
    return 'reading';
  }
  if (s.includes('sesi 3')) return 'listening';
  return 'conv_expr';
}

function rotateOptionsDeterministically(quiz: NormalizedQuiz, seed: number): NormalizedQuiz {
  if (!quiz.options || quiz.options.length < 2) return quiz;
  if (quiz.options.some((o) => o.id === 'True' || o.id === 'False')) return quiz;

  const n = quiz.options.length;
  const shift = seed % n;
  if (shift === 0) return quiz;

  const correctText = quiz.options.find((o) => o.id === quiz.correct_answer)?.text;
  const rotatedRaw = [...quiz.options.slice(shift), ...quiz.options.slice(0, shift)];
  const rotated = rotatedRaw.map((o, idx) => ({ id: String(idx + 1), text: o.text }));
  const newCorrectIdx = rotated.findIndex((o) => o.text === correctText);

  return {
    ...quiz,
    options: rotated,
    correct_answer: newCorrectIdx >= 0 ? String(newCorrectIdx + 1) : quiz.correct_answer,
  };
}

function convertPastPapersToBuckets(): Record<ExamSectionDef['id'], NormalizedQuiz[]> {
  const buckets: Record<ExamSectionDef['id'], NormalizedQuiz[]> = {
    script_vocab: [],
    conv_expr: [],
    listening: [],
    reading: [],
  };

  const poolAnswers: Record<ExamSectionDef['id'], string[]> = {
    script_vocab: [],
    conv_expr: [],
    listening: [],
    reading: [],
  };

  PAST_PAPERS.forEach((paper) => {
    paper.questions.forEach((pq) => {
      const secId = classifyPoolSection(pq.section);
      const cleanAns = stripNonJapanese(pq.answer_jp).replace(/^\d+\.\s*/, '').trim();
      if (cleanAns && !poolAnswers[secId].includes(cleanAns)) {
        poolAnswers[secId].push(cleanAns);
      }
    });
  });

  PAST_PAPERS.forEach((paper, pIdx) => {
    paper.questions.forEach((pq, idx) => {
      const secId = classifyPoolSection(pq.section);
      const cleanPrompt = stripNonJapanese(pq.jp) || pq.jp;
      const rawCorrect = pq.answer_jp.trim();
      const numMatch = rawCorrect.match(/^(\d+)\.\s*/);

      let options: Array<{ id: string; text: string }> = [];
      let correctId = '1';

      if (pq.options && pq.options.length >= 2) {
        options = pq.options.map((optText, oi) => ({
          id: String(oi + 1),
          text: optText.replace(/^\d+\.\s*/, ''),
        }));
        if (numMatch) {
          correctId = numMatch[1];
        } else {
          const idxMatch = options.findIndex(
            (o) =>
              stripNonJapanese(o.text).replace(/\s+/g, '') ===
              stripNonJapanese(rawCorrect).replace(/\s+/g, ''),
          );
          correctId = idxMatch >= 0 ? String(idxMatch + 1) : '1';
        }
      } else {
        const correctJp = stripNonJapanese(rawCorrect).replace(/^\d+\.\s*/, '').trim();
        const candidates = poolAnswers[secId].filter((a) => a !== correctJp);
        const fallbackPool = ['わかりません', 'できません', 'ありません', 'いいえ、ちがいます'];
        const distractors: string[] = [];
        for (let step = 1; distractors.length < 2 && step <= candidates.length + 4; step++) {
          const pick =
            candidates[(pIdx * 7 + idx + step * 3) % Math.max(1, candidates.length)] ||
            fallbackPool[step % fallbackPool.length];
          if (pick && pick !== correctJp && !distractors.includes(pick)) {
            distractors.push(pick);
          }
        }
        const combined = [correctJp, ...distractors];
        const shift = (pIdx + idx) % combined.length;
        const rotated = [...combined.slice(shift), ...combined.slice(0, shift)];
        options = rotated.map((txt, oi) => ({ id: String(oi + 1), text: txt }));
        correctId = String(rotated.indexOf(correctJp) + 1);
      }

      buckets[secId].push({
        quiz_id: `bank_${pIdx + 1}_${idx + 1}`,
        book_id: 'elem1',
        book_label: 'JFT-Basic Exam Bank',
        lesson: idx + 1,
        can_do_id: pq.no,
        can_do_title_sinhala: pq.tag || 'JFT-Basic Question',
        task_category:
          secId === 'listening' ? 'listening' : secId === 'reading' ? 'reading' : 'grammar_vocab',
        question_type: 'multiple_choice',
        has_audio: secId === 'listening',
        audio_track: null,
        has_image: Boolean(
          pq.tag?.includes('රූප') ||
            pq.tag?.includes('පින්තූර') ||
            pq.jp.includes('え') ||
            pq.jp.includes('がぞう'),
        ),
        image_file: null,
        image_alt: null,
        question_japanese: cleanPrompt,
        question_furigana: null,
        question_sinhala: pq.si,
        options,
        correct_answer: correctId,
        audio_script_japanese: secId === 'listening' ? cleanPrompt : null,
        audio_script_sinhala: secId === 'listening' ? pq.si : null,
        explanation_sinhala: `නිවැරදි පිළිතුර: ${pq.answer_jp}${pq.answer_si ? ` (${pq.answer_si})` : ''}`,
      });
    });
  });

  return buckets;
}

function interleaveByStride<T>(items: T[], stride = 7): T[] {
  if (items.length <= 2) return items;
  let step = stride;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  while (gcd(step, items.length) !== 1 && step < items.length) {
    step += 1;
  }
  const out: T[] = [];
  for (let i = 0; i < items.length; i++) {
    out.push(items[(i * step) % items.length]);
  }
  return out;
}

function pickUniqueFromPool(
  pool: NormalizedQuiz[],
  startOffset: number,
  count: number,
  usedIds: Set<string>,
): NormalizedQuiz[] {
  if (pool.length === 0) return [];
  const picked: NormalizedQuiz[] = [];
  let cursor = startOffset % pool.length;
  let guard = 0;

  while (picked.length < count && guard < pool.length * 2) {
    const candidate = pool[cursor % pool.length];
    cursor += 1;
    guard += 1;
    if (!usedIds.has(candidate.quiz_id)) {
      usedIds.add(candidate.quiz_id);
      picked.push(candidate);
    }
  }
  return picked;
}

/**
 * Builds 16 full, balanced 50-question JFT-Basic CBT papers (Paper 01 – Paper 16).
 * Every paper contains exact official sections:
 * 13 Script & Vocab + 12 Conversation & Expression + 12 Listening + 13 Reading = 50 Qs,
one shared 60-minute clock (no per-section timer, cannot return to a finished section),
 * combining all 617 Irodori practice questions + 197 exam bank questions + 24 latest JFT-Basic questions.
 */
export function buildBalancedMockPapers(quizzes: NormalizedQuiz[]): BuiltExamPaper[] {
  const bankBuckets = convertPastPapersToBuckets();

  const gvQuizzes = quizzes.filter((q) => q.task_category === 'grammar_vocab');
  const lsQuizzes = quizzes.filter((q) => q.task_category === 'listening');
  const rdQuizzes = quizzes.filter((q) => q.task_category === 'reading');

  // Split Irodori grammar/vocab evenly between Section 1 & Section 2
  const svIrodori = gvQuizzes.filter((_, idx) => idx % 2 === 0);
  const ceIrodori = gvQuizzes.filter((_, idx) => idx % 2 === 1);

  const latestSv = LATEST_JFT_QUESTIONS.filter((q) => q.quiz_id.includes('_sv_')).map((q, i) =>
    rotateOptionsDeterministically(q, i + 1),
  );
  const latestCe = LATEST_JFT_QUESTIONS.filter((q) => q.quiz_id.includes('_ce_')).map((q, i) =>
    rotateOptionsDeterministically(q, i + 2),
  );
  const latestLs = LATEST_JFT_QUESTIONS.filter((q) => q.quiz_id.includes('_ls_')).map((q, i) =>
    rotateOptionsDeterministically(q, i + 1),
  );
  const latestRd = LATEST_JFT_QUESTIONS.filter((q) => q.quiz_id.includes('_rd_')).map((q, i) =>
    rotateOptionsDeterministically(q, i + 2),
  );

  const conversationPool: NormalizedQuiz[] = CONVERSATION_QUESTIONS.map((cq) => ({
    quiz_id: cq.id,
    book_id: 'elem1' as const,
    book_label: 'Conversation & Expression',
    lesson: 1,
    can_do_id: cq.category,
    can_do_title_sinhala: cq.situationSi,
    task_category: 'grammar_vocab' as const,
    question_type: 'multiple_choice' as const,
    has_audio: false,
    audio_track: null,
    has_image: false,
    image_file: null,
    image_alt: null,
    question_japanese: cq.dialogueJp,
    question_furigana: null,
    question_sinhala: cq.situationSi,
    options: cq.options.map((text, oi) => ({ id: String(oi + 1), text })),
    correct_answer: String(cq.correctIndex + 1),
    audio_script_japanese: cq.correctLineJp,
    audio_script_sinhala: null,
    explanation_sinhala: cq.explanationSi,
  }));

  const pools: Record<ExamSectionDef['id'], NormalizedQuiz[]> = {
    script_vocab: interleaveByStride([...svIrodori, ...bankBuckets.script_vocab, ...latestSv], 7),
    // Conversation situation questions woven through section 2 so every
    // paper contains several (not just whichever the stride lands on).
    conv_expr: (() => {
      const others = interleaveByStride(
        [...ceIrodori, ...bankBuckets.conv_expr, ...latestCe],
        11,
      );
      const woven: NormalizedQuiz[] = [];
      const maxLen = Math.max(conversationPool.length, others.length);
      for (let i = 0; i < maxLen; i++) {
        if (conversationPool[i]) woven.push(conversationPool[i]);
        if (others[i]) woven.push(others[i]);
        if (others[i + maxLen]) woven.push(others[i + maxLen]);
      }
      return woven;
    })(),
    listening: interleaveByStride([...lsQuizzes, ...bankBuckets.listening, ...latestLs], 13),
    reading: interleaveByStride([...rdQuizzes, ...bankBuckets.reading, ...latestRd], 5),
  };

  const papers: BuiltExamPaper[] = [];

  for (let i = 0; i < TOTAL_PAPERS; i++) {
    const numStr = String(i + 1).padStart(2, '0');
    const usedIds = new Set<string>();
    const sections = OFFICIAL_SECTIONS.map((def) => {
      const pool = pools[def.id];
      // Section 2 wraps within the conversation-woven head of the pool so
      // every paper keeps its conversation questions.
      const offset =
        def.id === 'conv_expr' ? (i * def.targetCount) % 96 : i * def.targetCount;
      if (def.id === 'script_vocab') {
        // Guarantee 4 of Lahiru's kanji questions in every paper's S1
        // (rotating through all 39), rest from the general pool: 4+9=13.
        const kanjiSeed: NormalizedQuiz[] = [];
        for (let k = 0; k < 4; k++) {
          const q = KANJI_PAPER_MOCK[(i * 4 + k) % KANJI_PAPER_MOCK.length];
          if (!usedIds.has(q.quiz_id)) { usedIds.add(q.quiz_id); kanjiSeed.push(q); }
        }
        const rest = pickUniqueFromPool(pool, offset, def.targetCount - kanjiSeed.length, usedIds);
        const items = [...rest.slice(0, 4), ...kanjiSeed, ...rest.slice(4)];
        return { def, items };
      }
      const items = pickUniqueFromPool(pool, offset, def.targetCount, usedIds);
      return { def, items };
    });
    const totalQs = sections.reduce((sum, s) => sum + s.items.length, 0);
    const totalMin = sections.reduce((sum, s) => sum + s.def.minutes, 0);

    papers.push({
      id: `paper_${numStr}`,
      number: i + 1,
      title_en: `Paper ${numStr}`,
      title_jp: `もぎしけん ${numStr}`,
      badge: `CBT PAPER ${numStr}`,
      questionCount: totalQs,
      totalMinutes: totalMin,
      sections,
    });
  }

  return papers;
}

type ExamPhase = 'setup' | 'running' | 'results';

export const MockExamView: React.FC<MockExamViewProps> = ({
  quizzes,
  onFinishExam,
  onAnswer,
  onOpenSensei,
  onPracticeCategory,
}) => {
  const papers = useMemo<BuiltExamPaper[]>(() => {
    const umiSections = [
      { def: OFFICIAL_SECTIONS[0], items: UMI_SCRIPT_VOCAB },
      { def: OFFICIAL_SECTIONS[1], items: UMI_CONV_EXPR },
      { def: OFFICIAL_SECTIONS[2], items: UMI_LISTENING },
      { def: OFFICIAL_SECTIONS[3], items: UMI_READING },
    ];
    const umiPaper: BuiltExamPaper = {
      id: 'paper_17',
      number: 17,
      title_en: 'Paper 17',
      title_jp: 'もぎしけん 17',
      badge: 'CBT PAPER 17',
      questionCount: umiSections.reduce((sum, sec) => sum + sec.items.length, 0),
      totalMinutes: umiSections.reduce((sum, sec) => sum + sec.def.minutes, 0),
      sections: umiSections,
    };
    return [...buildBalancedMockPapers(quizzes), umiPaper];
  }, [quizzes]);
  const [rangeFilter, setRangeFilter] = useState<'all' | '1_8' | '9_16'>('all');
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong'>('all');
  const [activePaper, setActivePaper] = useState<BuiltExamPaper>(() => papers[0]);

  const visiblePapers = useMemo(() => {
    if (rangeFilter === '1_8') return papers.slice(0, 8);
    if (rangeFilter === '9_16') return papers.slice(8, 17);
    return papers;
  }, [papers, rangeFilter]);

  const totalBankCount =
    quizzes.length +
    PAST_PAPERS.reduce((sum, p) => sum + p.questions.length, 0) +
    LATEST_JFT_QUESTIONS.length +
    UMI_QUESTION_COUNT +
    KANJI_PAPER_MOCK.length;

  const [sectionsData, setSectionsData] = useState<
    Array<{ def: ExamSectionDef; items: NormalizedQuiz[] }>
  >([]);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [totalTimeLeft, setTotalTimeLeft] = useState(3600);
  const [elapsedTotal, setElapsedTotal] = useState(0);
  const [confirmEndSection, setConfirmEndSection] = useState(false);

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setElapsedTotal((e) => e + 1);
      setTotalTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'running' || totalTimeLeft !== 0 || sectionsData.length === 0) return;
    // Shared 60-minute clock expired — auto-submit the whole exam.
    finalizeExam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalTimeLeft, phase]);

  useEffect(() => () => stopSpeaking(), []);

  const startExam = (paperChoice: BuiltExamPaper) => {
    stopSpeaking();
    setActivePaper(paperChoice);
    setSectionsData(paperChoice.sections);
    setSectionIdx(0);
    setQuestionIdx(0);
    setAnswers({});
    setFlagged({});
    setElapsedTotal(0);
    setConfirmEndSection(false);
    setTotalTimeLeft(3600);
    setPhase('running');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const advanceSection = () => {
    stopSpeaking();
    setConfirmEndSection(false);
    const nextIdx = sectionIdx + 1;
    if (nextIdx >= sectionsData.length) {
      finalizeExam();
      return;
    }
    setSectionIdx(nextIdx);
    setQuestionIdx(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finalizeExam = () => {
    stopSpeaking();
    setConfirmEndSection(false);
    setReviewFilter('all');
    const allItems = sectionsData.flatMap((s) => s.items);
    const score = allItems.filter((q) => answers[q.quiz_id] === q.correct_answer).length;
    if (onAnswer) {
      // Record every answered question so wrong ones enter SRS review.
      for (const q of allItems) {
        const picked = answers[q.quiz_id];
        if (picked) {
          onAnswer(q.quiz_id, picked, picked === q.correct_answer);
        }
      }
    }
    onFinishExam({
      id: `${activePaper.id}_${Date.now()}`,
      date: new Date().toISOString(),
      score,
      total: allItems.length,
      durationSec: elapsedTotal,
      books: ['starter', 'elem1', 'elem2'],
      scaledScore: estimateScaledScore(score, allItems.length),
      sectionPct: sectionsData.map((sec) =>
        sec.items.length > 0
          ? Math.round(
              (sec.items.filter((q) => answers[q.quiz_id] === q.correct_answer).length /
                sec.items.length) *
                100,
            )
          : 0,
      ),
    });
    setPhase('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ---------------- SETUP: PAPER 01 – PAPER 16 ----------------
  if (phase === 'setup') {
    return (
      <div className="space-y-5">
        <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white">
          <div className="relative h-32 w-full overflow-hidden">
            <img
              src={mockExamBanner}
              alt="Calm computer-based test study station illustration"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/45 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center px-4 text-white">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
                Official JFT-Basic CBT Blueprint · 50Q · 60 min
              </div>
              <h1 className="mt-0.5 text-xl font-bold tracking-tight drop-shadow-xs">
                Mock Exams <span className="font-jp font-semibold text-emerald-100">もぎしけん</span>
              </h1>
            </div>
          </div>
          <p className="font-si px-4 py-3 text-xs leading-relaxed text-slate-600">
            සෑම ප්‍රශ්න පත්‍රයක්ම සැබෑ JFT-Basic CBT විභාගයේ ආකෘතියටම ප්‍රශ්න 50ක් සහ විනාඩි 60ක් ඇතුළත් සම්පූර්ණ විභාග වේ (Listening, Reading, Vocabulary, Conversation).
          </p>
        </div>

        {/* Official 4-Section Blueprint */}
        <div className="grid grid-cols-2 gap-2.5">
          {OFFICIAL_SECTIONS.map((sec) => (
            <div key={sec.id} className="rounded-2xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700">
                <span>S{sec.number} · {sec.targetCount}Q</span>
                <span className="font-mono-num">{sec.minutes} min</span>
              </div>
              <div className="font-jp mt-1 text-sm font-bold text-slate-900">{sec.jpTitle}</div>
              <div className="text-[11px] text-slate-500">{sec.enTitle}</div>
            </div>
          ))}
        </div>

        {/* Pool Summary & Range Switcher */}
        <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
            <span>{papers.length} Full 50Q CBT Papers</span>
            <span className="font-mono-num">{totalBankCount} Question Bank</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'all', label: `All (${papers.length})` },
                { id: '1_8', label: 'Paper 01–08' },
                { id: '9_16', label: 'Paper 09–17' },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                onClick={() => setRangeFilter(g.id)}
                className={`rounded-xl border py-2 text-[11px] font-bold transition ${
                  rangeFilter === g.id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-emerald-200 bg-white text-emerald-800'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Paper list (count names only) */}
        <div className="grid grid-cols-1 gap-3">
          {visiblePapers.map((paper) => (
            <div
              key={paper.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-400"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold uppercase tracking-wide text-emerald-700">
                  {paper.badge}
                </span>
                <span className="font-mono-num font-semibold text-slate-500">
                  {paper.questionCount} Qs · {paper.totalMinutes} min
                </span>
              </div>

              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">{paper.title_en}</h2>
                <span className="font-jp text-xs font-medium text-slate-400">{paper.title_jp}</span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 font-mono-num text-[11px] text-slate-600">
                <span className="rounded-lg bg-slate-100 px-2 py-1 font-semibold">
                  S1: {paper.sections[0].items.length}
                </span>
                <span className="rounded-lg bg-slate-100 px-2 py-1 font-semibold">
                  S2: {paper.sections[1].items.length}
                </span>
                <span className="rounded-lg bg-slate-100 px-2 py-1 font-semibold">
                  S3: {paper.sections[2].items.length}
                </span>
                <span className="rounded-lg bg-slate-100 px-2 py-1 font-semibold">
                  S4: {paper.sections[3].items.length}
                </span>
                <span className="ml-auto font-bold text-emerald-700">
                  = {paper.questionCount}Q · {paper.totalMinutes}m
                </span>
              </div>

              <button
                onClick={() => startExam(paper)}
                className="mt-3.5 inline-flex min-h-[44px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition active:scale-[0.99] hover:bg-emerald-500"
              >
                <Play className="h-4 w-4" />
                Start {paper.title_en}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- RESULTS & TRI-LANGUAGE REVIEW ----------------
  if (phase === 'results') {
    const allItems = sectionsData.flatMap((s) => s.items);
    const totalCorrect = allItems.filter((q) => answers[q.quiz_id] === q.correct_answer).length;
    const wrongCount = allItems.length - totalCorrect;
    const scaledScore = estimateScaledScore(totalCorrect, allItems.length);
    const passed = scaledScore >= 200;

    const sectionStats = sectionsData.map((sec) => {
      const secCorrect = sec.items.filter((q) => answers[q.quiz_id] === q.correct_answer).length;
      const pct = sec.items.length > 0 ? Math.round((secCorrect / sec.items.length) * 100) : 0;
      const mappedCategory: TaskCategory =
        sec.def.id === 'listening'
          ? 'listening'
          : sec.def.id === 'reading'
            ? 'reading'
            : 'grammar_vocab';
      return { sec, secCorrect, pct, mappedCategory };
    });

    const weakest = [...sectionStats].sort((a, b) => a.pct - b.pct)[0];
    const visibleReviewItems =
      reviewFilter === 'wrong'
        ? allItems.filter((q) => answers[q.quiz_id] !== q.correct_answer)
        : allItems;

    return (
      <div className="space-y-5">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-center">
          {passed && <ConfettiBurst pieces={44} />}
          <Trophy
            className={`mx-auto h-11 w-11 ${passed ? 'text-emerald-600' : 'text-amber-500'}`}
          />
          <div className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {activePaper.title_en} · Estimated score · Pass: 200 / 250
          </div>
          <h1 className="font-mono-num mt-1 text-4xl font-bold text-slate-900">
            {scaledScore} <span className="text-xl text-slate-400">/ 250</span>
          </h1>
          <div
            className={`mt-1.5 text-sm font-bold ${passed ? 'text-emerald-700' : 'text-amber-700'}`}
          >
            {bandLabel(scaledScore)}
          </div>
          <div className="font-si mt-1 text-[13px] font-semibold text-slate-600">
            {mockEncouragementSi(scaledScore)}
          </div>
          <div className="mt-1 text-[10px] text-slate-400">
            Bands: 200–250 A2.2 (pass) · 175–199 A2.1 · 145–174 A1 · estimate only
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {totalCorrect}/{allItems.length} correct · {formatDuration(elapsedTotal)}
          </div>

          {/* Weak-Category Horizontal Analytics Chart */}
          <div className="mt-5 space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
              <span>Section Accuracy Analytics</span>
              {weakest && weakest.pct < 80 && (
                <span className="text-rose-600">Weakest: S{weakest.sec.def.number}</span>
              )}
            </div>
            {sectionStats.map(({ sec, secCorrect, pct }) => {
              const isWeak = weakest && sec.def.id === weakest.sec.def.id && pct < 80;
              return (
                <div key={sec.def.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-jp font-bold text-slate-800">
                      S{sec.def.number}: {sec.def.enTitle}
                    </span>
                    <span className="font-mono-num font-bold text-slate-700">
                      {secCorrect}/{sec.items.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      style={{ width: `${Math.max(pct > 0 ? 4 : 0, pct)}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct >= 80 ? 'bg-emerald-500' : isWeak ? 'bg-rose-500' : 'bg-amber-500'
                      }`}
                    />
                  </div>
                </div>
              );
            })}

            {weakest && weakest.pct < 100 && onPracticeCategory && (
              <button
                type="button"
                onClick={() => onPracticeCategory(weakest.mappedCategory)}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                Practice Weakest Section ({weakest.sec.def.enTitle})
              </button>
            )}
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              onClick={() => startExam(activePaper)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Retake {activePaper.title_en}
            </button>
            <button
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
            >
              All Papers
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Answer Review ({visibleReviewItems.length})
            </h2>
            <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  reviewFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                All ({allItems.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  reviewFilter === 'wrong' ? 'bg-rose-600 text-white' : 'text-slate-600'
                }`}
              >
                Wrong Only ({wrongCount})
              </button>
            </div>
          </div>

          {visibleReviewItems.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center text-xs font-semibold text-emerald-800">
              Perfect score! No wrong answers to review.
            </div>
          ) : (
            visibleReviewItems.map((q) => {
              const idx = allItems.indexOf(q);
              const chosenId = answers[q.quiz_id];
              const chosenOpt = q.options.find((o) => o.id === chosenId);
              const correctOpt = q.options.find((o) => o.id === q.correct_answer);
              const ok = chosenId === q.correct_answer;
              return (
                <div key={q.quiz_id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="flex items-start justify-between gap-2.5">
                    {(() => {
                      const matched = findMatchedImage(q.question_japanese, '', q.question_sinhala);
                      if (!matched) return null;
                      return (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-white p-0.5">
                          <img
                            src={getAuditedImageUrl(matched)}
                            alt={matched.label_en}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      );
                    })()}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="font-jp text-sm font-semibold leading-loose text-slate-900">
                        <span className="font-mono-num mr-1.5 text-slate-400">#{idx + 1}</span>
                        {renderJapaneseWithFurigana(q.question_japanese, true, q.question_furigana)}
                      </div>
                      <p className="font-si text-xs text-emerald-800">{q.question_sinhala}</p>
                      <p className="text-[11px] text-slate-500">EN: {getEnglishQuestionHint(q)}</p>
                    </div>
                    {ok ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                    <span className={ok ? 'font-semibold text-emerald-700' : 'font-semibold text-rose-700'}>
                      Your answer: {chosenOpt ? chosenOpt.text : 'Skipped'}
                    </span>
                    {!ok && correctOpt && (
                      <span className="font-semibold text-emerald-700">
                        Correct: {correctOpt.text}
                      </span>
                    )}
                  </div>
                  {q.explanation_sinhala && (
                    <p className="font-si mt-2 rounded-lg bg-slate-50 p-2 text-[11px] text-slate-700">
                      {q.explanation_sinhala}
                    </p>
                  )}
                  {!ok && onOpenSensei && (
                    <button
                      type="button"
                      onClick={() => {
                        const studiedText = [
                          `Question (JP): ${q.question_japanese}`,
                          q.question_sinhala ? `Question (SI): ${q.question_sinhala}` : '',
                          `Student chose (WRONG): ${chosenOpt ? chosenOpt.text : 'Skipped'}`,
                          `Correct answer: ${correctOpt ? correctOpt.text : q.correct_answer}`,
                          q.explanation_sinhala ? `Explanation: ${q.explanation_sinhala}` : '',
                        ]
                          .filter(Boolean)
                          .join('\n');
                        onOpenSensei(`${activePaper.title_en} · Q#${idx + 1}`, studiedText, 'coach');
                      }}
                      className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition active:scale-95 hover:bg-emerald-500"
                    >
                      <Sparkles className="h-3 w-3" /> Ask Sensei Why?
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ---------------- RUNNING: REAL JFT-BASIC CBT (JAPANESE ONLY + FURIGANA) ----------------
  const currentSec = sectionsData[sectionIdx];
  const q = currentSec.items[questionIdx];
  const isListeningSec = currentSec.def.id === 'listening';
  const isReadingSec = currentSec.def.id === 'reading';
  const isFlagged = Boolean(flagged[q.quiz_id]);
  const answeredCount = currentSec.items.filter((item) => Boolean(answers[item.quiz_id])).length;
  const totalExamAnswered = sectionsData.reduce(
    (sum, s) => sum + s.items.filter((item) => Boolean(answers[item.quiz_id])).length,
    0,
  );
  const totalExamQs = sectionsData.reduce((sum, s) => sum + s.items.length, 0);

  return (
    <div className="space-y-3.5">
      {/* Real Prometric-style CBT Header */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-3">
          <div>
            <div className="font-jp flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
              <span>{activePaper.title_en}</span>
              <span aria-hidden="true">·</span>
              <span>
                セクション {sectionIdx + 1}/{sectionsData.length}：{currentSec.def.jpTitle}
              </span>
            </div>
            <div className="font-jp mt-0.5 text-[11px] text-slate-300">
              もんだい <span className="font-mono-num font-bold text-white">{questionIdx + 1}</span>/{currentSec.items.length}
              <span className="mx-1.5 text-slate-600">|</span>
              かいとう: <span className="font-mono-num">{answeredCount}/{currentSec.items.length}</span>
              <span className="mx-1.5 text-slate-600">|</span>
              ぜんぶ: <span className="font-mono-num">{totalExamAnswered}/{totalExamQs}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono-num text-sm font-bold ${
                totalTimeLeft < 60
                  ? 'border-rose-500 bg-rose-500/25 text-rose-200 animate-pulse'
                  : totalTimeLeft < 120
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-800 text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(totalTimeLeft)}
            </div>
            <button
              onClick={() => setConfirmEndSection(true)}
              className="font-jp rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 whitespace-nowrap"
            >
              {sectionIdx < sectionsData.length - 1 ? 'つぎへ' : 'おわる'}
            </button>
          </div>
        </div>

        {/* Section Time Warning Banner (< 2 min amber / < 1 min rose) */}
        {totalTimeLeft < 120 && (
          <div
            className={`flex items-center gap-2 border-t px-3.5 py-2 text-[11px] font-bold ${
              totalTimeLeft < 60
                ? 'border-rose-500/50 bg-rose-600/30 text-rose-100'
                : 'border-amber-500/40 bg-amber-500/20 text-amber-100'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              {totalTimeLeft < 60
                ? 'Less than 1 minute left in the exam! (のこり1ぷん いか)'
                : '2 minutes remaining — review flagged questions.'}
            </span>
          </div>
        )}

        {/* Inline CBT Section End Confirmation */}
        {confirmEndSection && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs">
            <span className="font-jp font-medium text-amber-200">
              {sectionIdx < sectionsData.length - 1
                ? 'このセクションを おわりますか？（まえに もどれません）'
                : 'テストを しゅうりょうして けっかを みますか？'}
            </span>
            <div className="flex gap-2">
              <button
                onClick={sectionIdx < sectionsData.length - 1 ? advanceSection : finalizeExam}
                className="font-jp rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-500"
              >
                はい
              </button>
              <button
                onClick={() => setConfirmEndSection(false)}
                className="font-jp rounded-lg border border-slate-600 px-3 py-1 font-semibold text-slate-200 hover:bg-slate-700"
              >
                もどる
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Question Number Map */}
      <aside className="rounded-2xl border border-slate-200 bg-white p-3">
        <div className="font-jp mb-2 flex items-center justify-between text-[11px] font-bold text-slate-700">
          <span>もんだい いちらん</span>
          <span className="font-mono-num text-slate-400">
            S{sectionIdx + 1} · {currentSec.items.length}Q
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {currentSec.items.map((item, idx) => {
            const isCur = idx === questionIdx;
            const isDone = Boolean(answers[item.quiz_id]);
            const isFl = Boolean(flagged[item.quiz_id]);
            return (
              <button
                key={item.quiz_id}
                onClick={() => {
                  stopSpeaking();
                  setQuestionIdx(idx);
                }}
                className={`relative h-8 rounded-lg border font-mono-num text-xs font-bold transition ${
                  isCur
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : isDone
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {idx + 1}
                {isFl && (
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
                )}
              </button>
            );
          })}
        </div>
        <div className="font-jp mt-2.5 flex items-center gap-4 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs border border-emerald-200 bg-emerald-50" /> かいとうずみ
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> みなおす
          </span>
        </div>
      </aside>

      {/* Main CBT Question Sheet — Japanese Only with Furigana */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="font-jp mb-3 border-b border-slate-100 pb-2 text-xs font-bold text-slate-500">
          もんだい {questionIdx + 1}
        </div>

        {isListeningSec && q.audio_script_japanese && (
          <AudioPlayerWidget
            scriptJapanese={q.audio_script_japanese}
            allowTranscript={false}
            showSinhala={false}
            maxPlays={2}
          />
        )}

        {(isReadingSec || q.has_image) && !q.quiz_id.startsWith('jft_latest_rd_') && (
          <ReadingDocumentCard quiz={q} japaneseOnly />
        )}

        {/* Wordless contextual scene illustration during active CBT exam (no spoiler caption) */}
        {!isReadingSec && (() => {
          const matchedScene = findMatchedImage(
            `${q.question_japanese} ${isListeningSec ? q.audio_script_japanese || '' : ''}`,
            '',
            '',
          );
          if (!matchedScene) return null;
          return (
            <div className="mt-3 flex justify-center rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <img
                src={getAuditedImageUrl(matchedScene)}
                alt="Question context illustration"
                referrerPolicy="no-referrer"
                className="max-h-36 w-auto rounded-lg object-contain"
              />
            </div>
          );
        })()}

        {/* Question Prompt: Japanese ONLY with Furigana */}
        <div className="font-jp mt-4 whitespace-pre-line text-base font-bold leading-loose text-slate-900">
          {renderJapaneseWithFurigana(
            stripNonJapanese(q.question_japanese),
            true,
            q.question_furigana,
          )}
        </div>

        {/* Options: Japanese ONLY with Furigana */}
        <div className="mt-5 space-y-2">
          {q.options.map((opt, idx) => {
            const selected = answers[q.quiz_id] === opt.id;
            const cleanJp = splitOptionText(opt.text).jp;
            const displayOpt =
              opt.id === 'True' ? '◯' : opt.id === 'False' ? '✕' : String(idx + 1);
            return (
              <button
                key={opt.id}
                onClick={() => setAnswers((prev) => ({ ...prev, [q.quiz_id]: opt.id }))}
                className={`flex w-full items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition ${
                  selected
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                    selected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {displayOpt}
                </span>
                <span className="font-jp text-sm font-medium leading-loose">
                  {renderJapaneseWithFurigana(cleanJp, true)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Prometric Bottom Controls */}
        <div className="mt-6 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
          <button
            disabled={questionIdx === 0}
            onClick={() => {
              stopSpeaking();
              setQuestionIdx((i) => Math.max(0, i - 1));
            }}
            className="font-jp inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> まえへ
          </button>

          <button
            onClick={() =>
              setFlagged((prev) => ({ ...prev, [q.quiz_id]: !prev[q.quiz_id] }))
            }
            className={`font-jp inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              isFlagged
                ? 'border-amber-400 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            {isFlagged ? 'みなおし' : 'チェック'}
          </button>

          {questionIdx < currentSec.items.length - 1 ? (
            <button
              onClick={() => {
                stopSpeaking();
                setQuestionIdx((i) => i + 1);
              }}
              className="font-jp inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              つぎへ <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => setConfirmEndSection(true)}
              className="font-jp rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              {sectionIdx < sectionsData.length - 1 ? 'しゅうりょう' : 'けっか'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

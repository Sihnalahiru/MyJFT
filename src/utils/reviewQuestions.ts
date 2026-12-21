// Rebuilds a reviewable question from an SRS item id, whichever bank the
// original question came from (Essential quiz, counters, Reading,
// Conversation, or the Irodori quiz bank used by Practice/Mock/Listening).

import type { NormalizedQuiz } from '../types';
import { ESSENTIAL_VOCABULARY } from '../data/essentialVocabulary';
import { COUNTER_TYPES } from '../data/counters';
import { READING_PASSAGES } from '../data/readingComprehension';
import { CONVERSATION_QUESTIONS } from '../data/conversation';
import { KANJI_PAPER_QUESTIONS } from '../data/kanjiPaper';
import { shuffleArray } from './format';

export interface ReviewQuestion {
  id: string;
  kindLabel: string;
  prompt: string;
  promptSub?: string;
  promptSi?: boolean;
  /** Extra context block (reading passage lines / dialogue). */
  context?: string;
  options: string[];
  correct: string;
  explanation: string;
  speakText?: string;
}

function essentialQuestion(id: string): ReviewQuestion | null {
  const counterMatch = id.match(/^essential-quiz-counter-(.+)-(\d+)$/);
  if (counterMatch) {
    const counter = COUNTER_TYPES.find((c) => c.id === counterMatch[1]);
    const n = Number(counterMatch[2]);
    const reading = counter?.readings[n - 1];
    if (!counter || !reading) return null;
    const distractors = shuffleArray(
      COUNTER_TYPES.filter((c) => c.id !== counter.id)
        .map((c) => c.readings[n - 1].kana)
        .filter((k) => k !== reading.kana),
    ).slice(0, 3);
    return {
      id,
      kindLabel: '🔢 Counter',
      prompt: `${n} ${counter.exampleNounJp}`,
      promptSub: `${counter.exampleNounSi} ${n}ක් — හරි කියවීම තෝරන්න (${counter.symbol})`,
      options: shuffleArray([reading.kana, ...distractors]),
      correct: reading.kana,
      explanation: `${reading.jp} = ${reading.kana} (${reading.romaji})${reading.irregular ? ' ⭐ විශේෂ කියවීමක්' : ''}`,
      speakText: reading.kana,
    };
  }

  const wordMatch = id.match(/^essential-quiz-(essential-.+)-(jp2si|si2jp|listen)$/);
  if (!wordMatch) return null;
  const word = ESSENTIAL_VOCABULARY.find((w) => w.id === wordMatch[1]);
  if (!word) return null;
  const pool = ESSENTIAL_VOCABULARY.filter((w) => w.category === word.category && w.id !== word.id);
  const distractors = shuffleArray(pool).slice(0, 3);
  const kind = wordMatch[2];
  if (kind === 'jp2si') {
    return {
      id,
      kindLabel: '🇯🇵 → 🇱🇰 තේරුම',
      prompt: word.jp,
      promptSub: `${word.reading} · ${word.romaji} — තේරුම මොකක්ද?`,
      options: shuffleArray([word.si, ...distractors.map((d) => d.si)]),
      correct: word.si,
      explanation: `${word.jp}（${word.reading}）= ${word.si}`,
      speakText: word.reading,
    };
  }
  if (kind === 'si2jp') {
    return {
      id,
      kindLabel: '🇱🇰 → 🇯🇵 වචනය',
      prompt: word.si,
      promptSub: 'ජපන් වචනය මොකක්ද?',
      promptSi: true,
      options: shuffleArray([word.jp, ...distractors.map((d) => d.jp)]),
      correct: word.jp,
      explanation: `${word.si} = ${word.jp}（${word.reading}）`,
      speakText: word.reading,
    };
  }
  return {
    id,
    kindLabel: '🎧 Listening',
    prompt: '🔊',
    promptSub: 'ඇහෙන වචනය තෝරන්න (tap Listen)',
    options: shuffleArray([word.jp, ...distractors.map((d) => d.jp)]),
    correct: word.jp,
    explanation: `ඇහුණේ: ${word.jp}（${word.reading}）= ${word.si}`,
    speakText: word.reading,
  };
}

function readingQuestion(id: string): ReviewQuestion | null {
  for (const passage of READING_PASSAGES) {
    const q = passage.questions.find((x) => x.id === id);
    if (q) {
      return {
        id,
        kindLabel: '📰 Reading',
        prompt: q.questionJp,
        promptSub: q.questionSi,
        context: passage.lines.join('\n'),
        options: q.options,
        correct: q.options[q.correctIndex],
        explanation: q.explanationSi,
      };
    }
  }
  return null;
}

function conversationQuestion(id: string): ReviewQuestion | null {
  const q = CONVERSATION_QUESTIONS.find((x) => x.id === id);
  if (!q) return null;
  return {
    id,
    kindLabel: '💬 Conversation',
    prompt: q.dialogueJp,
    promptSub: q.situationSi,
    options: q.options,
    correct: q.options[q.correctIndex],
    explanation: q.explanationSi,
    speakText: q.correctLineJp,
  };
}

function kanjiPaperQuestion(id: string): ReviewQuestion | null {
  const q = KANJI_PAPER_QUESTIONS.find((x) => x.id === id);
  if (!q) return null;
  const options = q.options.map((o) => o.text);
  return {
    id,
    kindLabel: '📌 Kanji Paper',
    prompt: q.sentence.replace(/[【】]/g, ''),
    promptSub: q.si,
    options: shuffleArray(options),
    correct: options[q.correctIndex],
    explanation: q.explanationSi,
    speakText: q.speakText,
  };
}

function bankQuestion(id: string, quizzes: NormalizedQuiz[]): ReviewQuestion | null {
  const q = quizzes.find((x) => x.quiz_id === id);
  if (!q) return null;
  const correct = q.options.find((o) => o.id === q.correct_answer)?.text;
  if (!correct) return null;
  const isListening = q.task_category === 'listening';
  return {
    id,
    kindLabel: isListening ? '🎧 Listening' : q.task_category === 'reading' ? '📰 Reading' : '❓ Practice',
    prompt: isListening ? '🔊' : q.question_japanese,
    promptSub: q.question_sinhala || undefined,
    options: q.options.map((o) => o.text),
    correct,
    explanation:
      q.explanation_sinhala ||
      (q.audio_script_sinhala ? `ඇහුණේ: ${q.audio_script_sinhala}` : `නිවැරදි පිළිතුර: ${correct}`),
    speakText: q.audio_script_japanese || undefined,
  };
}

export function buildReviewQuestion(
  id: string,
  quizzes: NormalizedQuiz[],
): ReviewQuestion | null {
  if (id.startsWith('essential-quiz-')) return essentialQuestion(id);
  if (id.startsWith('reading-')) return readingQuestion(id);
  if (id.startsWith('conversation-')) return conversationQuestion(id);
  if (id.startsWith('kanji-paper-')) return kanjiPaperQuestion(id);
  return bankQuestion(id, quizzes);
}

export type BookId = 'starter' | 'elem1' | 'elem2';
export type TaskCategory = 'listening' | 'reading' | 'grammar_vocab';

export interface QuizOption {
  id: string;
  text: string;
}

export interface NormalizedQuiz {
  quiz_id: string;
  book_id: BookId;
  book_label: string;
  lesson: number;
  can_do_id: string;
  can_do_title_sinhala: string;
  task_category: TaskCategory;
  question_type: 'multiple_choice' | 'true_false';
  has_audio: boolean;
  audio_track: string | null;
  has_image: boolean;
  image_file: string | null;
  image_alt: string | null;
  question_japanese: string;
  question_furigana: string | null;
  question_sinhala: string;
  options: QuizOption[];
  correct_answer: string;
  audio_script_japanese: string | null;
  audio_script_sinhala: string | null;
  explanation_sinhala: string;
}

export interface KanjiEntry {
  id: string;
  kanji: string;
  grade_level: string;
  lesson: number;
  stroke_count: number;
  radical: string;
  readings: {
    onyomi: { kana: string; romaji: string };
    kunyomi: { kana: string; romaji: string };
  };
  meanings: {
    english: string;
    sinhala: string;
  };
}

export interface KanaEntry {
  romaji: string;
  hiragana: string;
  katakana: string;
  category: 'seion' | 'dakuon' | 'handakuon';
}

export interface AudioTrack {
  id: string;
  filename: string;
  url: string;
  type: 'grammar' | 'vocabulary';
  book_id: BookId;
  lesson: number;
  label: string;
}

export interface GrammarImage {
  filename: string;
  url: string;
  book_id: BookId;
  index: number;
}

export interface GrammarPdf {
  id: string;
  title: string;
  subtitle: string;
  filename: string;
  url: string;
  size_bytes: number;
}

export interface VocabRecord {
  id: string;
  book_id: BookId;
  lesson: number;
  topic: string;
  jp: string;
  furigana: string;
  romaji: string;
  en: string;
  si: string;
  source: 'core' | 'quiz' | 'kanji';
  image_url: string | null;
  audio_url: string | null;
  audio_label: string | null;
}

export interface CurriculumSummary {
  total_quizzes: number;
  by_book: Record<BookId, number>;
  by_category: Record<TaskCategory, number>;
  total_kanji: number;
  total_kana: number;
  total_grammar_audio: number;
  total_vocab_audio: number;
  total_grammar_images: number;
  total_vocabulary: number;
  vocab_by_book: Record<BookId, number>;
  pdfs: GrammarPdf[];
}

/** One spaced-repetition item: a question id scheduled for review. */
export interface SrsItem {
  /** Question id as recorded in `answered` (essential-quiz-…, reading-…, conversation-…, quiz bank id). */
  id: string;
  /** Local date key (yyyy-mm-dd) the item becomes due. */
  due: string;
  /** Interval stage: 0 → +1 day, 1 → +3 days, 2 → +7 days, 3 → graduated (kept briefly). */
  stage: number;
  updatedAt: number;
}

/** Cloud-synced copy of the daily-target / 30-day-plan state (bounded). */
export interface DailySyncState {
  planStart: string;
  days: Record<
    string,
    {
      counts: Record<string, number>;
      counted: string[];
    }
  >;
}

export interface UserProgress {
  answered: Record<string, { selected: string; correct: boolean; timestamp: number }>;
  learnedKanji: string[];
  reviewKanji: string[];
  kanaMastered: string[];
  vocabMastered?: string[];
  mockExams: Array<{
    id: string;
    date: string;
    score: number;
    total: number;
    durationSec: number;
    books: BookId[];
    /** Estimated scaled score /250 (newer mocks only). */
    scaledScore?: number;
    /** Per-section % correct: [script_vocab, conv_expr, listening, reading]. */
    sectionPct?: number[];
  }>;
  /** Spaced-repetition schedule (synced when Firestore rules allow). */
  srsItems?: SrsItem[];
  /** Daily-target state copy for cross-device sync (synced when rules allow). */
  dailySync?: DailySyncState;
}


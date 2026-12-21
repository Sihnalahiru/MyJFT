import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VOCABULARY_LIST } from '../src/data/vocabulary';
import type {
  AudioTrack,
  BookId,
  CurriculumSummary,
  GrammarImage,
  GrammarPdf,
  KanaEntry,
  KanjiEntry,
  NormalizedQuiz,
  TaskCategory,
  VocabRecord,
} from '../src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_DIR = path.join(DIST_DIR, 'data');
const MEDIA_DIR = path.join(DIST_DIR, 'media');

// Ensure output directories exist
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(MEDIA_DIR, { recursive: true });

function normalizeTaskCategory(taskType?: string): TaskCategory {
  const t = (taskType || '').toLowerCase();
  if (t.includes('listening')) return 'listening';
  if (t.includes('reading')) return 'reading';
  return 'grammar_vocab';
}

function getBookMeta(relPath: string): { id: BookId; label: string } {
  if (relPath.includes('Book 2')) return { id: 'elem1', label: 'Elementary 1 (A2.1)' };
  if (relPath.includes('Book 3')) return { id: 'elem2', label: 'Elementary 2 (A2.2)' };
  return { id: 'starter', label: 'Starter (A1)' };
}

function codeToBook(code: string): BookId {
  if (code === 'Y') return 'elem1';
  if (code === 'Z') return 'elem2';
  return 'starter';
}

function copyDirRecursive(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(src, dest, { recursive: true, force: true });
}

function loadQuizzes(): NormalizedQuiz[] {
  const quizRoot = path.join(ROOT_DIR, 'Quiz');
  if (!fs.existsSync(quizRoot)) return [];

  const results: NormalizedQuiz[] = [];
  for (const bookDir of fs.readdirSync(quizRoot).sort()) {
    const fullBookDir = path.join(quizRoot, bookDir);
    if (!fs.statSync(fullBookDir).isDirectory()) continue;
    const { id: bookId, label: bookLabel } = getBookMeta(bookDir);

    const files = fs
      .readdirSync(fullBookDir)
      .filter((f) => f.endsWith('.json'))
      .sort();

    for (const file of files) {
      const raw = JSON.parse(fs.readFileSync(path.join(fullBookDir, file), 'utf8'));
      const items = Array.isArray(raw.quiz_data)
        ? raw.quiz_data
        : Array.isArray(raw.quizzes)
          ? raw.quizzes
          : [];

      for (const q of items) {
        const qText = q.question_text || q.question || {};
        const options = Array.isArray(q.options) ? q.options : [];
        const qType =
          q.question_type === 'true_false' ||
          q.task_type === 'listening_true_false' ||
          options.some((o: { id?: string }) => o.id === 'True' || o.id === 'False')
            ? 'true_false'
            : 'multiple_choice';

        results.push({
          quiz_id: String(q.quiz_id || `${bookId}_${results.length}`),
          book_id: bookId,
          book_label: bookLabel,
          lesson: Number(q.lesson || 1),
          can_do_id: String(q.can_do_id || ''),
          can_do_title_sinhala: String(q.can_do_title_sinhala || ''),
          task_category: normalizeTaskCategory(q.task_type),
          question_type: qType,
          has_audio: Boolean(q.media?.has_audio || q.audio_script?.japanese),
          audio_track: q.media?.audio_track || null,
          has_image: Boolean(q.media?.has_image || q.media?.image_file),
          image_file: q.media?.image_file ? String(q.media.image_file) : null,
          image_alt: q.media?.alt_text ? String(q.media.alt_text) : null,
          question_japanese: String(qText.japanese || ''),
          question_furigana: qText.furigana ? String(qText.furigana) : null,
          question_sinhala: String(qText.sinhala || ''),
          options: options.map((o: { id?: string; text?: string }) => ({
            id: String(o.id || ''),
            text: String(o.text || ''),
          })),
          correct_answer: String(q.correct_answer || ''),
          audio_script_japanese: q.audio_script?.japanese ? String(q.audio_script.japanese) : null,
          audio_script_sinhala: q.audio_script?.sinhala ? String(q.audio_script.sinhala) : null,
          explanation_sinhala: String(q.explanation_sinhala || ''),
        });
      }
    }
  }

  return results.sort((a, b) => {
    const order: Record<BookId, number> = { starter: 0, elem1: 1, elem2: 2 };
    if (order[a.book_id] !== order[b.book_id]) return order[a.book_id] - order[b.book_id];
    if (a.lesson !== b.lesson) return a.lesson - b.lesson;
    return a.quiz_id.localeCompare(b.quiz_id);
  });
}

function loadKanji(): KanjiEntry[] {
  const filePath = path.join(ROOT_DIR, 'Kanji', 'irodori_kanji_all_400.json');
  if (!fs.existsSync(filePath)) return [];
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const list = Array.isArray(raw.kanji_list) ? raw.kanji_list : [];
  return list.map((k: Record<string, any>) => ({
    id: String(k.id),
    kanji: String(k.kanji),
    grade_level: String(k.grade_level || ''),
    lesson: Number(k.lesson || 1),
    stroke_count: Number(k.stroke_count || 0),
    radical: String(k.radical || ''),
    readings: {
      onyomi: {
        kana: String(k.readings?.onyomi?.kana || ''),
        romaji: String(k.readings?.onyomi?.romaji || ''),
      },
      kunyomi: {
        kana: String(k.readings?.kunyomi?.kana || ''),
        romaji: String(k.readings?.kunyomi?.romaji || ''),
      },
    },
    meanings: {
      english: String(k.meanings?.english || ''),
      sinhala: String(k.meanings?.sinhala || ''),
    },
  }));
}

function loadAlphabet(): KanaEntry[] {
  const filePath = path.join(ROOT_DIR, 'Alphabet', 'Alphabet.json');
  if (!fs.existsSync(filePath)) return [];
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return Array.isArray(raw.characters) ? raw.characters : [];
}

function loadAudioTracks(): AudioTrack[] {
  const tracks: AudioTrack[] = [];
  const grammarDir = path.join(ROOT_DIR, 'assets', 'audio', 'grammar');
  if (fs.existsSync(grammarDir)) {
    for (const filename of fs.readdirSync(grammarDir).filter((f) => f.endsWith('.mp3')).sort()) {
      const m = filename.match(/^GWS_([XYZ])_L(\d+)_(.+)\.mp3$/i);
      const bookId = m ? codeToBook(m[1].toUpperCase()) : 'starter';
      const lesson = m ? Number(m[2]) : 1;
      const suffix = m ? m[3].replace(/_/g, ' ') : filename.replace('.mp3', '');
      tracks.push({
        id: `g_${filename}`,
        filename,
        url: `./media/audio/grammar/${encodeURIComponent(filename)}`,
        type: 'grammar',
        book_id: bookId,
        lesson,
        label: `Grammar L${String(lesson).padStart(2, '0')} • Track ${suffix}`,
      });
    }
  }

  const vocabDir = path.join(ROOT_DIR, 'assets', 'audio', 'vocabulary');
  if (fs.existsSync(vocabDir)) {
    for (const filename of fs.readdirSync(vocabDir).filter((f) => f.endsWith('.mp3')).sort()) {
      const m = filename.match(/^wordlist_([XYZ])_(\d+)-(.+)\.mp3$/i);
      const bookId = m ? codeToBook(m[1].toUpperCase()) : 'starter';
      const lesson = m ? Number(m[2]) : 1;
      const part = m ? m[3] : filename.replace('.mp3', '');
      tracks.push({
        id: `v_${filename}`,
        filename,
        url: `./media/audio/vocabulary/${encodeURIComponent(filename)}`,
        type: 'vocabulary',
        book_id: bookId,
        lesson,
        label: `Word List L${String(lesson).padStart(2, '0')} • Part ${part}`,
      });
    }
  }

  return tracks;
}

function loadGrammarImages(): GrammarImage[] {
  const dirs: Array<{ dir: string; book_id: BookId; urlPrefix: string }> = [
    { dir: 'Book_1_Grammar_images', book_id: 'starter', urlPrefix: './media/grammar-images/book1' },
    { dir: 'Book_2_Grammar_images', book_id: 'elem1', urlPrefix: './media/grammar-images/book2' },
    { dir: 'Book_3_Grammar_images', book_id: 'elem2', urlPrefix: './media/grammar-images/book3' },
  ];

  const all: GrammarImage[] = [];
  for (const d of dirs) {
    const full = path.join(ROOT_DIR, 'assets', d.dir);
    if (!fs.existsSync(full)) continue;
    const files = fs
      .readdirSync(full)
      .filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f))
      .sort((a, b) => {
        const na = parseInt(a, 10);
        const nb = parseInt(b, 10);
        if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
        return a.localeCompare(b);
      });

    for (const filename of files) {
      const idx = parseInt(filename, 10);
      all.push({
        filename,
        url: `${d.urlPrefix}/${encodeURIComponent(filename)}`,
        book_id: d.book_id,
        index: Number.isNaN(idx) ? 0 : idx,
      });
    }
  }
  return all;
}

function loadPdfs(): GrammarPdf[] {
  const specs = [
    {
      id: 'all',
      title: 'All Grammar Reference',
      subtitle: 'Complete combined Irodori grammar notes',
      filename: 'Grammar_all.pdf',
    },
    {
      id: 'ws_x',
      title: 'Grammar Worksheets — Starter (X)',
      subtitle: 'Book 1 (A1) printable practice worksheets',
      filename: 'Grammar_Worksheets_X.pdf',
    },
    {
      id: 'ws_y',
      title: 'Grammar Worksheets — Elementary 1 (Y)',
      subtitle: 'Book 2 (A2.1) printable practice worksheets',
      filename: 'Grammar_Worksheets_Y.pdf',
    },
  ];

  const pdfs: GrammarPdf[] = [];
  for (const s of specs) {
    const full = path.join(ROOT_DIR, s.filename);
    if (fs.existsSync(full)) {
      pdfs.push({
        id: s.id,
        title: s.title,
        subtitle: s.subtitle,
        filename: s.filename,
        url: `./media/pdfs/${encodeURIComponent(s.filename)}`,
        size_bytes: fs.statSync(full).size,
      });
    }
  }
  return pdfs;
}

function pickBookImage(
  imagesByBook: Record<BookId, GrammarImage[]>,
  bookId: BookId,
  lesson: number,
  offset: number,
): string | null {
  const list = imagesByBook[bookId];
  if (!list || list.length === 0) return null;
  const clampedLesson = Math.max(1, Math.min(18, lesson || 1));
  const start = Math.floor(((clampedLesson - 1) / 18) * list.length);
  const idx = (start + (offset % Math.max(1, Math.min(10, list.length)))) % list.length;
  return list[idx]?.url || list[0].url;
}

function pickVocabAudio(
  vocabAudioByBook: Record<BookId, AudioTrack[]>,
  bookId: BookId,
  lesson: number,
): { url: string | null; label: string | null } {
  const list = vocabAudioByBook[bookId];
  if (!list || list.length === 0) return { url: null, label: null };
  const exact = list.find((t) => t.lesson === lesson);
  if (exact) return { url: exact.url, label: exact.label };
  const sorted = [...list].sort((a, b) => Math.abs(a.lesson - lesson) - Math.abs(b.lesson - lesson));
  return { url: sorted[0].url, label: sorted[0].label };
}

function kanjiGradeToBook(grade: string): BookId {
  const g = grade.toLowerCase();
  if (g.includes('elementary 2')) return 'elem2';
  if (g.includes('elementary')) return 'elem1';
  return 'starter';
}

function loadVocabulary(
  quizzes: NormalizedQuiz[],
  kanji: KanjiEntry[],
  audioTracks: AudioTrack[],
  images: GrammarImage[],
): VocabRecord[] {
  const imagesByBook: Record<BookId, GrammarImage[]> = {
    starter: images.filter((i) => i.book_id === 'starter').sort((a, b) => a.index - b.index),
    elem1: images.filter((i) => i.book_id === 'elem1').sort((a, b) => a.index - b.index),
    elem2: images.filter((i) => i.book_id === 'elem2').sort((a, b) => a.index - b.index),
  };

  const vocabAudioByBook: Record<BookId, AudioTrack[]> = {
    starter: audioTracks.filter((a) => a.type === 'vocabulary' && a.book_id === 'starter'),
    elem1: audioTracks.filter((a) => a.type === 'vocabulary' && a.book_id === 'elem1'),
    elem2: audioTracks.filter((a) => a.type === 'vocabulary' && a.book_id === 'elem2'),
  };

  const seen = new Set<string>();
  const records: VocabRecord[] = [];
  let imgCounter = 0;

  for (const w of VOCABULARY_LIST) {
    const key = w.jp.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const audio = pickVocabAudio(vocabAudioByBook, w.book_id, w.lesson);
    records.push({
      id: w.id,
      book_id: w.book_id,
      lesson: w.lesson,
      topic: w.topic,
      jp: w.jp,
      furigana: w.furigana,
      romaji: w.romaji,
      en: w.en,
      si: w.si,
      source: 'core',
      image_url: pickBookImage(imagesByBook, w.book_id, w.lesson, imgCounter++),
      audio_url: audio.url,
      audio_label: audio.label,
    });
  }

  for (const k of kanji) {
    const key = k.kanji.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const bookId = kanjiGradeToBook(k.grade_level);
    const lesson = Math.max(1, Math.min(18, k.lesson || 1));
    const audio = pickVocabAudio(vocabAudioByBook, bookId, lesson);
    const reading = [k.readings.kunyomi.kana, k.readings.onyomi.kana].filter(Boolean).join(' / ');
    const romaji = [k.readings.kunyomi.romaji, k.readings.onyomi.romaji].filter(Boolean).join(' / ');
    records.push({
      id: `vk_${k.id}`,
      book_id: bookId,
      lesson,
      topic: 'Kanji Vocabulary',
      jp: k.kanji,
      furigana: reading || k.kanji,
      romaji: romaji || '',
      en: k.meanings.english,
      si: k.meanings.sinhala,
      source: 'kanji',
      image_url: pickBookImage(imagesByBook, bookId, lesson, imgCounter++),
      audio_url: audio.url,
      audio_label: audio.label,
    });
  }

  for (const q of quizzes) {
    const topicLabel = q.can_do_title_sinhala
      ? q.can_do_title_sinhala.slice(0, 34) + (q.can_do_title_sinhala.length > 34 ? '…' : '')
      : `Lesson ${q.lesson} Phrases`;
    for (const opt of q.options) {
      const m = String(opt.text || '').match(/^([^(]+)\(([^)]+)\)\s*$/);
      if (!m) continue;
      const jp = m[1].trim();
      const si = m[2].trim();
      if (!jp || !si || jp.length > 28 || seen.has(jp)) continue;
      seen.add(jp);
      const audio = pickVocabAudio(vocabAudioByBook, q.book_id, q.lesson);
      records.push({
        id: `vq_${records.length + 1}`,
        book_id: q.book_id,
        lesson: Math.max(1, Math.min(18, q.lesson || 1)),
        topic: topicLabel,
        jp,
        furigana: '',
        romaji: '',
        en:
          q.task_category === 'listening'
            ? 'Listening Expression'
            : q.task_category === 'reading'
              ? 'Reading Expression'
              : 'Lesson Expression',
        si,
        source: 'quiz',
        image_url: pickBookImage(imagesByBook, q.book_id, q.lesson, imgCounter++),
        audio_url: audio.url,
        audio_label: audio.label,
      });
    }
  }

  return records.sort((a, b) => {
    const order: Record<BookId, number> = { starter: 0, elem1: 1, elem2: 2 };
    if (order[a.book_id] !== order[b.book_id]) return order[a.book_id] - order[b.book_id];
    if (a.lesson !== b.lesson) return a.lesson - b.lesson;
    const sOrder = { core: 0, kanji: 1, quiz: 2 };
    return sOrder[a.source] - sOrder[b.source];
  });
}

const quizzes = loadQuizzes();
const kanji = loadKanji();
const alphabet = loadAlphabet();
const audioTracks = loadAudioTracks();
const grammarImages = loadGrammarImages();
const pdfs = loadPdfs();
const vocabulary = loadVocabulary(quizzes, kanji, audioTracks, grammarImages);

const summary: CurriculumSummary = {
  total_quizzes: quizzes.length,
  by_book: {
    starter: quizzes.filter((q) => q.book_id === 'starter').length,
    elem1: quizzes.filter((q) => q.book_id === 'elem1').length,
    elem2: quizzes.filter((q) => q.book_id === 'elem2').length,
  },
  by_category: {
    listening: quizzes.filter((q) => q.task_category === 'listening').length,
    reading: quizzes.filter((q) => q.task_category === 'reading').length,
    grammar_vocab: quizzes.filter((q) => q.task_category === 'grammar_vocab').length,
  },
  total_kanji: kanji.length,
  total_kana: alphabet.length,
  total_grammar_audio: audioTracks.filter((a) => a.type === 'grammar').length,
  total_vocab_audio: audioTracks.filter((a) => a.type === 'vocabulary').length,
  total_grammar_images: grammarImages.length,
  total_vocabulary: vocabulary.length,
  vocab_by_book: {
    starter: vocabulary.filter((v) => v.book_id === 'starter').length,
    elem1: vocabulary.filter((v) => v.book_id === 'elem1').length,
    elem2: vocabulary.filter((v) => v.book_id === 'elem2').length,
  },
  pdfs,
};

// Write static JSON bundles into dist/data/
fs.writeFileSync(path.join(DATA_DIR, 'summary.json'), JSON.stringify(summary));
fs.writeFileSync(path.join(DATA_DIR, 'quizzes.json'), JSON.stringify(quizzes));
fs.writeFileSync(path.join(DATA_DIR, 'kanji.json'), JSON.stringify(kanji));
fs.writeFileSync(path.join(DATA_DIR, 'alphabet.json'), JSON.stringify(alphabet));
fs.writeFileSync(path.join(DATA_DIR, 'audio.json'), JSON.stringify(audioTracks));
fs.writeFileSync(path.join(DATA_DIR, 'grammar-images.json'), JSON.stringify(grammarImages));
fs.writeFileSync(path.join(DATA_DIR, 'vocabulary.json'), JSON.stringify(vocabulary));

// Copy media assets directly into dist/media/
copyDirRecursive(path.join(ROOT_DIR, 'assets', 'audio', 'grammar'), path.join(MEDIA_DIR, 'audio', 'grammar'));
copyDirRecursive(
  path.join(ROOT_DIR, 'assets', 'audio', 'vocabulary'),
  path.join(MEDIA_DIR, 'audio', 'vocabulary'),
);
copyDirRecursive(
  path.join(ROOT_DIR, 'assets', 'Book_1_Grammar_images'),
  path.join(MEDIA_DIR, 'grammar-images', 'book1'),
);
copyDirRecursive(
  path.join(ROOT_DIR, 'assets', 'Book_2_Grammar_images'),
  path.join(MEDIA_DIR, 'grammar-images', 'book2'),
);
copyDirRecursive(
  path.join(ROOT_DIR, 'assets', 'Book_3_Grammar_images'),
  path.join(MEDIA_DIR, 'grammar-images', 'book3'),
);

const pdfOutDir = path.join(MEDIA_DIR, 'pdfs');
fs.mkdirSync(pdfOutDir, { recursive: true });
for (const p of pdfs) {
  fs.copyFileSync(path.join(ROOT_DIR, p.filename), path.join(pdfOutDir, p.filename));
}

// Create .nojekyll inside dist/ so GitHub Pages skips Jekyll processing
fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '');

console.log(
  `Static export complete: ${quizzes.length} quizzes, ${kanji.length} kanji, ${vocabulary.length} vocab, ${audioTracks.length} MP3s, ${grammarImages.length} images, ${pdfs.length} PDFs.`,
);

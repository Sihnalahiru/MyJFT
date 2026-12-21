import { GRAMMAR_NOTES } from '../data/grammarNotes';
import { JAPANESE_PARTICLES } from '../data/particlesAndPhrases';

export interface LocalSenseiInput {
  section: string;
  topic?: string;
  studiedText?: string;
  userQuestion?: string;
}

/**
 * Generates an immediate, accurate Sinhala + Japanese + English Sensei review
 * locally from the verified MyJFT curriculum whenever the server Gemini endpoint
 * is unavailable (e.g., static GitHub Pages hosting or offline use).
 */
export function buildLocalSenseiReview(input: LocalSenseiInput): string {
  const { section, topic = '', studiedText = '', userQuestion = '' } = input;
  const searchKey = `${topic} ${studiedText}`.toLowerCase();

  // Check if user is studying a specific Grammar Pattern
  const matchedGrammar = GRAMMAR_NOTES.find(
    (g) =>
      searchKey.includes(g.pattern.toLowerCase()) ||
      searchKey.includes(g.title_en.toLowerCase()) ||
      topic.toLowerCase().includes(g.id.toLowerCase()),
  );

  // Check if user is studying a specific Particle
  const matchedParticle = JAPANESE_PARTICLES.find(
    (p) =>
      topic.includes(`Particle: ${p.particle}`) ||
      searchKey.includes(`(${p.reading.toLowerCase()})`),
  );

  if (userQuestion.trim()) {
    if (matchedGrammar) {
      const exList = matchedGrammar.examples
        .slice(0, 3)
        .map((e, i) => `${i + 1}. ${e.jp} (${e.romaji})\n   → ${e.si}`)
        .join('\n');
      return `せんせい (Offline Study Guide):\n"${userQuestion}" ගැන ${matchedGrammar.pattern} (${matchedGrammar.title_en}) රටාවට අදාළ ප්‍රධාන සටහන:\n\n• Formula: ${matchedGrammar.structure}\n• තේරුම: ${matchedGrammar.explanation_si}\n• Exam Tip: ${matchedGrammar.tip_si}\n\nඋදාහරණ:\n${exList}`;
    }
    if (matchedParticle) {
      const exList = matchedParticle.examples
        .slice(0, 3)
        .map((e, i) => `${i + 1}. ${e.jp} (${e.romaji})\n   → ${e.si}`)
        .join('\n');
      return `せんせい (Offline Study Guide):\n"${userQuestion}" ගැන ${matchedParticle.particle} (${matchedParticle.reading}) නිපාතය:\n\n• කාර්යය: ${matchedParticle.role_si} (${matchedParticle.role_en})\n• භාවිතය: ${matchedParticle.usage_si}\n• වැළකිය යුතු වැරැද්ද: ${matchedParticle.mistake_si}\n\nඋදාහරණ:\n${exList}`;
    }
    return `せんせい (Offline Study Guide):\n"${userQuestion}" ප්‍රශ්නය සඳහා ${section} කොටසේ මූලික උපදෙස:\n\n1. ජපන් වාක්‍යය ශබ්ද නගා කියවන්න (Say / Audio බටනය ඔබන්න).\n2. නිපාත (は / が / を / に / で) වෙන වෙනම හඳුනාගෙන සිංහල තේරුම සමඟ ගළපන්න.\n3. Mock Exam වලදී මේ රටාවේ සමාන ප්‍රශ්න නැවත පුහුණු වන්න.\n\n(Live AI chat සඳහා AI Studio server app එක භාවිතා කරන්න.)`;
  }

  if (matchedGrammar) {
    const q1 = matchedGrammar.examples[0];
    const q2 = matchedGrammar.examples[1] || matchedGrammar.examples[0];
    return [
      `こんにちは！AI せんせい සමාලෝචනය — ${matchedGrammar.pattern}`,
      `සාරාංශය: ${matchedGrammar.title_si} (${matchedGrammar.title_en})`,
      '',
      'වැදගත් කරුණු 3ක්:',
      `1. Formula: ${matchedGrammar.structure}`,
      `2. ${matchedGrammar.explanation_si}`,
      `3. උදාහරණය: ${q1.jp} (${q1.romaji}) → ${q1.si}`,
      '',
      `නොකළ යුතු වැරැද්ද (Exam Tip): ${matchedGrammar.tip_si}`,
      '',
      'Mini Check:',
      `1. "${q1.si}" ජපන් භාෂාවෙන් කියන්නේ කෙසේද?`,
      `2. "${q2.jp}" හි සිංහල තේරුම කුමක්ද?`,
      `පිළිතුරු: 1) ${q1.jp}  |  2) ${q2.si}`,
    ].join('\n');
  }

  if (matchedParticle) {
    const q1 = matchedParticle.examples[0];
    const q2 = matchedParticle.examples[1] || matchedParticle.examples[0];
    return [
      `こんにちは！AI せんせい සමාලෝචනය — ${matchedParticle.particle} (${matchedParticle.reading})`,
      `සාරාංශය: ${matchedParticle.role_si} (${matchedParticle.role_en})`,
      '',
      'වැදගත් කරුණු 3ක්:',
      `1. භාවිතය: ${matchedParticle.usage_si}`,
      `2. උදාහරණය 1: ${q1.jp} (${q1.romaji}) → ${q1.si}`,
      `3. උදාහරණය 2: ${q2.jp} (${q2.romaji}) → ${q2.si}`,
      '',
      `නොකළ යුතු වැරැද්ද: ${matchedParticle.mistake_si}`,
      '',
      'Mini Check:',
      `1. "${q1.si}" කියන්නේ ${matchedParticle.particle} යොදා කොහොමද?`,
      `2. "${q2.jp}" හි තේරුම කුමක්ද?`,
      `පිළිතුරු: 1) ${q1.jp}  |  2) ${q2.si}`,
    ].join('\n');
  }

  const lines = studiedText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 4);

  return [
    `こんにちは！せんせい සමාලෝචනය — ${topic || section}`,
    `සාරාංශය: ඔබ දැන් ${section} කොටස සාර්ථකව අධ්‍යයනය කරමින් සිටී.`,
    '',
    'වැදගත් කරුණු 3ක්:',
    lines[0] ? `1. ${lines[0]}` : '1. ජපන් වචන හඬ නගා කියවමින් උච්චාරණය පුහුණු වන්න.',
    lines[1] ? `2. ${lines[1]}` : '2. Furigana, සිංහල තේරුම සහ English අර්ථය එකට මතක තබා ගන්න.',
    lines[2] ? `3. ${lines[2]}` : '3. දිනපතා විනාඩි 15ක් Flashcards සහ MP3 ශ්‍රව්‍ය පට නැවත අසන්න.',
    '',
    'නොකළ යුතු වැරැද්ද:',
    'වචන හෝ ව්‍යාකරණ කටපාඩම් නොකර සැබෑ කතාබස් උදාහරණ සහ Listening සමඟ පුහුණු වන්න.',
    '',
    'Mini Check:',
    `1. ඔබ දැන් ඉගෙනගත් "${topic || section}" හි ප්‍රධාන වචන 2ක් මතක් කරන්න.`,
    '2. ඊළඟ පියවර: Practice හෝ Mock Exam (Paper 01–16) වලින් ඔබේ දැනුම පරීක්ෂා කරන්න!',
  ].join('\n');
}

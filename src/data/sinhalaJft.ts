// Sinhala-medium JFT/Japanese videos, curated 21 Dec 2026 from web search.
// Every videoId below was found in search results (real, public videos).
export type SinhalaCategoryId = 'exam' | 'irodori' | 'kaiwa' | 'listening' | 'mock';
export interface SinhalaVideo { videoId: string; title: string; channel: string; category: SinhalaCategoryId; }
export const SINHALA_CATEGORIES: { id: SinhalaCategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'All · ඔක්කොම' },
  { id: 'exam', label: '🎯 JFT Exam' },
  { id: 'irodori', label: '📚 Irodori / Grammar' },
  { id: 'kaiwa', label: '💬 Kaiwa' },
  { id: 'listening', label: '🎧 Listening' },
  { id: 'mock', label: '📝 Mock / Paper' },
];
export const SINHALA_JFT_VIDEOS: SinhalaVideo[] = [
  { videoId: '8A2-p-wIECk', title: 'JFT Mock Examination | Paper Discussion 02 | Sinhala (2026)', channel: 'Bsensei Language Institute', category: 'mock' },
  { videoId: 'uRWTy5-29To', title: 'Japan JFT Exam Paper Discussion | ප්‍රශ්න සහ පිළිතුරු 10ක්', channel: 'JS Nihongo no', category: 'mock' },
  { videoId: '5qHxCBLSsfQ', title: 'JFT Paper Discussion Part 7 | JFT ප්‍රශ්න පත්‍ර සාකච්ඡා', channel: 'Kashikoi Japanese Center', category: 'mock' },
  { videoId: 'lqE4QI85COg', title: 'JFT Model Question Part 09 | ආදර්ශ ප්‍රශ්න පත්‍රය 09', channel: 'START SMART', category: 'mock' },
  { videoId: 'TwVsLD_xYg8', title: 'JLPT vs JFT වෙනස | ජපන් යන්න කලින් දැනගන්න', channel: 'JS Nihongo no', category: 'exam' },
  { videoId: '_NMeQIPPw2E', title: 'JLPT N5 / NAT / JFT කතකන වචන 137 එකම වීඩියෝවකින්', channel: 'Aiko Japanese', category: 'exam' },
  { videoId: 'H9q3zeLpbmI', title: 'JFT Exam එකට එන කන්ජි 50 | Irodori Kanji Part 2', channel: 'Sinhala Japanese', category: 'exam' },
  { videoId: 'pWXI3vf1du0', title: 'JFT Kanji 450 from Irodori Elementary 1 Part 01 (Sinhala meaning)', channel: 'CHITHEKI', category: 'exam' },
  { videoId: 'kG6KQI1XKn0', title: 'JFT Kanji Part 06 | ජපන් කන්ජි සිංහලෙන්', channel: 'Shan Online', category: 'exam' },
  { videoId: 'jgBMZFlV2-k', title: 'Irodori Starter Lesson 12 සිංහලෙන්', channel: 'Bsensei Language Institute', category: 'irodori' },
  { videoId: 'I_GlwuV1XT8', title: '~ています භාවිත 5 | JLPT/JFT Grammar සිංහලෙන්', channel: 'Bsensei Language Institute', category: 'irodori' },
  { videoId: 'HV22-RsX-9E', title: 'Minna no Nihongo Lesson 08 Grammar | JLPT/NAT/JFT N5', channel: 'Chami Sensei', category: 'irodori' },
  { videoId: 'iliYLwkbZKc', title: 'ජපන් ක්‍රියාපද | N5 Verbs Part 02', channel: 'Chami Sensei', category: 'irodori' },
  { videoId: 'sn-4wqTJih8', title: 'N5 Paper Discussion | Grammar & Reading ප්‍රශ්න පත්‍ර සාකච්ඡාව', channel: 'Chami Sensei', category: 'irodori' },
  { videoId: 'MBGWmUdcY4o', title: 'Irodori Starter පළමු පාඩම | Listening + Sinhala Explanation', channel: 'Japanese Language JFT', category: 'listening' },
  { videoId: '0z33SpLGOVM', title: 'Irodori Starter අටවන පාඩම | Listening + Sinhala Explanation', channel: 'Japanese Language JFT', category: 'listening' },
  { videoId: 'byA9FI8W378', title: 'කතාවකින් ජපන් | Vocabulary, Grammar, Reading, Listening, Kanji', channel: 'Sinhala Japanese Story', category: 'listening' },
  { videoId: 'VJtF7IA9ZkU', title: 'විශේෂ ජපන් සංවාද සිංහලෙන් | Special Japanese Conversation', channel: 'Samurai Language Com', category: 'kaiwa' },
  { videoId: 'e7EMJRtkSUs', title: 'Basic Japanese Conversation 1 (Sinhala + English)', channel: 'Samurai Language Com', category: 'kaiwa' },
  { videoId: 'YG_ur7HD07c', title: 'N5 ජපන් භාෂා සම්මන්ත්‍රණය 2026 | Speaking + Grammar සිංහලෙන්', channel: 'Thilini Sensei', category: 'kaiwa' },
  { videoId: 'xW7T5x3udp4', title: 'Yokoso Nihone Ep 01 | SSW ජපානයේ රැකියාවට සුදුසුකම්', channel: 'Sri Lanka Rupavahini', category: 'kaiwa' },
];

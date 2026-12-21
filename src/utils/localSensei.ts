import { GRAMMAR_NOTES } from '../data/grammarNotes';
import { JAPANESE_PARTICLES } from '../data/particlesAndPhrases';
import type { KanjiEntry, VocabRecord } from '../types';

export type SenseiMode = 'review' | 'roleplay' | 'coach';

export interface SenseiMiniQuiz {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface SenseiScenario {
  id: 'konbini' | 'hospital' | 'workplace' | 'station';
  label: string;
  jp: string;
  starterChips: string[];
  turns: Array<{ jp: string; reading: string; si: string; tip: string }>;
}

export const ROLEPLAY_SCENARIOS: SenseiScenario[] = [
  {
    id: 'konbini',
    label: 'Konbini',
    jp: 'コンビニ',
    starterChips: ['おねがいします。', 'ふくろは いいです。', 'カードで はらいます。'],
    turns: [
      {
        jp: 'いらっしゃいませ！おべんとう、あたためますか？',
        reading: 'Irasshaimase! Obentou, atatamemasu ka?',
        si: 'ආයුබෝවන්! බත් පැකට් එක රත් කරන්නද?',
        tip: 'ඔව් නම්「はい、おねがいします。」හෝ එපා නම්「いいえ、だいじょうぶです。」කියන්න.',
      },
      {
        jp: 'かしこまりました。レジぶくろは ごりようですか？',
        reading: 'Kashikomarimashita. Rejibukuro wa goriyou desu ka?',
        si: 'හරි. ෂොපින් බෑග් එකක් ඕනෙද?',
        tip: 'බෑග් එපා නම්「ふくろは いいです。」හෝ ඕනෙ නම්「ひとつ おねがいします。」කියන්න.',
      },
      {
        jp: 'おかいけいは 650えんです。おしはらいは どうなさいますか？',
        reading: 'Okaikei wa roppyaku-gojuu en desu. Oshiharai wa dou nasaimasu ka?',
        si: 'මුළු ගණන යෙන් 650යි. ගෙවන්නේ කොහොමද?',
        tip: '「カードで はらいます。」(කාඩ් එකෙන්) හෝ「げんきんで おねがいします。」(සල්ලි වලින්) කියන්න.',
      },
    ],
  },
  {
    id: 'hospital',
    label: 'Hospital',
    jp: 'びょういん',
    starterChips: ['ねつが あります。', 'あたまが いたいです。', 'きのうからです。'],
    turns: [
      {
        jp: 'こんにちは。きょうは どうしましたか？',
        reading: 'Konnichiwa. Kyou wa dou shimashita ka?',
        si: 'හෙලෝ. අද මොකද වුණේ (අසනීපය කුමක්ද)?',
        tip: '「ねつが あります。」(උණ තියෙනවා) හෝ「のどが いたいです。」(උගුර රිදෙනවා) කියන්න.',
      },
      {
        jp: 'それは つらいですね。いつから ですか？',
        reading: 'Sore wa tsurai desu ne. Itsu kara desu ka?',
        si: 'ඒක අමාරු ඇති නේද? කවදා ඉඳලද?',
        tip: '「きのうからです。」(ඊයේ ඉඳලා) හෝ「けさからです。」(අද උදේ ඉඳලා) කියන්න.',
      },
      {
        jp: 'わかりました。くすりを だしますから、きょうは ゆっくり やすんでください。',
        reading: 'Wakarimashita. Kusuri o dashimasu kara, kyou wa yukkuri yasunde kudasai.',
        si: 'තේරුණා. බෙහෙත් දෙන නිසා අද හොඳට විවේක ගන්න.',
        tip: '「ありがとうございます。おせわになります。」කියලා ආචාරශීලීව ස්තූති කරන්න.',
      },
    ],
  },
  {
    id: 'workplace',
    label: 'Boss at Work',
    jp: 'しごと',
    starterChips: ['はい、わかりました。', 'すみません、おくれました。', 'もういちど おねがいします。'],
    turns: [
      {
        jp: 'おはようございます！きょうは ごご2じから かいぎが あります。',
        reading: 'Ohayou gozaimasu! Kyou wa gogo niji kara kaigi ga arimasu.',
        si: 'සුබ උදෑසනක්! අද සවස 2ට රැස්වීමක් තියෙනවා.',
        tip: 'රැකියාවේදී「はい、わかりました。」(ඔව්, තේරුණා) හෝ「しょうちしました。」කියන්න.',
      },
      {
        jp: 'そのまえに、このしりょうを コピーして もらえますか？',
        reading: 'Sono mae ni, kono shiryou o kopii shite moraemasu ka?',
        si: 'ඊට කලින් මේ ලියකියවිලි ෆොටෝකොපි කරලා දෙන්න පුළුවන්ද?',
        tip: '「はい、すぐ やります。」(ඔව්, දැන්ම කරන්නම්) කියලා උත්තර දෙන්න.',
      },
      {
        jp: 'ありがとうございます。おわったら、おしえてくださいね。',
        reading: 'Arigatou gozaimasu. Owattara, oshiete kudasai ne.',
        si: 'ස්තූතියි. ඉවර වුණාම මට කියන්න.',
        tip: '「はい、おわったら ほうこくします。」(ඔව්, ඉවර වුණාම දන්වන්නම්) කියලා පුහුණු වන්න.',
      },
    ],
  },
  {
    id: 'station',
    label: 'Train Station',
    jp: 'えき',
    starterChips: ['しんじゅくまで いくらですか？', 'のりばは どこですか？', 'ありがとう ございます。'],
    turns: [
      {
        jp: 'すみません、どちらへ いきますか？',
        reading: 'Sumimasen, dochira e ikimasu ka?',
        si: 'සමාවෙන්න, කොහාටද යන්නේ?',
        tip: '「しんじゅくえきまで いきたいです。」වගේ යන ස්ථානය කියන්න.',
      },
      {
        jp: 'しんじゅくなら、3ばんせんの でんしゃに のってください。',
        reading: 'Shinjuku nara, sanbansen no densha ni notte kudasai.',
        si: 'ෂින්ජුකු නම් අංක 3 වේදිකාවේ දුම්රියට නගින්න.',
        tip: 'කාලය අහන්න「なんぷん かかりますか？」(විනාඩි කීයක් යනවද?) කියන්න.',
      },
      {
        jp: 'つぎの でんしゃは 10ぷんごに きます。15ふんくらい かかりますよ。',
        reading: 'Tsugi no densha wa juppungo ni kimasu. Juugofun kurai kakarimasu yo.',
        si: 'ඊළඟ දුම්රිය විනාඩි 10කින් එනවා. විනාඩි 15ක් විතර යනවා.',
        tip: '「助かります！ありがとうございます。」(ලොකු උදව්වක්! ස්තූතියි) කියන්න.',
      },
    ],
  },
];

export interface LocalSenseiInput {
  section: string;
  topic?: string;
  studiedText?: string;
  userQuestion?: string;
  mode?: SenseiMode;
  scenario?: string;
  history?: Array<{ q: string; a: string }>;
  vocabulary?: VocabRecord[];
  kanji?: KanjiEntry[];
}

export interface LocalSenseiResponse {
  review: string;
  miniQuiz: SenseiMiniQuiz | null;
}

function buildMiniQuizFromGrammar(g: (typeof GRAMMAR_NOTES)[number]): SenseiMiniQuiz {
  const ex = g.examples[0];
  const wrongA = g.id === 'wa_desu' ? '〜を ください' : '〜は ありません';
  const wrongB = g.id === 'kara_made' ? '〜の なか' : '〜で たべます';
  return {
    question: `"${ex.si}" අදහසට වඩාත්ම ගැළපෙන වාක්‍යය කුමක්ද?`,
    options: [ex.jp, ex.jp.replace(/[はがをにで]/, 'の') === ex.jp ? wrongA : ex.jp.replace(/[はがをにで]/, 'の'), wrongB],
    answerIndex: 0,
    explanation: `${g.pattern} (${g.structure}) → ${g.tip_si}`,
  };
}

function buildMiniQuizFromParticle(p: (typeof JAPANESE_PARTICLES)[number]): SenseiMiniQuiz {
  const others = JAPANESE_PARTICLES.filter((x) => x.particle !== p.particle)
    .slice(0, 2)
    .map((x) => `${x.particle} (${x.reading})`);
  const ex = p.examples[0];
  const blanked = ex.jp.replace(p.particle, '（　）');
  return {
    question: `හිස්තැනට ගැළපෙන නිපාතය තෝරන්න:\n${blanked === ex.jp ? `${p.role_si} — ${p.role_en}` : blanked}`,
    options: [`${p.particle} (${p.reading})`, others[0] || 'に (ni)', others[1] || 'で (de)'],
    answerIndex: 0,
    explanation: `${p.particle}: ${p.usage_si}`,
  };
}

function buildMiniQuizFromKanji(k: KanjiEntry, pool: KanjiEntry[]): SenseiMiniQuiz {
  const distractors = pool
    .filter((item) => item.id !== k.id && item.meanings.sinhala !== k.meanings.sinhala)
    .slice(0, 2)
    .map((d) => `${d.meanings.sinhala} (${d.meanings.english})`);
  return {
    question: `「${k.kanji}」 කන්ජි අකුරේ තේරුම කුමක්ද?`,
    options: [
      `${k.meanings.sinhala} (${k.meanings.english})`,
      distractors[0] || 'ජලය (Water)',
      distractors[1] || 'කාලය (Time)',
    ],
    answerIndex: 0,
    explanation: `「${k.kanji}」 → On: ${k.readings.onyomi.kana || '—'} / Kun: ${k.readings.kunyomi.kana || '—'}`,
  };
}

function buildMiniQuizFromVocab(v: VocabRecord, pool: VocabRecord[]): SenseiMiniQuiz {
  const distractors = pool
    .filter((item) => item.id !== v.id && item.si !== v.si)
    .slice(0, 2)
    .map((d) => `${d.si} (${d.en})`);
  return {
    question: `「${v.jp}${v.furigana ? ` (${v.furigana})` : ''}」 හි තේරුම කුමක්ද?`,
    options: [`${v.si} (${v.en})`, distractors[0] || 'පොත (Book)', distractors[1] || 'වතුර (Water)'],
    answerIndex: 0,
    explanation: `${v.jp} (${v.romaji || v.furigana || ''}) = ${v.si} / ${v.en}`,
  };
}

/**
 * Generates an accurate Sinhala + Japanese + English Sensei review (with interactive
 * mini-quiz or multi-turn roleplay) locally whenever the live server API is unavailable.
 */
export function buildLocalSenseiReview(input: LocalSenseiInput): LocalSenseiResponse {
  const {
    section,
    topic = '',
    studiedText = '',
    userQuestion = '',
    mode = 'review',
    scenario = 'konbini',
    history = [],
    vocabulary = [],
    kanji = [],
  } = input;

  // ROLEPLAY MODE
  if (mode === 'roleplay') {
    const sc = ROLEPLAY_SCENARIOS.find((s) => s.id === scenario) || ROLEPLAY_SCENARIOS[0];
    const turnIdx = Math.min(history.length % sc.turns.length, sc.turns.length - 1);
    const turn = sc.turns[userQuestion ? Math.max(0, turnIdx) : 0];
    return {
      review: [
        `JP: ${turn.jp}`,
        `Reading: ${turn.reading}`,
        `SI: ${turn.si}`,
        `Tip: ${turn.tip}`,
      ].join('\n'),
      miniQuiz: null,
    };
  }

  const searchKey = `${topic} ${studiedText} ${userQuestion}`.toLowerCase();

  // Match curriculum grammar, particle, kanji, or vocabulary
  const matchedGrammar = GRAMMAR_NOTES.find(
    (g) =>
      searchKey.includes(g.pattern.toLowerCase()) ||
      searchKey.includes(g.title_en.toLowerCase()) ||
      topic.toLowerCase().includes(g.id.toLowerCase()),
  );

  const matchedParticle = JAPANESE_PARTICLES.find(
    (p) =>
      topic.includes(`Particle: ${p.particle}`) ||
      searchKey.includes(`(${p.reading.toLowerCase()})`),
  );

  const matchedKanji = kanji.find((k) => searchKey.includes(k.kanji));
  const matchedVocab = vocabulary.find(
    (v) => v.jp.length >= 2 && (searchKey.includes(v.jp) || (v.en && v.en.length > 3 && searchKey.includes(v.en.toLowerCase()))),
  );

  // COACH MODE (wrong answer explanation)
  if (mode === 'coach' && !userQuestion.trim()) {
    const lines = studiedText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const fallbackQuiz: SenseiMiniQuiz = matchedGrammar
      ? buildMiniQuizFromGrammar(matchedGrammar)
      : matchedParticle
        ? buildMiniQuizFromParticle(matchedParticle)
        : matchedVocab
          ? buildMiniQuizFromVocab(matchedVocab, vocabulary)
          : {
              question: 'නිවැරදි පිළිතුර තෝරා ගැනීමේදී මුලින්ම බැලිය යුත්තේ කුමක්ද?',
              options: ['නිපාත සහ ක්‍රියා පදය (Particle & Verb tense)', 'වාක්‍යයේ අකුරු ගණන', 'පළමු Option එක'],
              answerIndex: 0,
              explanation: 'JFT-Basic ප්‍රශ්නවලදී は/が/を/に/で නිපාත සහ 〜ます/〜ません/〜ました අවසාන කොටස තීරණාත්මක වේ.',
            };

    return {
      review: [
        'せんせい Coach (වැරැද්ද ගැන බය වෙන්න එපා!)',
        ...lines.slice(0, 4).map((l) => `• ${l}`),
        '',
        'වැරැද්ද නිවැරදි කරගන්නා ආකාරය:',
        '1. වාක්‍යයේ ප්‍රධාන නිපාතය (は / が / を / に / で) සහ කාලය (Present / Past) නැවත කියවන්න.',
        '2. නිවැරදි Option එක ශබ්ද නගා 2 වතාවක් කියන්න (Hear JP බටනය භාවිතා කරන්න).',
        '3. මෙම ප්‍රශ්නය ස්වයංක්‍රීයව ඔබේ "Mistakes Deck" එකට එක් වී ඇත.',
      ].join('\n'),
      miniQuiz: fallbackQuiz,
    };
  }

  // FOLLOW-UP QUESTION HANDLING (quick chips & custom questions)
  if (userQuestion.trim()) {
    const qLower = userQuestion.toLowerCase();
    const wantsQuiz = /quiz|ප්‍රශ්න|test/i.test(userQuestion);
    const wantsExamples = /example|උදාහරණ/i.test(userQuestion);
    const wantsPoliteCasual = /polite|casual|වෙනස/i.test(userQuestion);

    if (wantsPoliteCasual) {
      return {
        review: [
          'Polite (丁寧語 / Teineigo) vs Casual (普通形 / Futsuukei):',
          '',
          '• Polite (ගුරුවරුන්, වැඩබිම, නාඳුනන අය):',
          '  食べます (tabemasu — කනවා) · 行きます (ikimasu — යනවා) · おいしいです (රසයි)',
          '• Casual (මිතුරන්, පවුලේ අය):',
          '  食べる (taberu) · 行く (iku) · おいしい (oshii)',
          '',
          'Exam Tip: JFT-Basic බොහෝ සංවාදවල වැඩබිම සහ කඩසාප්පු සඳහා Polite (です / ます) රටාව යොදා ගනී.',
        ].join('\n'),
        miniQuiz: {
          question: 'වැඩබිමේදී Boss ට කතා කරන විට නිවැරදි රටාව කුමක්ද?',
          options: ['はい、わかりました。', 'うん、わかった。', 'そう。'],
          answerIndex: 0,
          explanation: 'Boss සහ වැඩිහිටියන්ට「はい、わかりました。」වැනි Polite (丁寧語) රටාව භාවිතා කරන්න.',
        },
      };
    }

    if (wantsQuiz) {
      const quiz = matchedGrammar
        ? buildMiniQuizFromGrammar(matchedGrammar)
        : matchedParticle
          ? buildMiniQuizFromParticle(matchedParticle)
          : matchedKanji
            ? buildMiniQuizFromKanji(matchedKanji, kanji)
            : matchedVocab
              ? buildMiniQuizFromVocab(matchedVocab, vocabulary)
              : {
                  question: '「えきは どこですか。」හි නිවැරදි සිංහල තේරුම කුමක්ද?',
                  options: ['දුම්රිය ස්ථානය කොහෙද?', 'දුම්රිය එන්නේ කීයටද?', 'ටිකට් එක කීයද?'],
                  answerIndex: 0,
                  explanation: 'えき = දුම්රිය ස්ථානය, どこ = කොහෙද.',
                };
      return {
        review: 'හොඳයි! පහත Interactive Mini Quiz එකට පිළිතුරු දී ඔබේ දැනුම පරීක්ෂා කරන්න 👇',
        miniQuiz: quiz,
      };
    }

    if (wantsExamples && matchedGrammar) {
      const exList = matchedGrammar.examples
        .slice(0, 3)
        .map((e, i) => `${i + 1}. ${e.jp}\n   (${e.romaji}) → ${e.si}`)
        .join('\n');
      return {
        review: `「${matchedGrammar.pattern}」 සඳහා අමතර උදාහරණ:\n\n${exList}\n\nTip: ${matchedGrammar.tip_si}`,
        miniQuiz: null,
      };
    }

    if (matchedKanji && (qLower.includes('story') || qLower.includes('kanji') || !matchedGrammar)) {
      return {
        review: [
          `Kanji Study Note — 「${matchedKanji.kanji}」`,
          `• තේරුම: ${matchedKanji.meanings.sinhala} (${matchedKanji.meanings.english})`,
          `• Onyomi: ${matchedKanji.readings.onyomi.kana || '—'} (${matchedKanji.readings.onyomi.romaji || '—'})`,
          `• Kunyomi: ${matchedKanji.readings.kunyomi.kana || '—'} (${matchedKanji.readings.kunyomi.romaji || '—'})`,
          `• Strokes: ${matchedKanji.stroke_count} · Radical: ${matchedKanji.radical}`,
          '',
          `මතක තබාගැනීමේ ඉඟිය: 「${matchedKanji.kanji}」 අකුර දිනපතා 5 වතාවක් ලියා "${matchedKanji.meanings.sinhala}" තේරුම සමඟ හඬ නගා කියන්න.`,
        ].join('\n'),
        miniQuiz: buildMiniQuizFromKanji(matchedKanji, kanji),
      };
    }

    if (matchedGrammar) {
      const exList = matchedGrammar.examples
        .slice(0, 2)
        .map((e, i) => `${i + 1}. ${e.jp} (${e.romaji})\n   → ${e.si}`)
        .join('\n');
      return {
        review: `せんせい:\n"${userQuestion}" ගැන ${matchedGrammar.pattern} (${matchedGrammar.title_en}):\n\n• Formula: ${matchedGrammar.structure}\n• තේරුම: ${matchedGrammar.explanation_si}\n• Exam Tip: ${matchedGrammar.tip_si}\n\nඋදාහරණ:\n${exList}`,
        miniQuiz: null,
      };
    }

    if (matchedParticle) {
      const exList = matchedParticle.examples
        .slice(0, 2)
        .map((e, i) => `${i + 1}. ${e.jp} (${e.romaji})\n   → ${e.si}`)
        .join('\n');
      return {
        review: `せんせい:\n"${userQuestion}" ගැන ${matchedParticle.particle} (${matchedParticle.reading}) නිපාතය:\n\n• කාර්යය: ${matchedParticle.role_si} (${matchedParticle.role_en})\n• භාවිතය: ${matchedParticle.usage_si}\n• වැළකිය යුතු වැරැද්ද: ${matchedParticle.mistake_si}\n\nඋදාහරණ:\n${exList}`,
        miniQuiz: null,
      };
    }

    if (matchedVocab) {
      return {
        review: [
          `せんせい Vocab Card — 「${matchedVocab.jp}」`,
          `• Furigana: ${matchedVocab.furigana || matchedVocab.jp} (${matchedVocab.romaji || '—'})`,
          `• තේරුම: ${matchedVocab.si} · ${matchedVocab.en}`,
          `• උදාහරණය: これは ${matchedVocab.jp} です。(Kore wa ${matchedVocab.romaji || matchedVocab.jp} desu.)`,
        ].join('\n'),
        miniQuiz: buildMiniQuizFromVocab(matchedVocab, vocabulary),
      };
    }

    return {
      review: `せんせい:\n"${userQuestion}" ගැන ${section} කොටසේ උපදෙස:\n\n1. ජපන් වාක්‍යය ශබ්ද නගා කියවන්න (Hear JP / Say).\n2. නිපාත (は / が / を / に / で) වෙන වෙනම හඳුනාගන්න.\n3. Mock Exam වලින් මේ රටාවේ සමාන ප්‍රශ්න නැවත පුහුණු වන්න.`,
      miniQuiz: null,
    };
  }

  // DEFAULT INITIAL REVIEW
  if (matchedGrammar) {
    const q1 = matchedGrammar.examples[0];
    return {
      review: [
        `こんにちは！AI せんせい සමාලෝචනය — ${matchedGrammar.pattern}`,
        `සාරාංශය: ${matchedGrammar.title_si} (${matchedGrammar.title_en})`,
        '',
        'වැදගත් කරුණු 3ක්:',
        `1. Formula: ${matchedGrammar.structure}`,
        `2. ${matchedGrammar.explanation_si}`,
        `3. උදාහරණය: ${q1.jp} (${q1.romaji}) → ${q1.si}`,
        '',
        `නොකළ යුතු වැරැද්ද: ${matchedGrammar.tip_si}`,
      ].join('\n'),
      miniQuiz: buildMiniQuizFromGrammar(matchedGrammar),
    };
  }

  if (matchedParticle) {
    const q1 = matchedParticle.examples[0];
    const q2 = matchedParticle.examples[1] || matchedParticle.examples[0];
    return {
      review: [
        `こんにちは！AI せんせい සමාලෝචනය — ${matchedParticle.particle} (${matchedParticle.reading})`,
        `සාරාංශය: ${matchedParticle.role_si} (${matchedParticle.role_en})`,
        '',
        'වැදගත් කරුණු 3ක්:',
        `1. භාවිතය: ${matchedParticle.usage_si}`,
        `2. උදාහරණය 1: ${q1.jp} (${q1.romaji}) → ${q1.si}`,
        `3. උදාහරණය 2: ${q2.jp} (${q2.romaji}) → ${q2.si}`,
        '',
        `නොකළ යුතු වැරැද්ද: ${matchedParticle.mistake_si}`,
      ].join('\n'),
      miniQuiz: buildMiniQuizFromParticle(matchedParticle),
    };
  }

  if (matchedVocab) {
    return {
      review: [
        `こんにちは！AI せんせい සමාලෝචනය — ${topic || matchedVocab.jp}`,
        `සාරාංශය: "${matchedVocab.jp}" = ${matchedVocab.si} (${matchedVocab.en})`,
        '',
        'වැදගත් කරුණු 3ක්:',
        `1. Furigana: ${matchedVocab.furigana || matchedVocab.jp} · Romaji: ${matchedVocab.romaji || '—'}`,
        `2. වාක්‍යයකට යෙදීම: ${matchedVocab.jp} を つかいましょう。`,
        '3. Flashcards සහ Word List MP3 සමඟ නැවත අසන්න.',
      ].join('\n'),
      miniQuiz: buildMiniQuizFromVocab(matchedVocab, vocabulary),
    };
  }

  const lines = studiedText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 3);

  const generalQuiz =
    kanji.length >= 3
      ? buildMiniQuizFromKanji(kanji[Math.floor(Math.random() * Math.min(40, kanji.length))], kanji)
      : vocabulary.length >= 3
        ? buildMiniQuizFromVocab(vocabulary[Math.floor(Math.random() * Math.min(40, vocabulary.length))], vocabulary)
        : null;

  return {
    review: [
      `こんにちは！せんせい සමාලෝචනය — ${topic || section}`,
      `සාරාංශය: ඔබ දැන් ${section} කොටස සාර්ථකව අධ්‍යයනය කරමින් සිටී.`,
      '',
      'වැදගත් කරුණු 3ක්:',
      lines[0] ? `1. ${lines[0]}` : '1. ජපන් වචන හඬ නගා කියවමින් උච්චාරණය පුහුණු වන්න.',
      lines[1] ? `2. ${lines[1]}` : '2. Furigana, සිංහල තේරුම සහ English අර්ථය එකට මතක තබා ගන්න.',
      lines[2] ? `3. ${lines[2]}` : '3. දිනපතා Mistakes Deck (10Q) සහ MP3 ශ්‍රව්‍ය පට නැවත අසන්න.',
      '',
      'නොකළ යුතු වැරැද්ද:',
      'වචන හෝ ව්‍යාකරණ කටපාඩම් නොකර සැබෑ කතාබස් උදාහරණ සහ Roleplay සමඟ පුහුණු වන්න.',
    ].join('\n'),
    miniQuiz: generalQuiz,
  };
}

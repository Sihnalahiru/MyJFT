// Japanese counters (助数詞) for JFT-Basic — comprehensive types with the
// 1–10 readings and the "how many?" question word for each. Readings marked
// with * in the raw data have a sound change (sokuon っ / rendaku voicing /
// completely irregular) and are highlighted in the UI.

export interface CounterReading {
  n: number;
  jp: string;
  kana: string;
  romaji: string;
  irregular: boolean;
}

export interface CounterType {
  id: string;
  symbol: string; // e.g. ～人
  kana: string; // e.g. ～にん
  romaji: string;
  titleEn: string;
  si: string; // short Sinhala title
  countsSi: string; // what it counts, Sinhala
  emoji: string;
  exampleNounJp: string;
  exampleNounSi: string;
  exampleJp: string;
  exampleSi: string;
  question: { jp: string; kana: string; romaji: string };
  readings: CounterReading[];
  special?: string; // extra note (e.g. 20 years old = はたち)
}

const NUM_KANJI = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

// [id, symbol, kana, romaji, titleEn, si, countsSi, emoji, nounJp, nounSi,
//  exampleJp, exampleSi, qJp, qKana, qRomaji, readings, special?]
// readings: "kana:romaji" pairs for 1–10, * after kana = irregular/sound change
type RawCounter = [
  string, string, string, string, string, string, string, string, string,
  string, string, string, string, string, string, string, (string | undefined)?,
];

const RAW: RawCounter[] = [
  ['people', '～人', '～にん', '~nin', 'People', 'මිනිසුන්', 'මිනිසුන් ගණන් කරන්න', '🧑‍🤝‍🧑', '学生（がくせい）', 'ශිෂ්‍යයෝ',
    '家族は三人です。', 'පවුලේ තුන්දෙනෙක් ඉන්නවා.', '何人', 'なんにん', 'nannin',
    'ひとり*:hitori ふたり*:futari さんにん:sannin よにん*:yonin ごにん:gonin ろくにん:rokunin ななにん:nananin はちにん:hachinin きゅうにん:kyuunin じゅうにん:juunin',
    '1 = ひとり, 2 = ふたり, 4 = よにん — මේ තුන විශේෂයි.'],
  ['general', '～つ', '～つ', '~tsu', 'General things', 'සාමාන්‍ය දේවල්', 'කුඩා දේවල් සාමාන්‍යයෙන් ගණන් කරන්න (1–9)', '🍎', 'りんご', 'ඇපල්',
    'りんごを三つください。', 'ඇපල් තුනක් දෙන්න.', 'いくつ', 'いくつ', 'ikutsu',
    'ひとつ*:hitotsu ふたつ*:futatsu みっつ*:mittsu よっつ*:yottsu いつつ*:itsutsu むっつ*:muttsu ななつ*:nanatsu やっつ*:yattsu ここのつ*:kokonotsu とお*:too',
    '10 = とお (～つ නැහැ). Counter එකක් මතක නැති වෙලාවට මේක පාවිච්චි කරන්න පුළුවන්.'],
  ['small-round', '～個', '～こ', '~ko', 'Small round things', 'කුඩා වටකුරු දේ', 'බිත්තර, දොඩම් වගේ කුඩා වටකුරු දේ', '🥚', '卵（たまご）', 'බිත්තර',
    '卵を六個買いました。', 'බිත්තර හයක් ගත්තා.', '何個', 'なんこ', 'nanko',
    'いっこ*:ikko にこ:niko さんこ:sanko よんこ:yonko ごこ:goko ろっこ*:rokko ななこ:nanako はっこ*:hakko きゅうこ:kyuuko じゅっこ*:jukko'],
  ['flat', '～枚', '～まい', '~mai', 'Flat things', 'පැතලි දේවල්', 'කඩදාසි, ටිකට්, කමිස වගේ පැතලි දේ', '🎫', '切符（きっぷ）', 'ටිකට්',
    '切符を二枚ください。', 'ටිකට් දෙකක් දෙන්න.', '何枚', 'なんまい', 'nanmai',
    'いちまい:ichimai にまい:nimai さんまい:sanmai よんまい:yonmai ごまい:gomai ろくまい:rokumai ななまい:nanamai はちまい:hachimai きゅうまい:kyuumai じゅうまい:juumai'],
  ['long', '～本', '～ほん', '~hon', 'Long thin things', 'දිග දේවල්', 'බෝතල්, කුඩ, පෑන් වගේ දිග දේ', '🍾', '水（みず）のボトル', 'වතුර බෝතලය',
    '水を三本ください。', 'වතුර බෝතල් තුනක් දෙන්න.', '何本', 'なんぼん', 'nanbon',
    'いっぽん*:ippon にほん:nihon さんぼん*:sanbon よんほん:yonhon ごほん:gohon ろっぽん*:roppon ななほん:nanahon はっぽん*:happon きゅうほん:kyuuhon じゅっぽん*:juppon',
    'ほん → ぽん / ぼん වෙනස් වෙනවා: 1,6,8,10 = ぽん, 3 = ぼん.'],
  ['animals', '～匹', '～ひき', '~hiki', 'Animals', 'සතුන්', 'බල්ලන්, පූසන්, මාළු වගේ කුඩා සතුන්', '🐶', '犬（いぬ）', 'බල්ලා',
    '犬が三匹います。', 'බල්ලෝ තුන්දෙනෙක් ඉන්නවා.', '何匹', 'なんびき', 'nanbiki',
    'いっぴき*:ippiki にひき:nihiki さんびき*:sanbiki よんひき:yonhiki ごひき:gohiki ろっぴき*:roppiki ななひき:nanahiki はっぴき*:happiki きゅうひき:kyuuhiki じゅっぴき*:juppiki',
    'ひき → ぴき / びき වෙනස් වෙනවා: 1,6,8,10 = ぴき, 3 = びき.'],
  ['birds', '～羽', '～わ', '~wa', 'Birds & rabbits', 'කුරුල්ලන් සහ හාවුන්', 'කුරුල්ලන් සහ හාවුන් ගණන් කරන්න', '🐰', 'うさぎ', 'හාවා',
    'うさぎが二羽います。', 'හාවෝ දෙන්නෙක් ඉන්නවා.', '何羽', 'なんわ', 'nanwa',
    'いちわ*:ichiwa にわ:niwa さんば*:sanba よんわ:yonwa ごわ:gowa ろっぱ*:roppa ななわ:nanawa はっぱ*:happa きゅうわ:kyuuwa じゅっぱ*:juppa'],
  ['machines', '～台', '～だい', '~dai', 'Machines & vehicles', 'යන්ත්‍ර සහ වාහන', 'කාර්, බයිසිකල්, පරිගණක, ශීතකරණ', '🚗', '車（くるま）', 'කාර් එක',
    '車が一台あります。', 'කාර් එකක් තියෙනවා.', '何台', 'なんだい', 'nandai',
    'いちだい:ichidai にだい:nidai さんだい:sandai よんだい:yondai ごだい:godai ろくだい:rokudai ななだい:nanadai はちだい:hachidai きゅうだい:kyuudai じゅうだい:juudai'],
  ['books', '～冊', '～さつ', '~satsu', 'Books', 'පොත්', 'පොත්, සඟරා, සටහන් පොත්', '📚', '本（ほん）', 'පොත',
    '本を三冊読みました。', 'පොත් තුනක් කියෙව්වා.', '何冊', 'なんさつ', 'nansatsu',
    'いっさつ*:issatsu にさつ:nisatsu さんさつ:sansatsu よんさつ:yonsatsu ごさつ:gosatsu ろくさつ:rokusatsu ななさつ:nanasatsu はっさつ*:hassatsu きゅうさつ:kyuusatsu じゅっさつ*:jussatsu'],
  ['cups', '～杯', '～はい', '~hai', 'Cups & glasses', 'කෝප්ප සහ වීදුරු', 'තේ, කෝපි, බියර් වගේ කෝප්ප/වීදුරු', '☕', 'お茶（おちゃ）', 'තේ',
    'お茶を二杯ください。', 'තේ කෝප්ප දෙකක් දෙන්න.', '何杯', 'なんばい', 'nanbai',
    'いっぱい*:ippai にはい:nihai さんばい*:sanbai よんはい:yonhai ごはい:gohai ろっぱい*:roppai ななはい:nanahai はっぱい*:happai きゅうはい:kyuuhai じゅっぱい*:juppai',
    'はい → ぱい / ばい වෙනස් වෙනවා: 1,6,8,10 = ぱい, 3 = ばい.'],
  ['floors', '～階', '～かい', '~kai', 'Floors', 'මහල්', 'ගොඩනැගිල්ලක මහල් (තට්ටු)', '🏢', 'ビル', 'ගොඩනැගිල්ල',
    '店は三階にあります。', 'කඩේ තුන්වැනි මහලේ තියෙනවා.', '何階', 'なんがい', 'nangai',
    'いっかい*:ikkai にかい:nikai さんがい*:sangai よんかい:yonkai ごかい:gokai ろっかい*:rokkai ななかい:nanakai はっかい*:hakkai きゅうかい:kyuukai じゅっかい*:jukkai'],
  ['times', '～回', '～かい', '~kai', 'Times / occurrences', 'වාර ගණන', 'කී වතාවක්ද කියන්න', '🔁', 'テスト', 'විභාගය',
    '日本へ二回行きました。', 'ජපානයට දෙවතාවක් ගියා.', '何回', 'なんかい', 'nankai',
    'いっかい*:ikkai にかい:nikai さんかい:sankai よんかい:yonkai ごかい:gokai ろっかい*:rokkai ななかい:nanakai はっかい*:hakkai きゅうかい:kyuukai じゅっかい*:jukkai'],
  ['money', '～円', '～えん', '~en', 'Money (yen)', 'මුදල් (යෙන්)', 'ජපන් මුදල් — යෙන්', '💴', 'お金（おかね）', 'සල්ලි',
    'これは五百円です。', 'මේක යෙන් පන්සීයයි.', 'いくら', 'いくら', 'ikura',
    'いちえん:ichien にえん:nien さんえん:sanen よんえん:yonen ごえん:goen ろくえん:rokuen ななえん:nanaen はちえん:hachien きゅうえん:kyuuen じゅうえん:juuen',
    'මිල අහන්න: いくらですか。 100円 = ひゃくえん, 1000円 = せんえん, 10000円 = いちまんえん.'],
  ['age', '～歳', '～さい', '~sai', 'Age', 'වයස', 'වයස අවුරුදු කියන්න', '🎂', '年（とし）', 'වයස',
    '私は二十五歳です。', 'මට වයස අවුරුදු විසිපහයි.', '何歳', 'なんさい', 'nansai',
    'いっさい*:issai にさい:nisai さんさい:sansai よんさい:yonsai ごさい:gosai ろくさい:rokusai ななさい:nanasai はっさい*:hassai きゅうさい:kyuusai じゅっさい*:jussai',
    '20歳 = はたち (විශේෂයි). වයස අහන්න: 何歳ですか / おいくつですか.'],
  ['pairs', '～足', '～そく', '~soku', 'Pairs (shoes/socks)', 'යුගල (සපත්තු/මේස්)', 'සපත්තු, මේස් යුගල ගණන් කරන්න', '👟', '靴（くつ）', 'සපත්තු',
    '靴を一足買いました。', 'සපත්තු යුගලයක් ගත්තා.', '何足', 'なんぞく', 'nanzoku',
    'いっそく*:issoku にそく:nisoku さんぞく*:sanzoku よんそく:yonsoku ごそく:gosoku ろくそく:rokusoku ななそく:nanasoku はっそく*:hassoku きゅうそく:kyuusoku じゅっそく*:jussoku'],
  ['houses', '～軒', '～けん', '~ken', 'Houses & shops', 'නිවාස සහ කඩ', 'නිවාස, කඩ, අවන්හල් ගණන් කරන්න', '🏠', '店（みせ）', 'කඩය',
    '近くに店が三軒あります。', 'ළඟ කඩ තුනක් තියෙනවා.', '何軒', 'なんげん', 'nangen',
    'いっけん*:ikken にけん:niken さんげん*:sangen よんけん:yonken ごけん:goken ろっけん*:rokken ななけん:nanaken はっけん*:hakken きゅうけん:kyuuken じゅっけん*:jukken'],
  ['letters', '～通', '～つう', '~tsuu', 'Letters & emails', 'ලිපි සහ ඊමේල්', 'ලිපි, ඊමේල් ගණන් කරන්න', '✉️', '手紙（てがみ）', 'ලිපිය',
    '手紙を一通書きました。', 'ලිපියක් ලිව්වා.', '何通', 'なんつう', 'nantsuu',
    'いっつう*:ittsuu につう:nitsuu さんつう:santsuu よんつう:yontsuu ごつう:gotsuu ろくつう:rokutsuu ななつう:nanatsuu はっつう*:hattsuu きゅうつう:kyuutsuu じゅっつう*:juttsuu'],
  ['songs', '～曲', '～きょく', '~kyoku', 'Songs', 'ගීත', 'ගීත ගණන් කරන්න', '🎵', '歌（うた）', 'ගීතය',
    '歌を三曲聞きました。', 'ගීත තුනක් ඇහුවා.', '何曲', 'なんきょく', 'nankyoku',
    'いっきょく*:ikkyoku にきょく:nikyoku さんきょく:sankyoku よんきょく:yonkyoku ごきょく:gokyoku ろっきょく*:rokkyoku ななきょく:nanakyoku はっきょく*:hakkyoku きゅうきょく:kyuukyoku じゅっきょく*:jukkyoku'],
  ['slices', '～切れ', '～きれ', '~kire', 'Slices / pieces', 'කෑලි (කපපු)', 'පාන්, කේක්, මාළු කෑලි', '🍰', 'ケーキ', 'කේක්',
    'ケーキを一切れください。', 'කේක් කෑල්ලක් දෙන්න.', '何切れ', 'なんきれ', 'nankire',
    'ひときれ*:hitokire ふたきれ*:futakire さんきれ:sankire よんきれ:yonkire ごきれ:gokire ろくきれ:rokukire ななきれ:nanakire はちきれ:hachikire きゅうきれ:kyuukire じゅっきれ*:jukkire'],
  ['minutes', '～分', '～ふん', '~fun', 'Minutes', 'මිනිත්තු', 'කාලය — මිනිත්තු ගණන', '⏱️', '時間（じかん）', 'කාලය',
    '五分まってください。', 'මිනිත්තු පහක් ඉන්න.', '何分', 'なんぷん', 'nanpun',
    'いっぷん*:ippun にふん:nifun さんぷん*:sanpun よんぷん*:yonpun ごふん:gofun ろっぷん*:roppun ななふん:nanafun はっぷん*:happun きゅうふん:kyuufun じゅっぷん*:juppun',
    'ふん → ぷん වෙනස් වෙනවා: 1,3,4,6,8,10.'],
  ['hours', '～時間', '～じかん', '~jikan', 'Hours (duration)', 'පැය ගණන', 'කාලය — පැය කීයක්ද', '🕐', '仕事（しごと）', 'වැඩ',
    '毎日八時間働きます。', 'හැමදාම පැය අටක් වැඩ කරනවා.', '何時間', 'なんじかん', 'nanjikan',
    'いちじかん:ichijikan にじかん:nijikan さんじかん:sanjikan よじかん*:yojikan ごじかん:gojikan ろくじかん:rokujikan ななじかん:nanajikan はちじかん:hachijikan くじかん*:kujikan じゅうじかん:juujikan',
    '4時間 = よじかん, 9時間 = くじかん.'],
  ['days', '～日', '～にち', '~nichi', 'Days', 'දින ගණන', 'දින කීයක්ද / මසේ දිනය', '📅', '休み（やすみ）', 'නිවාඩුව',
    '三日休みます。', 'දින තුනක් නිවාඩු ගන්නවා.', '何日', 'なんにち', 'nannichi',
    'ついたち*:tsuitachi ふつか*:futsuka みっか*:mikka よっか*:yokka いつか*:itsuka むいか*:muika なのか*:nanoka ようか*:youka ここのか*:kokonoka とおか*:tooka',
    '14日 = じゅうよっか, 20日 = はつか, 24日 = にじゅうよっか.'],
  ['weeks', '～週間', '～しゅうかん', '~shuukan', 'Weeks', 'සති ගණන', 'සති කීයක්ද', '🗓️', '勉強（べんきょう）', 'ඉගෙනීම',
    '二週間勉強しました。', 'සති දෙකක් ඉගෙන ගත්තා.', '何週間', 'なんしゅうかん', 'nanshuukan',
    'いっしゅうかん*:isshuukan にしゅうかん:nishuukan さんしゅうかん:sanshuukan よんしゅうかん:yonshuukan ごしゅうかん:goshuukan ろくしゅうかん:rokushuukan ななしゅうかん:nanashuukan はっしゅうかん*:hasshuukan きゅうしゅうかん:kyuushuukan じゅっしゅうかん*:jusshuukan'],
  ['months', '～か月', '～かげつ', '~kagetsu', 'Months (duration)', 'මාස ගණන', 'මාස කීයක්ද (කාලය)', '🌙', '仕事（しごと）', 'වැඩ',
    '三か月働きました。', 'මාස තුනක් වැඩ කළා.', '何か月', 'なんかげつ', 'nankagetsu',
    'いっかげつ*:ikkagetsu にかげつ:nikagetsu さんかげつ:sankagetsu よんかげつ:yonkagetsu ごかげつ:gokagetsu ろっかげつ*:rokkagetsu ななかげつ:nanakagetsu はっかげつ*:hakkagetsu きゅうかげつ:kyuukagetsu じゅっかげつ*:jukkagetsu'],
  ['years', '～年', '～ねん', '~nen', 'Years', 'අවුරුදු ගණන', 'අවුරුදු කීයක්ද', '🎌', '日本（にほん）', 'ජපානය',
    '日本に三年います。', 'ජපානයේ අවුරුදු තුනක් ඉන්නවා.', '何年', 'なんねん', 'nannen',
    'いちねん:ichinen にねん:ninen さんねん:sannen よねん*:yonen ごねん:gonen ろくねん:rokunen ななねん:nananen はちねん:hachinen きゅうねん:kyuunen じゅうねん:juunen'],
  ['honorific-people', '～名様', '～めいさま', '~mei-sama', 'People (polite)', 'මිනිසුන් (ගෞරවයෙන්)', 'අවන්හලක/කඩේක අමුත්තන් ගණන් කරන්න', '🙇', 'お客さん（おきゃくさん）', 'අමුත්තා',
    '三名様ですね。', 'තුන්දෙනෙක් නේද? (අවන්හලේදී)', '何名様', 'なんめいさま', 'nanmei-sama',
    'いちめいさま:ichimeisama にめいさま:nimeisama さんめいさま:sanmeisama よんめいさま:yonmeisama ごめいさま:gomeisama ろくめいさま:rokumeisama ななめいさま:nanameisama はちめいさま:hachimeisama きゅうめいさま:kyuumeisama じゅうめいさま:juumeisama',
    'අවන්හලට ගියාම අහනවා: 何名様ですか。'],
];

function jpForm(symbol: string, n: number): string {
  const counterKanji = symbol.replace('～', '');
  if (symbol === '～つ') return n === 10 ? '十' : `${NUM_KANJI[n - 1]}つ`;
  return `${NUM_KANJI[n - 1]}${counterKanji}`;
}

export const COUNTER_TYPES: CounterType[] = RAW.map((r) => {
  const [id, symbol, kana, romaji, titleEn, si, countsSi, emoji, nounJp, nounSi,
    exampleJp, exampleSi, qJp, qKana, qRomaji, readingsRaw, special] = r;
  const readings: CounterReading[] = readingsRaw.split(' ').map((pair, i) => {
    const [kanaRaw, rom] = pair.split(':');
    const irregular = kanaRaw.endsWith('*');
    return {
      n: i + 1,
      jp: jpForm(symbol, i + 1),
      kana: irregular ? kanaRaw.slice(0, -1) : kanaRaw,
      romaji: rom,
      irregular,
    };
  });
  return {
    id, symbol, kana, romaji, titleEn, si, countsSi, emoji,
    exampleNounJp: nounJp, exampleNounSi: nounSi, exampleJp, exampleSi,
    question: { jp: qJp, kana: qKana, romaji: qRomaji },
    readings, special,
  };
});

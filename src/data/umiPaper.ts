import type { NormalizedQuiz, TaskCategory } from '../types';

/**
 * UMI කට්ටලය — JFT දෙසැම්බර්–ජනවාරි කාලපරිච්ඡේදය paper update notes
 * supplied by Lahiru (sessions 1–4). Sinhala text preserved as given.
 * Every mock question below is built only from this list.
 */
export interface UmiNote {
  jp: string;
  romaji?: string;
  si: string;
}

export const UMI_TITLE = 'Paper 17';
export const UMI_TITLE_SI = 'අධ්‍යයන සටහන්';

export const UMI_VOCAB: UmiNote[] = [
  { jp: '海（うみ）', romaji: 'Umi', si: 'සාගරය / මුහුද' },
  { jp: '自転車（じてんしゃ）', romaji: 'Jitensha', si: 'බයිසිකලය' },
  { jp: '忙しい（いそがしい）', romaji: 'Isogashii', si: 'කාර්යබහුල' },
  { jp: '付ける（つける）', romaji: 'Tsukeru', si: 'තබනවා / ගිල්වනවා / සවි කරනවා' },
  { jp: '苦手です（にがてです）', romaji: 'Nigate desu', si: 'අකමැතියි / කරන්න බැහැ (දුර්වලයි)' },
  { jp: 'あまり面白くなかった', romaji: 'Amari Omoshirokunakatta', si: 'එතරම් රසවත්/විනෝදජනක වුණේ නැහැ' },
  { jp: 'シャワーを浴びます', romaji: 'Shawaa o Abimasu', si: 'ෂවර් එකෙන් නානවා' },
  { jp: '図書館（としょかん）', romaji: 'Toshokan', si: 'පුස්තකාලය' },
  { jp: '天気（てんき）', romaji: 'Tenki', si: 'කාලගුණය' },
  { jp: 'もしかしたら / かも知れません', romaji: 'Moshikashitara / Kamo shiremasen', si: 'සමහරවිට / විය හැකියි' },
  { jp: '映画を見ました', romaji: 'Eiga o Mimashita', si: 'චිත්‍රපටයක් නැරඹුවා' },
  { jp: 'お腹（おなか）', romaji: 'Onaka', si: 'බඩ' },
  { jp: '病院（びょういん）', romaji: 'Byouin', si: 'රෝහල' },
];

export const UMI_EXPRESSIONS: UmiNote[] = [
  { jp: '趣味は読書で、特に歴史の本を読みます', romaji: 'Shumi wa dokusho de, tokuni rekishi no hon o yomimasu', si: 'මගේ විනෝදාංශය කියවීමයි, විශේෂයෙන්ම ඉතිහාස පොත් කියවනවා.' },
  { jp: '車が多すぎるので、渋滞が起こっています', romaji: 'Kuruma ga oosugiru node, juutai ga okotte imasu', si: 'වාහන වැඩි නිසා වාහන තදබදයක් ඇති වෙලා තියෙනවා.' },
  { jp: '予定の他の人がお知らせするために', romaji: 'Yotei no hoka no hito ga oshirase suru tame ni', si: 'සැලසුම ගැන අනෙකුත් අයට දැනුම් දීම සඳහා.' },
  { jp: 'バナナの料理です', romaji: 'Banana no ryouri desu', si: 'මේක කෙසෙල් වලින් සෑදූ කෑමක්.' },
  { jp: 'すみません、ここはどこですか？', romaji: 'Sumimasen, koko wa doko desu ka?', si: 'සමාවන්න, මේ කොහේද?' },
  { jp: '結婚したそうです', romaji: 'Kekkon shita soudesu', si: 'ආරංචියේ හැටියට විවාහ වෙලා (කසාද බැඳලා)ලු.' },
  { jp: 'ジュースお願いします', romaji: 'Juusu onegaishimasu', si: 'කරුණාකර මට ජූස් (පලතුරු බීම) එකක් දෙන්න / මට ජූස් එකක් ඕනේ.' },
  { jp: 'これから、どうしたんですか？', romaji: 'Korekara, doushita n desu ka?', si: 'දැන් ඉතින් මොකද කරන්නේ? / දැන් මොකක්ද වුණේ?' },
  { jp: '仕事を休んでもいいですか？', romaji: 'Shigoto o yasunde mo ii desu ka?', si: 'මට රැකියාවෙන් නිවාඩු ගන්න පුළුවන්ද? (වැඩට නොගිහින් ඉන්න පුළුවන්ද?)' },
  { jp: 'た方がいい', romaji: 'Ta hou ga ii', si: '...කරන එක වඩා හොඳයි.' },
];

export const UMI_LISTENING_NOTES: UmiNote[] = [
  { jp: '池田さんは休日はサッカーをします', romaji: 'Ikeda-san wa kyuujitsu wa sakkaa o shimasu', si: 'ඉකේඩා නිවාඩු දවස්වල පාපන්දු (ෆුට්බෝල්) සෙල්ලම් කරනවා.' },
  { jp: 'めがね', romaji: 'Megane (kacamata)', si: 'කණ්ණාඩි පැළඳ වාඩි වී සිටින කෙනා තෝරන්න.' },
  { jp: 'コーヒーカップ', romaji: 'Koohii kappu', si: 'කෝපි කෝප්පය අසලින් පීරිසිය තැබීම.' },
  { jp: '茶色（ちゃいろ）', romaji: 'Chairo', si: 'දුඹුරු පැහැති පෙට්ටියේ චොප්ස්ටික්ස් තැබීම.' },
  { jp: '沖縄（おきなわ）', romaji: 'Okinawa', si: 'කාන්තාව ඔකිනාවා යෑම – B. බෝට්ටුවක යන පුද්ගලයෙකුගේ රූපය තෝරන්න. (වැරදි නැතිනම් 2 වන කොටස කෑම ගැනයි.)' },
  { jp: '250円', romaji: 'Ni-hyaku go-juu en', si: 'ටිකට්පතේ මිල: යෙන් 250' },
  { jp: '土曜日（どようび）', romaji: 'Doyoubi', si: 'කයිවා (සංවාද) පන්තිය පැවැත්වෙන්නේ සෙනසුරාදා දිනයි.' },
  { jp: 'くだものを出します', romaji: 'Kudamono o dashimasu', si: 'පිරිමි පුද්ගලයා පලතුරු එළියට ගත යුතුයි – පලතුරු එළියට ගන්නවා / පිළිගන්වනවා.' },
  { jp: 'バナナ', romaji: 'Banana', si: '9a. කන්න පුළුවන් පලතුර: කෙසෙල්' },
  { jp: 'くすり', romaji: 'Kusuri', si: '9b. බොන බෙහෙත්: සුදු පාට බෙහෙත් 1ක්, රතු පාට බෙහෙත් 2ක්' },
  { jp: '受付（うけつけ）', romaji: 'Uketsuke', si: '10a. රූපය: පිළිගැනීමේ ස්ථානය / ලොබිය / ලියාපදිංචිය' },
  { jp: '事務室（じむしつ）', romaji: 'Jimushitsu', si: '10b. රූපය: කාර්යාලය' },
];

export const UMI_READING_NOTES: UmiNote[] = [
  { jp: '山田さんから電話がある', romaji: 'Yamada-san kara denwa ga aru', si: 'A විසින් B වෙත එවූ ඊමේල් පණිවිඩය — A. 山田さん වෙතින් දුරකථන ඇමතුමක් ඇවිත්' },
  { jp: 'やまださんのじむしょ', romaji: 'Yamada-san no jimusho', si: 'B. දිවා ආහාරයෙන් පසු යමදාගේ කාර්යාලයට යෑම' },
  { jp: 'お誕生日おめでとう', romaji: 'Otanjoubi omedetou', si: 'මැසෙන්ජර් පණිවිඩය: උපන්දින සුබ පැතුම් — a. උපන්දින කේක් රූපය, b. パーティー සාදය දැක්වෙන අංක 2 රූපය' },
  { jp: 'メール書きます。日本語を話します', romaji: 'Meeru kakimasu. Nihongo o hanashimasu', si: '3a. මම ඊමේල් එකක් ලියනවා. මම ජපන් භාෂාව කතා කරනවා.' },
  { jp: 'はじめてその人は何時行きますか？ 9:30', romaji: 'Hajimete sono hito wa nanji ikimasu ka?', si: '3b. ඒ පුද්ගලයා පළමු වරට යන්නේ කීයටද? පෙළේ අග සිට 2 වන පේළියේ ඇති 9:30 යන්න පිළිතුර ලෙස තෝරන්න.' },
  { jp: 'ファッション 2F', romaji: 'Fasshon 2F', si: 'バッグ විකුණන්නේ කීවන මහලේද? a. fashion යන වචනයෙන් සොයන්න – ඇත්තේ 2F (2 වන මහලේ)' },
  { jp: '3F 10:00', romaji: '3F juu-ji', si: 'b. 3 වන මහල (3F) පටන් ගන්නේ කීයටද? 10:00 ට' },
  { jp: '7日 = 1週間（いっしゅうかん）', romaji: 'Shuukan', si: '5a. පලතුරු සූදානම් කරන්නේ කොපමණ කාලයකටද? සති 1ක් (දින 7ක්)' },
  { jp: '地震（じしん）', romaji: 'Jishin', si: '5b. භූමිකම්පාවකදී දුවන විට කිසිවක් රැගෙන යන්න එපා – පහළම සටහනේ ඇත.' },
  { jp: '掃除機（そうじき）', romaji: 'Soujiki', si: 'වැකියුම් ක්ලීනර් ගැන කතාව – මිතුරෙකුගෙන් නිර්දේශයක් ලැබුණු.' },
  { jp: '友達からいいといいました', romaji: 'Tomodachi kara ii to iimashita', si: 'a. වැකියුම් ක්ලීනර් එකක් මිලදී ගත්තේ ඇයි? මිතුරා හොඳයි කියා පැවසූ නිසා.' },
  { jp: 'サイズは大きいです', romaji: 'Saizu wa ookii desu', si: 'b. පසුතැවෙන දේ කුමක්ද? ප්‍රමාණය විශාලයි.' },
];

type Raw = [jp: string, si: string, options: string[], correct: number, expl: string, audio?: string];

function build(prefix: string, cat: TaskCategory, title: string, rows: Raw[]): NormalizedQuiz[] {
  return rows.map(([jp, _si, options, correct, _expl, audio], i) => ({
    quiz_id: `umi_${prefix}_${String(i + 1).padStart(2, '0')}`,
    book_id: 'elem1',
    book_label: 'Paper 17',
    lesson: 1,
    can_do_id: `umi_${prefix}`,
    can_do_title_sinhala: 'Script & Vocabulary / Conversation / Listening / Reading',
    task_category: cat,
    question_type: 'multiple_choice',
    has_audio: Boolean(audio),
    audio_track: null,
    has_image: false,
    image_file: null,
    image_alt: null,
    question_japanese: jp,
    question_furigana: null,
    question_sinhala: '',
    options: options.map((text, oi) => ({ id: String(oi + 1), text })),
    correct_answer: String(correct + 1),
    audio_script_japanese: audio ?? null,
    audio_script_sinhala: null,
    explanation_sinhala: `Correct answer: ${options[correct]}`,
  }));
}


export const UMI_SCRIPT_VOCAB: NormalizedQuiz[] = build('sv', 'grammar_vocab', 'Section 1', [
  ['海（うみ）', '', ['sea / ocean', 'mountain', 'river'], 0, ''],
  ['bicycle', '', ['でんしゃ', '自転車（じてんしゃ）', 'くるま'], 1, ''],
  ['忙しい（いそがしい）', '', ['free', 'busy', 'sick'], 1, ''],
  ['付ける（つける）', '', ['open', 'eat', 'attach / put on'], 2, ''],
  ['苦手です（にがてです）', '', ['not good at / dislike', 'good at', 'like'], 0, ''],
  ['あまり面白くなかった', '', ['was very interesting', 'was not very interesting', 'was very difficult'], 1, ''],
  ['シャワーを浴びます', '', ['take a shower', 'get dressed', 'eat a meal'], 0, ''],
  ['library', '', ['病院（びょういん）', '図書館（としょかん）', '駅（えき）'], 1, ''],
  ['天気（てんき）', '', ['time', 'weather', 'temperature only'], 1, ''],
  ['もしかしたら / かも知れません', '', ['certainly', 'never', 'maybe / might'], 2, ''],
  ['映画を見ました', '', ['watched a movie', 'read a book', 'listened to a song'], 0, ''],
  ['お腹（おなか）', '', ['head', 'stomach', 'hand'], 1, ''],
  ['hospital', '', ['図書館（としょかん）', '学校（がっこう）', '病院（びょういん）'], 2, ''],
]);

export const UMI_CONV_EXPR: NormalizedQuiz[] = build('ce', 'grammar_vocab', 'Section 2', [
  ['趣味は読書で、特に歴史の本を読みます', '', ['My hobby is reading, especially history books.', 'I teach history.', 'I sell books.'], 0, ''],
  ['車が多すぎるので、渋滞が起こっています', '', ['The road is clear because there are few cars.', 'There is a traffic jam because there are too many cars.', 'I bought a car.'], 1, ''],
  ['予定の他の人がお知らせするために', '', ['to cancel the plan', 'to inform other people about the plan', 'to wait for others'], 1, ''],
  ['バナナの料理です', '', ['This is a dish made with banana.', 'I want a banana.', 'The bananas are finished.'], 0, ''],
  ['すみません、ここはどこですか？', '', ['Excuse me, where is this?', 'How much is this?', 'Who are you?'], 0, ''],
  ['結婚したそうです', '', ['I will get married.', 'I heard he/she got married.', 'The wedding was cancelled.'], 1, ''],
  ['ジュースお願いします', '', ['The juice is finished.', 'Juice, please.', 'The juice is not tasty.'], 1, ''],
  ['これから、どうしたんですか？', '', ['What happened / what now?', 'Where did you come from?', 'What time will you go?'], 0, ''],
  ['仕事を休んでもいいですか？', '', ['Is work finished?', 'May I take a day off work?', 'Is the job difficult?'], 1, ''],
  ['た方がいい', '', ['must not do', 'had better do', 'cannot do'], 1, ''],
  ['At a restaurant, you want to order juice. What do you say?', '', ['ジュースお願いします', '結婚したそうです', 'ここはどこですか？'], 0, ''],
  ['You want permission to take a day off work. What do you say?', '', ['バナナの料理です', '仕事を休んでもいいですか？', '趣味は読書です'], 1, ''],
]);

export const UMI_LISTENING: NormalizedQuiz[] = build('ls', 'listening', 'Section 3', [
  ['池田さんは休日はサッカーをします', '', ['plays soccer', 'swims', 'reads books'], 0, '', '池田さんは休日はサッカーをします。'],
  ['めがねをかけた人', '', ['person wearing a hat', 'person wearing glasses, sitting', 'person standing'], 1, '', 'めがねをかけた人です。'],
  ['コーヒーカップのそばに置きます', '', ['beside the coffee cup', 'under the table', 'inside the cup'], 0, '', 'コーヒーカップのそばに置きます。'],
  ['茶色の箱に箸を入れます', '', ['red box', 'brown box', 'white box'], 1, '', '茶色の箱に箸を入れます。'],
  ['女の人は沖縄へ行きます', '', ['A. airplane', 'B. person on a boat', 'C. train'], 1, '', '女の人は沖縄へ行きます。'],
  ['チケットは250円です', '', ['150円', '250円', '350円'], 1, '', 'チケットは250円です。'],
  ['会話のクラスは土曜日です', '', ['Sunday', 'Saturday', 'Monday'], 1, '', '会話のクラスは土曜日です。'],
  ['くだものを出します', '', ['serve / bring out the fruit', 'eat the fruit', 'wash the fruit'], 0, '', 'くだものを出します。'],
  ['食べられる果物はバナナです', '', ['apple', 'banana', 'grapes'], 1, '', '食べられる果物はバナナです。'],
  ['白い薬を1つ、赤い薬を2つ飲みます', '', ['2 white, 1 red', '1 white, 2 red', 'only 1 white'], 1, '', '白い薬を1つ、赤い薬を2つ飲みます。'],
  ['受付（うけつけ）', '', ['reception desk', 'office', 'classroom'], 0, '', '受付です。'],
  ['事務室（じむしつ）', '', ['reception desk', 'office', 'restaurant'], 1, '', '事務室です。'],
]);

export const UMI_READING: NormalizedQuiz[] = build('rd', 'reading', 'Section 4', [
  ['山田さんから電話がある', '', ['There was a phone call from Yamada-san', 'Yamada-san sent an email', 'B called Yamada-san'], 0, ''],
  ['昼ごはんのあと、やまださんのじむしょへ行きます', '', ['home', "Yamada-san's office", 'school'], 1, ''],
  ['お誕生日おめでとう', '', ['Happy birthday', 'Have a good trip', 'Thank you'], 0, ''],
  ['パーティー', '', ['a. birthday cake picture', 'b. party picture No. 2', 'c. flower picture'], 1, ''],
  ['メール書きます。日本語を話します', '', ['I write an email. I speak Japanese.', 'I read an email.', 'I write Japanese.'], 0, ''],
  ['はじめてその人は何時行きますか？', '', ['9:00', '9:30', '10:30'], 1, ''],
  ['ファッション', '', ['1F', '2F', '3F'], 1, ''],
  ['3F', '', ['9:00', '10:00', '11:00'], 1, ''],
  ['7日 = 1週間', '', ['3 days', '1 week (7 days)', '1 month'], 1, ''],
  ['地震のとき', '', ['take your bag', 'take nothing with you', 'take your books'], 1, ''],
  ['掃除機（そうじき）', '', ['about a vacuum cleaner', 'about a refrigerator', 'about a TV'], 0, ''],
  ['友達からいいといいました', '', ['because it was cheap', 'because a friend said it was good', 'because the old one broke'], 1, ''],
  ['サイズは大きいです', '', ['The size is big', 'The price is high', 'The sound is loud'], 0, ''],
]);

export const UMI_QUESTION_COUNT =
  UMI_SCRIPT_VOCAB.length + UMI_CONV_EXPR.length + UMI_LISTENING.length + UMI_READING.length;

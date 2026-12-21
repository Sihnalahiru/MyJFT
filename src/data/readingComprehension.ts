// Reading Comprehension for JFT-Basic: short notices, messages and
// forms/tickets like the ones in the real exam, with Sinhala explanations.
// Answers are stored in the existing `answered` map with `reading-` ids so
// cloud sync keeps working with the deployed Firestore rules.

export type ReadingCategoryId = 'notices' | 'messages' | 'forms';

export interface ReadingQuestion {
id: string;
questionJp: string;
questionSi: string;
options: string[];
/** Index into options. */
correctIndex: number;
explanationSi: string;
}

export interface ReadingPassage {
id: string;
category: ReadingCategoryId;
title: string;
titleSi: string;
emoji: string;
/** Japanese text, one line per entry. */
lines: string[];
keyVocab: Array<{ jp: string; reading: string; si: string}>;
questions: ReadingQuestion[];
}

export interface ReadingCategory {
id: ReadingCategoryId;
title: string;
jp: string;
si: string;
emoji: string;
}

export const READING_CATEGORIES: ReadingCategory[] = [
{ id: 'notices', title: 'Notices & Signs', jp: 'おしらせ・ひょうしき', si: 'දැන්වීම් පුවරු', emoji: '📋'},
{ id: 'messages', title: 'Emails & Messages', jp: 'メール・メッセージ', si: 'කෙටි පණිවිඩ සහ ඊමේල්', emoji: '💬'},
{ id: 'forms', title: 'Forms & Tickets', jp: 'フォーム・きっぷ', si: 'පෝරම සහ ටිකට්පත්', emoji: '🎫'},
];

export const READING_PASSAGES: ReadingPassage[] = [
// ---------------- Notices & Signs ----------------
{
id: 'notice-shop-hours',
category: 'notices',
title: 'Shop Closing Notice',
titleSi: 'කඩය වසා ඇති වේලාවන්',
emoji: '🏪',
lines: [
'',
'さくらスーパーは、来週の月曜日から金曜日まで、',
'夜9時に閉まります。',
'土曜日と日曜日は、いつもどおり夜11時まで開いています。',
'ご迷惑をおかけしますが、よろしくお願いします。',
],
keyVocab: [
{ jp: 'お知らせ', reading: 'おしらせ', si: 'දැන්වීම'},
{ jp: '閉まります', reading: 'しまります', si: 'වැසෙනවා'},
{ jp: 'いつもどおり', reading: 'いつもどおり', si: 'සුපුරුදු පරිදි'},
{ jp: 'ご迷惑', reading: 'ごめいわく', si: 'අපහසුතාවය'},
],
questions: [
{
id: 'reading-notice-shop-hours-q1',
questionJp: '来週の火曜日、店は何時に閉まりますか。',
questionSi: 'ලබන සතියේ අඟහරුවාදා කඩය කීයටද වැසෙන්නේ?',
options: ['夜9時', '夜11時', '朝9時'],
correctIndex: 0,
explanationSi: 'සඳුදා සිට සිකුරාදා දක්වා රාත්‍රී 9ට වැසෙනවා කියා දැන්වීමේ තියෙනවා.',
},
{
id: 'reading-notice-shop-hours-q2',
questionJp: '土曜日はどうですか。',
questionSi: 'සෙනසුරාදා කොහොමද?',
options: ['休みです', '夜11時まで開いています', '夜9時に閉まります'],
correctIndex: 1,
explanationSi: 'සෙනසුරාදා සහ ඉරිදා සුපුරුදු පරිදි රාත්‍රී 11 දක්වා විවෘතයි.',
},
{
id: 'reading-notice-shop-hours-q3',
questionJp: 'このお知らせは、何についてですか。',
questionSi: 'මේ දැන්වීම කුමක් ගැනද?',
options: ['新しい商品', '店が閉まる時間', 'アルバイトの募集'],
correctIndex: 1,
explanationSi: 'දැන්වීම කඩය වැසෙන වේලාව වෙනස් වීම ගැනයි.',
},
],
},
{
id: 'notice-discount',
category: 'notices',
title: 'Discount Sale',
titleSi: 'වට්ටම් දැන්වීම',
emoji: '🏷️',
lines: [
'',
'今週の土曜日と日曜日、すべての野菜と果物が20%安くなります。',
'肉と魚は安くなりません。',
'ポイントカードを持っている人は、さらに5%安くなります。',
],
keyVocab: [
{ jp: '安くなります', reading: 'やすくなります', si: 'ලාබ වෙනවා'},
{ jp: 'すべて', reading: 'すべて', si: 'සියල්ලම'},
{ jp: 'さらに', reading: 'さらに', si: 'තවත්'},
],
questions: [
{
id: 'reading-notice-discount-q1',
questionJp: '何が20%安くなりますか。',
questionSi: 'මොනවද 20%ක් ලාබ වෙන්නේ?',
options: ['肉と魚', '野菜と果物', 'すべての商品'],
correctIndex: 1,
explanationSi: 'එළවළු සහ පළතුරු පමණක් 20%ක් ලාබ වෙනවා.',
},
{
id: 'reading-notice-discount-q2',
questionJp: 'セールはいつですか。',
questionSi: 'සේල් එක කවදාද?',
options: ['月曜日と火曜日', '土曜日と日曜日', '毎日'],
correctIndex: 1,
explanationSi: 'මේ සතියේ සෙනසුරාදා සහ ඉරිදා.',
},
{
id: 'reading-notice-discount-q3',
questionJp: 'ポイントカードがある人はどうなりますか。',
questionSi: 'පොයින්ට් කාඩ් එක ඇති අයට මොකද වෙන්නේ?',
options: ['さらに5%安くなります', '無料になります', '何も変わりません'],
correctIndex: 0,
explanationSi: 'පොයින්ට් කාඩ් ඇති අයට තවත් 5%ක් ලාබ වෙනවා.',
},
],
},
{
id: 'notice-no-smoking',
category: 'notices',
title: 'No Smoking / No Photos',
titleSi: 'දුම්පානය / ඡායාරූප තහනම්',
emoji: '🚭',
lines: [
'',
'この建物の中では、タバコを吸わないでください。',
'写真を撮ることも禁止です。',
'タバコは、外の喫煙所でお願いします。',
],
keyVocab: [
{ jp: '吸わないでください', reading: 'すわないでください', si: 'බොන්න එපා (දුම්)'},
{ jp: '禁止', reading: 'きんし', si: 'තහනම්'},
{ jp: '喫煙所', reading: 'きつえんじょ', si: 'දුම් බොන තැන'},
],
questions: [
{
id: 'reading-notice-no-smoking-q1',
questionJp: '建物の中で、してはいけないことは何ですか。',
questionSi: 'ගොඩනැගිල්ල ඇතුළේ කරන්න තහනම් දේ මොනවද?',
options: ['タバコと写真', '食事だけ', '電話だけ'],
correctIndex: 0,
explanationSi: 'දුම් බීම සහ ඡායාරූප ගැනීම දෙකම තහනම්.',
},
{
id: 'reading-notice-no-smoking-q2',
questionJp: 'タバコはどこで吸えますか。',
questionSi: 'දුම් බොන්න පුළුවන් කොහෙද?',
options: ['建物の中', '外の喫煙所', 'どこでもいい'],
correctIndex: 1,
explanationSi: 'එළියේ ඇති දුම් බොන තැනදී පමණයි.',
},
{
id: 'reading-notice-no-smoking-q3',
questionJp: '「禁止」と同じ意味はどれですか。',
questionSi: '“තහනම්” යන්නට සමාන අර්ථය කුමක්ද?',
options: ['してはいけません', 'してもいいです', 'しなければなりません'],
correctIndex: 0,
explanationSi: '禁止 = කරන්න එපා / තහනම්.',
},
],
},
{
id: 'notice-library',
category: 'notices',
title: 'Library Holiday',
titleSi: 'පුස්තකාල නිවාඩුව',
emoji: '📚',
lines: [
'',
'12月29日から1月3日まで、図書館は休みです。',
'本を返す人は、入口の返却ボックスに入れてください。',
'1月4日から、いつもどおり開きます。',
],
keyVocab: [
{ jp: '図書館', reading: 'としょかん', si: 'පුස්තකාලය'},
{ jp: '返す', reading: 'かえす', si: 'ආපසු දෙනවා'},
{ jp: '返却ボックス', reading: 'へんきゃくぼっくす', si: 'ආපසු දමන පෙට්ටිය'},
],
questions: [
{
id: 'reading-notice-library-q1',
questionJp: '図書館はいつ休みですか。',
questionSi: 'පුස්තකාලය නිවාඩු කවදා සිට කවදා දක්වාද?',
options: ['12月29日から1月3日まで', '1月4日から', '毎週月曜日'],
correctIndex: 0,
explanationSi: 'දෙසැම්බර් 29 සිට ජනවාරි 3 දක්වා වසා තියෙනවා.',
},
{
id: 'reading-notice-library-q2',
questionJp: '休みの間、本はどうしますか。',
questionSi: 'නිවාඩු කාලයේ පොත් ආපසු දෙන්නේ කොහොමද?',
options: ['家に持って帰ります', '入口のボックスに入れます', '捨てます'],
correctIndex: 1,
explanationSi: 'දොරටුව ළඟ ඇති ආපසු දමන පෙට්ටියට දාන්න.',
},
{
id: 'reading-notice-library-q3',
questionJp: '図書館はいつから開きますか。',
questionSi: 'පුස්තකාලය නැවත අරින්නේ කවදා සිටද?',
options: ['1月3日', '1月4日', '12月29日'],
correctIndex: 1,
explanationSi: 'ජනවාරි 4 සිට සුපුරුදු පරිදි අරිනවා.',
},
],
},
// ---------------- Emails & Messages ----------------
{
id: 'message-meet-friend',
category: 'messages',
title: 'Meeting a Friend',
titleSi: 'මිතුරෙකු හමුවීම',
emoji: '👋',
lines: [
'アマルさんへ',
'明日、駅前のカフェで会いませんか。',
'午後3時に、改札の前で待っています。',
'遅れる時は、電話してください。',
'— ユキ',
],
keyVocab: [
{ jp: '会いませんか', reading: 'あいませんか', si: 'හමුවෙමුද?'},
{ jp: '改札', reading: 'かいさつ', si: 'ටිකට් දොරටුව'},
{ jp: '遅れる', reading: 'おくれる', si: 'පරක්කු වෙනවා'},
],
questions: [
{
id: 'reading-message-meet-friend-q1',
questionJp: '二人はどこで会いますか。',
questionSi: 'දෙදෙනා හමුවෙන්නේ කොහෙද?',
options: ['カフェの中', '改札の前', 'アマルさんの家'],
correctIndex: 1,
explanationSi: 'යුකි ටිකට් දොරටුව ඉදිරිපස බලා ඉන්නවා.',
},
{
id: 'reading-message-meet-friend-q2',
questionJp: '何時に会いますか。',
questionSi: 'හමුවෙන්නේ කීයටද?',
options: ['午前3時', '午後3時', '午後5時'],
correctIndex: 1,
explanationSi: 'පස්වරු 3ට.',
},
{
id: 'reading-message-meet-friend-q3',
questionJp: '遅れる時は、どうしますか。',
questionSi: 'පරක්කු වෙනවා නම් මොකද කරන්න ඕනේ?',
options: ['電話します', 'メールします', '何もしません'],
correctIndex: 0,
explanationSi: 'පරක්කු නම් දුරකථන ඇමතුමක් දෙන්න කියලා තියෙනවා.',
},
],
},
{
id: 'message-change-appointment',
category: 'messages',
title: 'Changing an Appointment',
titleSi: 'හමුවීමක් වෙනස් කිරීම',
emoji: '📅',
lines: [
'田中先生へ',
'すみません。金曜日の3時の約束ですが、仕事が忙しくて行けません。',
'土曜日の午前10時に変えてもいいですか。',
'よろしくお願いします。',
'— ラヒル',
],
keyVocab: [
{ jp: '約束', reading: 'やくそく', si: 'පොරොන්දුව / හමුවීම'},
{ jp: '行けません', reading: 'いけません', si: 'යන්න බැහැ'},
{ jp: '変えてもいいですか', reading: 'かえてもいいですか', si: 'වෙනස් කළාට කමක් නැද්ද?'},
],
questions: [
{
id: 'reading-message-change-appointment-q1',
questionJp: 'ラヒルさんは、なぜ金曜日に行けませんか。',
questionSi: 'ලාහිල්ට සිකුරාදා යන්න බැරි ඇයි?',
options: ['病気だから', '仕事が忙しいから', '雨だから'],
correctIndex: 1,
explanationSi: 'වැඩ කාර්යබහුල නිසා යන්න බැහැ කියලා තියෙනවා.',
},
{
id: 'reading-message-change-appointment-q2',
questionJp: '新しい約束はいつですか。',
questionSi: 'අලුත් හමුවීම කවදාද?',
options: ['土曜日の午前10時', '金曜日の3時', '土曜日の午後10時'],
correctIndex: 0,
explanationSi: 'සෙනසුරාදා පෙරවරු 10ට වෙනස් කරන්න අහනවා.',
},
{
id: 'reading-message-change-appointment-q3',
questionJp: 'このメールは誰に書いていますか。',
questionSi: 'මේ ඊමේල් එක ලියන්නේ කාටද?',
options: ['友達', '田中先生', '会社'],
correctIndex: 1,
explanationSi: 'තනකා ගුරුතුමාටයි ලියලා තියෙන්නේ.',
},
],
},
{
id: 'message-work-shift',
category: 'messages',
title: 'Work Shift Message',
titleSi: 'වැඩ මුරය ගැන පණිවිඩය',
emoji: '🏭',
lines: [
'おはようございます。店長の佐藤です。',
'明日の仕事は、朝8時から夕方5時までです。',
'昼ごはんは12時から1時間です。',
'制服を忘れないでください。',
],
keyVocab: [
{ jp: '店長', reading: 'てんちょう', si: 'කඩයේ කළමනාකරු'},
{ jp: '夕方', reading: 'ゆうがた', si: 'සවස'},
{ jp: '制服', reading: 'せいふく', si: 'නිල ඇඳුම'},
],
questions: [
{
id: 'reading-message-work-shift-q1',
questionJp: '明日の仕事は何時からですか。',
questionSi: 'හෙට වැඩ පටන් ගන්නේ කීයටද?',
options: ['朝8時', '夕方5時', '昼12時'],
correctIndex: 0,
explanationSi: 'උදේ 8 සිට සවස 5 දක්වා වැඩ.',
},
{
id: 'reading-message-work-shift-q2',
questionJp: '昼ごはんの時間はどのくらいですか。',
questionSi: 'දවල් කෑම විවේකය කොච්චර වෙලාවක්ද?',
options: ['30分', '1時間', '2時間'],
correctIndex: 1,
explanationSi: '12 සිට පැයක් විවේකය.',
},
{
id: 'reading-message-work-shift-q3',
questionJp: '忘れてはいけないものは何ですか。',
questionSi: 'අමතක කරන්න එපා කියන්නේ මොකක්ද?',
options: ['制服', 'お金', '電話'],
correctIndex: 0,
explanationSi: 'නිල ඇඳුම අමතක කරන්න එපා කියලා තියෙනවා.',
},
],
},
{
id: 'message-birthday',
category: 'messages',
title: 'Birthday Party Invite',
titleSi: 'උපන්දින සාදයට ආරාධනය',
emoji: '🎂',
lines: [
'みんなへ',
'来週の日曜日、私の家で誕生日パーティーをします。',
'午後6時からです。食べ物は私が作ります。',
'飲み物だけ、持ってきてください。',
'— メイ',
],
keyVocab: [
{ jp: '誕生日', reading: 'たんじょうび', si: 'උපන්දිනය'},
{ jp: '作ります', reading: 'つくります', si: 'හදනවා'},
{ jp: '持ってきてください', reading: 'もってきてください', si: 'අරගෙන එන්න'},
],
questions: [
{
id: 'reading-message-birthday-q1',
questionJp: 'パーティーはいつですか。',
questionSi: 'සාදය කවදාද?',
options: ['今週の日曜日', '来週の日曜日', '来週の土曜日'],
correctIndex: 1,
explanationSi: 'ලබන සතියේ ඉරිදා.',
},
{
id: 'reading-message-birthday-q2',
questionJp: '食べ物は誰が作りますか。',
questionSi: 'කෑම හදන්නේ කවුද?',
options: ['メイさん', 'みんな', '店の人'],
correctIndex: 0,
explanationSi: 'මෙයි කෑම හදනවා කියලා තියෙනවා.',
},
{
id: 'reading-message-birthday-q3',
questionJp: '何を持って行きますか。',
questionSi: 'අරගෙන යන්න ඕනේ මොනවද?',
options: ['食べ物', '飲み物', 'プレゼントだけ'],
correctIndex: 1,
explanationSi: 'බීම වර්ග පමණක් අරගෙන එන්න කියලා තියෙනවා.',
},
],
},
// ---------------- Forms & Tickets ----------------
{
id: 'form-train-ticket',
category: 'forms',
title: 'Train Ticket',
titleSi: 'දුම්රිය ටිකට්පත',
emoji: '🚃',
lines: [
'',
'東京 → 横浜',
'出発： 9:15　到着： 9:47',
'3番ホーム　急行',
'運賃： 480円',
],
keyVocab: [
{ jp: '乗車券', reading: 'じょうしゃけん', si: 'ප්‍රවේශ පත්‍රය'},
{ jp: '出発', reading: 'しゅっぱつ', si: 'පිටත්වීම'},
{ jp: '到着', reading: 'とうちゃく', si: 'ළඟාවීම'},
{ jp: '運賃', reading: 'うんちん', si: 'ගාස්තුව'},
],
questions: [
{
id: 'reading-form-train-ticket-q1',
questionJp: '電車は何時に出発しますか。',
questionSi: 'දුම්රිය පිටත් වෙන්නේ කීයටද?',
options: ['9:15', '9:47', '3:00'],
correctIndex: 0,
explanationSi: 'පිටත්වීම 9:15, ළඟාවීම 9:47.',
},
{
id: 'reading-form-train-ticket-q2',
questionJp: '何番ホームから乗りますか。',
questionSi: 'නගින්නේ කීවැනි වේදිකාවෙන්ද?',
options: ['1番', '3番', '9番'],
correctIndex: 1,
explanationSi: '3 වැනි වේදිකාවෙන්.',
},
{
id: 'reading-form-train-ticket-q3',
questionJp: '運賃はいくらですか。',
questionSi: 'ගාස්තුව කීයද?',
options: ['480円', '840円', '無料'],
correctIndex: 0,
explanationSi: 'ගාස්තුව යෙන් 480යි.',
},
],
},
{
id: 'form-hospital-card',
category: 'forms',
title: 'Hospital Card',
titleSi: 'රෝහල් කාඩ්පත',
emoji: '🏥',
lines: [
'　さくら病院',
'名前： ラヒル・マドゥサンカ',
'受付： 午前8時30分から11時30分まで',
'次の予約： 5月10日（金）午前10時',
'保険証を忘れないでください。',
],
keyVocab: [
{ jp: '診察券', reading: 'しんさつけん', si: 'රෝහල් කාඩ්පත'},
{ jp: '受付', reading: 'うけつけ', si: 'ලියාපදිංචි කවුන්ටරය'},
{ jp: '予約', reading: 'よやく', si: 'වෙන්කිරීම (අපොයින්ට්මන්ට්)'},
{ jp: '保険証', reading: 'ほけんしょう', si: 'රක්ෂණ කාඩ්පත'},
],
questions: [
{
id: 'reading-form-hospital-card-q1',
questionJp: '受付は何時までですか。',
questionSi: 'ලියාපදිංචිය කීයට වෙනකම්ද?',
options: ['午前10時', '午前11時30分', '午後5時'],
correctIndex: 1,
explanationSi: 'පෙරවරු 8:30 සිට 11:30 දක්වා.',
},
{
id: 'reading-form-hospital-card-q2',
questionJp: '次の予約はいつですか。',
questionSi: 'ඊළඟ අපොයින්ට්මන්ට් එක කවදාද?',
options: ['5月10日午前10時', '5月1日', '毎週金曜日'],
correctIndex: 0,
explanationSi: 'මැයි 10 සිකුරාදා පෙරවරු 10ට.',
},
{
id: 'reading-form-hospital-card-q3',
questionJp: '忘れてはいけないものは何ですか。',
questionSi: 'අමතක කරන්න එපා කියන්නේ මොකක්ද?',
options: ['保険証', 'お金', '本'],
correctIndex: 0,
explanationSi: 'රක්ෂණ කාඩ්පත අමතක කරන්න එපා.',
},
],
},
{
id: 'form-post-office',
category: 'forms',
title: 'Post Office Form',
titleSi: 'තැපැල් පෝරමය',
emoji: '📮',
lines: [
'',
'1. この紙に、名前と住所を書いてください。',
'2. 荷物の重さをはかります。',
'3. 料金を払ってください。現金だけです。',
'外国へは、約1週間かかります。',
],
keyVocab: [
{ jp: '荷物', reading: 'にもつ', si: 'පාර්සලය / බඩු'},
{ jp: '住所', reading: 'じゅうしょ', si: 'ලිපිනය'},
{ jp: '料金', reading: 'りょうきん', si: 'ගාස්තුව'},
{ jp: '現金', reading: 'げんきん', si: 'අතේ මුදල්'},
],
questions: [
{
id: 'reading-form-post-office-q1',
questionJp: '最初に何をしますか。',
questionSi: 'මුලින්ම කරන්නේ මොකක්ද?',
options: ['料金を払います', '名前と住所を書きます', '重さをはかります'],
correctIndex: 1,
explanationSi: 'මුලින්ම නම සහ ලිපිනය ලියන්න ඕනේ.',
},
{
id: 'reading-form-post-office-q2',
questionJp: '料金はどうやって払いますか。',
questionSi: 'ගාස්තුව ගෙවන්නේ කොහොමද?',
options: ['カードで', '現金で', '無料です'],
correctIndex: 1,
explanationSi: 'අතේ මුදල් පමණයි කියලා තියෙනවා.',
},
{
id: 'reading-form-post-office-q3',
questionJp: '外国へ荷物はどのくらいかかりますか。',
questionSi: 'විදේශයට පාර්සලය යන්න කොච්චර කල් යනවද?',
options: ['約1日', '約1週間', '約1か月'],
correctIndex: 1,
explanationSi: 'සතියක් විතර යනවා.',
},
],
},
{
id: 'form-bank',
category: 'forms',
title: 'Bank Notice',
titleSi: 'බැංකු දැන්වීම',
emoji: '🏦',
lines: [
'',
'ATMは、朝7時から夜10時まで使えます。',
'日曜日は、夜8時までです。',
'通帳を作る時は、パスポートと在留カードを持ってきてください。',
],
keyVocab: [
{ jp: '使えます', reading: 'つかえます', si: 'භාවිතා කරන්න පුළුවන්'},
{ jp: '通帳', reading: 'つうちょう', si: 'බැංකු පොත'},
{ jp: '在留カード', reading: 'ざいりゅうかーど', si: 'නේවාසික කාඩ්පත'},
],
questions: [
{
id: 'reading-form-bank-q1',
questionJp: 'ATMは夜何時まで使えますか。',
questionSi: 'ATM එක රෑ කීයට වෙනකම් භාවිතා කරන්න පුළුවන්ද?',
options: ['夜8時', '夜10時', '24時間'],
correctIndex: 1,
explanationSi: 'සාමාන්‍යයෙන් රාත්‍රී 10 දක්වා; ඉරිදා රාත්‍රී 8 දක්වා.',
},
{
id: 'reading-form-bank-q2',
questionJp: '日曜日はどうですか。',
questionSi: 'ඉරිදා කොහොමද?',
options: ['休みです', '夜8時までです', '朝だけです'],
correctIndex: 1,
explanationSi: 'ඉරිදා රාත්‍රී 8 දක්වා පමණයි.',
},
{
id: 'reading-form-bank-q3',
questionJp: '通帳を作る時、何がいりますか。',
questionSi: 'බැංකු පොතක් හදන්න මොනවද ඕනේ?',
options: ['パスポートと在留カード', '写真だけ', '何もいりません'],
correctIndex: 0,
explanationSi: 'ගමන් බලපත්‍රය සහ නේවාසික කාඩ්පත ඕනේ.',
},
],
},
];

export function readingPassagesIn(category: ReadingCategoryId): ReadingPassage[] {
return READING_PASSAGES.filter((p) => p.category === category);
}

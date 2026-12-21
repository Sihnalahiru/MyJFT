export interface VisualBadge {
  symbol: string;
  label: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

interface BadgeRule {
  test: RegExp;
  badge: VisualBadge;
}

const RULES: BadgeRule[] = [
  // Greetings & Polite Expressions
  {
    test: /こんにちは|おはよう|こんばんは|さようなら|ありがとう|すみません|失礼|しつれい|よろしく|おつかれ|お疲れ|ただいま|おかえり|いって|いただきます|ごちそう|おめでとう|hello|good morning|good evening|goodbye|thank|sorry|excuse|greeting|ආයුබෝවන්|ස්තුතියි|සමාවෙන්න|ආචාර/i,
    badge: { symbol: '👋', label: 'Greeting', bgClass: 'bg-emerald-50', borderClass: 'border-emerald-200', textClass: 'text-emerald-700' },
  },
  // Drinks
  {
    test: /コーヒー|お茶|おちゃ|水|みず|ジュース|ビール|お酒|おさけ|ミルク|牛乳|ぎゅうにゅう|紅茶|こうちゃ|飲|のみ|のむ|coffee|tea|water|juice|milk|beer|drink|alcohol|කෝපි|තේ|වතුර|බීම|කිරි/i,
    badge: { symbol: '☕', label: 'Drink', bgClass: 'bg-amber-50', borderClass: 'border-amber-200', textClass: 'text-amber-700' },
  },
  // Food & Meals
  {
    test: /ご飯|ごはん|食べ|たべ|ラーメン|カレー|パン|肉|にく|魚|さかな|野菜|やさい|果物|くだもの|ケーキ|寿司|すし|うどん|おにぎり|サンドイッチ|卵|たまご|料理|りょうり|食堂|しょくどう|レストラン|おいし|甘|あま|辛|から|menu|food|meal|rice|bread|meat|fish|vegetable|fruit|cake|lunch|dinner|breakfast|restaurant|කෑම|බත්|පාන්|මස්|මාළු|එළවළු|පලතුරු|රස/i,
    badge: { symbol: '🍜', label: 'Food', bgClass: 'bg-orange-50', borderClass: 'border-orange-200', textClass: 'text-orange-700' },
  },
  // Health, Body & Hospital
  {
    test: /病院|びょういん|医者|いしゃ|薬|くすり|熱|ねつ|痛|いた|風邪|かぜ|頭痛|のど|おなか|腰|こし|体|からだ|健康|けんこう|アレルギー|眠|ねむ|目|め|耳|みみ|口|くち|手|て|足|あし|頭|あたま|hospital|clinic|doctor|medicine|fever|pain|sick|health|allergy|ear|eye|hand|foot|head|body|රෝහල|වෛද්‍ය|බෙහෙත්|උණ|රිදෙනවා|කන|ඇස|සෞඛ්‍ය/i,
    badge: { symbol: '💊', label: 'Health', bgClass: 'bg-rose-50', borderClass: 'border-rose-200', textClass: 'text-rose-700' },
  },
  // Transport & Travel
  {
    test: /電車|でんしゃ|バス|駅|えき|車|くるま|自転車|じてんしゃ|飛行機|ひこうき|地下鉄|ちかてつ|タクシー|船|ふね|ホーム|切符|きっぷ|運転|うんてん|道|みち|右|みぎ|左|ひだり|旅行|りょこう|地図|ちず|空港|くうこう|train|bus|station|car|bicycle|bike|airplane|flight|ticket|map|travel|airport|road|turn|platform|දුම්රිය|බස්|ස්ටේෂන්|මෝටර්|බයිසිකල්|ගුවන්|ප්‍රවේශ|සිතියම|සංචාර/i,
    badge: { symbol: '🚆', label: 'Transit', bgClass: 'bg-sky-50', borderClass: 'border-sky-200', textClass: 'text-sky-700' },
  },
  // Weather & Seasons
  {
    test: /天気|てんき|雨|あめ|晴れ|はれ|曇|くもり|雪|ゆき|風|かぜ|台風|たいふう|暑い|あつい|寒い|さむい|暖|あたた|涼|すず|春|はる|夏|なつ|秋|あき|冬|ふゆ|季節|きせつ|weather|rain|sunny|cloudy|snow|typhoon|hot|cold|warm|cool|spring|summer|autumn|winter|season|කාලගුණ|වැස්ස|අව්ව|හිම|කුණාටු|රස්නෙ|සීතල|සෘතු/i,
    badge: { symbol: '☀️', label: 'Weather', bgClass: 'bg-cyan-50', borderClass: 'border-cyan-200', textClass: 'text-cyan-700' },
  },
  // Safety & Disaster
  {
    test: /地震|じしん|火事|かじ|非常口|ひじょうぐち|危|あぶ|気をつけ|注意|ちゅうい|助|たすけ|逃げ|にげ|地震|避難|ひなん|earthquake|fire|emergency|danger|help|safety|escape|භූමිකම්පා|ගිනි|හදිසි|අනතුරු|ආරක්ෂ|උදව්/i,
    badge: { symbol: '⛑️', label: 'Safety', bgClass: 'bg-red-50', borderClass: 'border-red-200', textClass: 'text-red-700' },
  },
  // Shopping, Money & Prices
  {
    test: /円|えん|お金|おかね|いくら|買い|かい|店|みせ|コンビニ|スーパー|デパート|レシート|クーポン|安|やす|高|たか|払い|はらい|レジ|袋|ふくろ|財布|さいふ|売|うり|注文|ちゅうもん|yen|money|price|buy|shop|store|supermarket|receipt|coupon|cheap|expensive|pay|sell|bag|wallet|order|යෙන්|මුදල්|මිල|කඩේ|සාප්පු|ගෙව|ලාභ|ගණන්/i,
    badge: { symbol: '💴', label: 'Shopping', bgClass: 'bg-lime-50', borderClass: 'border-lime-200', textClass: 'text-lime-700' },
  },
  // Time, Days & Calendar
  {
    test: /時|じ|分|ふん|ぷん|午前|ごぜん|午後|ごご|朝|あさ|昼|ひる|夜|よる|今日|きょう|明日|あした|昨日|きのう|毎日|まいにち|月曜|火曜|水曜|木曜|金曜|土曜|日曜|曜日|ようび|週|しゅう|月|がつ|年|ねん|時間|じかん|早|はや|遅|おそ|休み|やすみ|time|hour|minute|morning|noon|night|today|tomorrow|yesterday|week|month|year|day|holiday|schedule|වේලාව|උදේ|දවල්|රෑ|අද|හෙට|ඊයේ|සති|මාස|අවුරුද|නිවාඩු/i,
    badge: { symbol: '⏰', label: 'Time', bgClass: 'bg-indigo-50', borderClass: 'border-indigo-200', textClass: 'text-indigo-700' },
  },
  // Home, Rooms & Daily Objects
  {
    test: /家|うち|いえ|部屋|へや|トイレ|風呂|ふろ|ベッド|机|つくえ|いす|窓|まど|ドア|鍵|かぎ|かばん|傘|かさ|服|ふく|靴|くつ|ズボン|シャツ|帽子|ぼうし|洗濯|せんたく|掃除|そうじ|ごみ|ゴミ|ゴミ箱|台所|だいどころ|エアコン|冷蔵庫|れいぞうこ|電気|でんき|home|house|room|toilet|bath|bed|desk|chair|window|door|key|umbrella|clothes|shoes|shirt|wash|clean|trash|garbage|kitchen|ගෙදර|කාමර|වැසිකිළි|ඇඳ|මේස|ජනේල|යතුර|කුඩ|ඇඳුම්|සපත්තු|කුණු|පිරිසිදු/i,
    badge: { symbol: '🏠', label: 'Home & Life', bgClass: 'bg-teal-50', borderClass: 'border-teal-200', textClass: 'text-teal-700' },
  },
  // Work & Office
  {
    test: /仕事|しごと|会社|かいしゃ|会議|かいぎ|部長|ぶちょう|社長|しゃちょう|同僚|どうりょう|事務所|じむしょ|コピー|資料|しりょう|メール|電話|でんわ|受付|うけつけ|働|はたら|残業|ざんぎょう|シフト|工場|こうじょう|アルバイト|work|job|company|office|meeting|boss|manager|copy|document|email|phone|factory|part-time|shift|රැකියා|වැඩ|ආයතන|රැස්වීම|කාර්යාල|කළමනාකරු|ලිපි|දුරකථන/i,
    badge: { symbol: '💼', label: 'Work', bgClass: 'bg-slate-100', borderClass: 'border-slate-300', textClass: 'text-slate-700' },
  },
  // Study, Books & School
  {
    test: /学校|がっこう|教室|きょうしつ|先生|せんせい|学生|がくせい|勉強|べんきょう|本|ほん|ノート|鉛筆|えんぴつ|紙|かみ|辞書|じしょ|漢字|かんじ|日本語|にほんご|英語|えいご|試験|しけん|宿題|しゅくだい|書|か[いく]|読|よ[むみ]|聞|き[くき]|school|class|teacher|student|study|book|paper|pencil|kanji|exam|test|homework|write|read|listen|පාසල්|පන්ති|ගුරු|සිසු|ඉගෙන|පොත|කඩදාසි|කන්ජි|විභාග|ලිය|කියව/i,
    badge: { symbol: '📚', label: 'Study', bgClass: 'bg-blue-50', borderClass: 'border-blue-200', textClass: 'text-blue-700' },
  },
  // Hobbies, Sports & Entertainment
  {
    test: /映画|えいが|音楽|おんがく|歌|うた|趣味|しゅみ|スポーツ|サッカー|テニス|泳|およ|写真|しゃしん|アニメ|ゲーム|公園|こうえん|まつり|祭|運動|うんどう|ヨガ|スキー|movie|music|song|hobby|sport|soccer|tennis|swim|photo|anime|game|park|festival|exercise|yoga|චිත්‍රපට|සංගීත|ගීත|විනෝදාංශ|ක්‍රීඩා|ඡායාරූප|උද්‍යාන|උත්සව|ව්‍යායාම/i,
    badge: { symbol: '🎬', label: 'Hobby', bgClass: 'bg-violet-50', borderClass: 'border-violet-200', textClass: 'text-violet-700' },
  },
  // Gifts, Events & Family / People
  {
    test: /プレゼント|誕生日|たんじょうび|お土産|おみやげ|結婚|けっこん|パーティー|家族|かぞく|父|ちち|母|はは|兄|あに|姉|あね|弟|おとうと|妹|いもうと|友達|ともだち|人|ひと|男|おとこ|女|おんな|子供|こども|スリランカ|日本|にほん|名前|なまえ|country|gift|present|birthday|wedding|party|family|father|mother|friend|person|man|woman|child|name|sri lanka|japan|තෑගි|උපන්දින|විවාහ|සාද|පවුල|අම්මා|තාත්තා|යාළු|මිනි|නම/i,
    badge: { symbol: '👥', label: 'People', bgClass: 'bg-fuchsia-50', borderClass: 'border-fuchsia-200', textClass: 'text-fuchsia-700' },
  },
  // Places & City
  {
    test: /町|まち|市|し|東京|とうきょう|京都|きょうと|大阪|おおさか|銀行|ぎんこう|郵便局|ゆうびんきょく|図書館|としょかん|ホテル|神社|じんじゃ|寺|てら|橋|はし|ビル|階|かい|場所|ばしょ|住所|じゅうしょ|便利|べんり|静か|しずか|にぎやか|city|town|bank|post office|library|hotel|shrine|temple|building|floor|address|place|convenient|quiet|නගර|බැංකු|තැපැල්|පුස්තකාල|හෝටල|මහල|ලිපිනය|ස්ථාන/i,
    badge: { symbol: '📍', label: 'Place', bgClass: 'bg-emerald-50', borderClass: 'border-emerald-200', textClass: 'text-emerald-700' },
  },
  // Animals & Nature
  {
    test: /猫|ねこ|犬|いぬ|鳥|とり|ペット|花|はな|木|き|山|やま|川|かわ|海|うみ|空|そら|cat|dog|bird|pet|flower|tree|mountain|river|sea|sky|පූස|බල්ල|මල්|ගස|කන්ද|ගඟ|මුහුද/i,
    badge: { symbol: '🌿', label: 'Nature', bgClass: 'bg-green-50', borderClass: 'border-green-200', textClass: 'text-green-700' },
  },
  // Colors
  {
    test: /赤|あか|青|あお|白|しろ|黒|くろ|緑|みどり|黄|きいろ|ピンク|色|いろ|red|blue|white|black|green|yellow|pink|color|රතු|නිල්|සුදු|කළු|කොළ|කහ|රෝස|පාට/i,
    badge: { symbol: '🎨', label: 'Color', bgClass: 'bg-pink-50', borderClass: 'border-pink-200', textClass: 'text-pink-700' },
  },
  // Numbers & Counting
  {
    test: /^[0-9０-９一二三四五六七八九十百千万]|つ$|個|本|枚|匹|人|回|かい|番|ばん|number|count|අංක|වාර/i,
    badge: { symbol: '🔢', label: 'Count', bgClass: 'bg-amber-50', borderClass: 'border-amber-200', textClass: 'text-amber-700' },
  },
];

/**
 * Returns an accurate, meaning-matched visual icon badge for a Japanese word,
 * grammar example, or particle sentence (never assigns unrelated random photos).
 */
export function getVisualBadge(
  jp: string,
  en = '',
  si = '',
  fallbackChar?: string,
): VisualBadge {
  const haystack = `${jp} ${en} ${si}`;
  for (const rule of RULES) {
    if (rule.test.test(haystack)) {
      return rule.badge;
    }
  }
  // Clean typographic fallback using the actual first Japanese character
  const firstChar = (fallbackChar || jp.trim().charAt(0) || '文').replace(/^[A-Za-z0-9:\s]+/, '') || '文';
  return {
    symbol: firstChar.slice(0, 1),
    label: 'Expression',
    bgClass: 'bg-slate-100',
    borderClass: 'border-slate-200',
    textClass: 'text-slate-700',
  };
}

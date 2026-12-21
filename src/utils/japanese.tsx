import React from 'react';
import type { NormalizedQuiz } from '../types';

// Common JFT-Basic kanji → furigana reading map (used to add ruby readings during CBT Mock Exam)
const KANJI_FURIGANA_MAP: Record<string, string> = {
  私: 'わたし',
  何: 'なに',
  人: 'ひと',
  国: 'くに',
  日: 'にち',
  本: 'ほん',
  語: 'ご',
  学: 'がく',
  生: 'せい',
  先: 'せん',
  会: 'かい',
  社: 'しゃ',
  員: 'いん',
  映: 'えい',
  画: 'が',
  動: 'うご',
  台: 'たい',
  風: 'ふう',
  夢: 'ゆめ',
  半: 'はん',
  有: 'ゆう',
  名: 'めい',
  多: 'おお',
  少: 'すく',
  年: 'ねん',
  住: 'じゅう',
  所: 'しょ',
  分: 'ふん',
  場: 'ば',
  料: 'りょう',
  金: 'きん',
  売: 'う',
  魚: 'さかな',
  試: 'し',
  験: 'けん',
  男: 'おとこ',
  女: 'おんな',
  食: 'た',
  飲: 'の',
  見: 'み',
  聞: 'き',
  読: 'よ',
  書: 'か',
  行: 'い',
  来: 'く',
  帰: 'かえ',
  買: 'か',
  使: 'つか',
  心: 'しん',
  配: 'ぱい',
  高: 'たか',
  安: 'やす',
  午: 'ご',
  前: 'まえ',
  後: 'ご',
  幸: 'しあわ',
  教: 'きょう',
  室: 'しつ',
  軽: 'かる',
  重: 'おも',
  季: 'き',
  節: 'せつ',
  駅: 'えき',
  電: 'でん',
  車: 'しゃ',
  時: 'じ',
  間: 'かん',
  今: 'いま',
  明: 'あし',
  昨: 'きの',
  毎: 'まい',
  朝: 'あさ',
  昼: 'ひる',
  夜: 'よる',
  週: 'しゅう',
  月: 'つき',
  火: 'か',
  水: 'みず',
  木: 'き',
  土: 'ど',
  雨: 'あめ',
  天: 'てん',
  気: 'き',
  東: 'ひがし',
  西: 'にし',
  南: 'みなみ',
  北: 'きた',
  右: 'みぎ',
  左: 'ひだり',
  上: 'うえ',
  下: 'した',
  中: 'なか',
  外: 'そと',
  大: 'おお',
  小: 'ちい',
  新: 'あたら',
  古: 'ふる',
  長: 'なが',
  短: 'みじか',
  白: 'しろ',
  黒: 'くろ',
  赤: 'あか',
  青: 'あお',
  円: 'えん',
  店: 'みせ',
  家: 'いえ',
  部: 'へ',
  屋: 'や',
  病: 'びょう',
  院: 'いん',
  銀: 'ぎん',
  公: 'こう',
  園: 'えん',
  仕: 'し',
  事: 'ごと',
  友: 'とも',
  達: 'だち',
  族: 'ぞく',
  父: 'ちち',
  母: 'はは',
  子: 'こ',
  話: 'わ',
  番: 'ばん',
  号: 'ごう',
  写: 'しゃ',
  真: 'しん',
  地: 'ち',
  図: 'ず',
  切: 'きっ',
  符: 'ぷ',
  薬: 'くすり',
  頭: 'あたま',
  体: 'からだ',
  手: 'て',
  足: 'あし',
  目: 'め',
  耳: 'みみ',
  口: 'くち',
  休: 'やす',
  働: 'はたら',
  始: 'はじ',
  終: 'お',
  作: 'つく',
  入: 'はい',
  出: 'で',
  待: 'ま',
  持: 'も',
  送: 'おく',
  忘: 'わす',
  覚: 'おぼ',
  走: 'はし',
  歩: 'ある',
  泳: 'およ',
  飛: 'と',
  起: 'お',
  寝: 'ね',
  洗: 'あら',
  開: 'あ',
  閉: 'し',
  立: 'た',
  座: 'すわ',
  傘: 'かさ',
  窓: 'まど',
  機: 'き',
  末: 'まつ',
  曜: 'よう',
  肉: 'にく',
  牛: 'ぎゅう',
  豚: 'ぶた',
  鳥: 'とり',
  卵: 'たまご',
  野: 'や',
  菜: 'さい',
  茶: 'ちゃ',
  酒: 'さけ',
  紙: 'かみ',
  道: 'みち',
  川: 'かわ',
  山: 'やま',
  海: 'うみ',
  空: 'そら',
  花: 'はな',
  夏: 'なつ',
  冬: 'ふゆ',
  春: 'はる',
  秋: 'あき',
  好: 'す',
  嫌: 'きら',
  楽: 'たの',
  忙: 'いそが',
  暑: 'あつ',
  寒: 'さむ',
  痛: 'いた',
  強: 'つよ',
  弱: 'よわ',
  早: 'はや',
  遅: 'おそ',
  遠: 'とお',
  近: 'ちか',
  広: 'ひろ',
  狭: 'せま',
  静: 'しず',
  便: 'べん',
  利: 'り',
  危: 'あぶ',
  険: 'けん',
  禁: 'きん',
  止: 'し',
  注: 'ちゅう',
  意: 'い',
  震: 'しん',
  災: 'さい',
  急: 'きゅう',
  予: 'よ',
  約: 'やく',
  準: 'じゅん',
  備: 'び',
  報: 'ほう',
  告: 'こく',
  連: 'れん',
  絡: 'らく',
  結: 'けっ',
  婚: 'こん',
  誕: 'たん',
  正: 'しょう',
  理: 'り',
  旅: 'りょ',
  自: 'じ',
  転: 'てん',
  健: 'けん',
  康: 'こう',
  運: 'うん',
  掃: 'そう',
  除: 'じょ',
  濯: 'たく',
  物: 'もの',
  服: 'ふく',
  靴: 'くつ',
  全: 'ぜん',
  方: 'かた',
  以: 'い',
  内: 'ない',
  無: 'む',
  通: 'つう',
  知: 'ち',
  募: 'ぼ',
  集: 'しゅう',
  受: 'う',
  付: 'け',
  階: 'かい',
  様: 'さま',
};

// Multi-character compound furigana replacements (higher priority than single kanji)
const COMPOUND_FURIGANA: Array<[string, string]> = [
  ['映画', 'えいが'],
  ['台風', 'たいふう'],
  ['有名', 'ゆうめい'],
  ['住所', 'じゅうしょ'],
  ['場所', 'ばしょ'],
  ['料金', 'りょうきん'],
  ['試験', 'しけん'],
  ['心配', 'しんぱい'],
  ['午前', 'ごぜん'],
  ['午後', 'ごご'],
  ['教室', 'きょうしつ'],
  ['季節', 'きせつ'],
  ['日本語', 'にほんご'],
  ['日本', 'にほん'],
  ['スリランカ人', 'スリランカじん'],
  ['外国人', 'がいこくじん'],
  ['会社員', 'かいしゃいん'],
  ['学生', 'がくせい'],
  ['先生', 'せんせい'],
  ['友達', 'ともだち'],
  ['家族', 'かぞく'],
  ['電話', 'でんわ'],
  ['番号', 'ばんごう'],
  ['写真', 'しゃしん'],
  ['地図', 'ちず'],
  ['切符', 'きっぷ'],
  ['天気', 'てんき'],
  ['地震', 'じしん'],
  ['予約', 'よやく'],
  ['準備', 'じゅんび'],
  ['報告', 'ほうこく'],
  ['連絡', 'れんらく'],
  ['結婚', 'けっこん'],
  ['誕生日', 'たんじょうび'],
  ['正月', 'しょうがつ'],
  ['旅行', 'りょこう'],
  ['料理', 'りょうり'],
  ['自転車', 'じてんしゃ'],
  ['健康', 'けんこう'],
  ['運動', 'うんどう'],
  ['掃除', 'そうじ'],
  ['洗濯', 'せんたく'],
  ['買い物', 'かいもの'],
  ['部屋', 'へや'],
  ['病院', 'びょういん'],
  ['銀行', 'ぎんこう'],
  ['公園', 'こうえん'],
  ['仕事', 'しごと'],
  ['今日', 'きょう'],
  ['明日', 'あした'],
  ['昨日', 'きのう'],
  ['毎日', 'まいにち'],
  ['毎朝', 'まいあさ'],
  ['今週', 'こんしゅう'],
  ['来週', 'らいしゅう'],
  ['先週', 'せんしゅう'],
  ['今年', 'ことし'],
  ['来年', 'らいねん'],
  ['時間', 'じかん'],
  ['大丈夫', 'だいじょうぶ'],
  ['全部', 'ぜんぶ'],
  ['自由', 'じゆう'],
  ['禁止', 'きんし'],
  ['注意', 'ちゅうい'],
  ['無料', 'むりょう'],
  ['受付', 'うけつけ'],
  ['出口', 'でぐち'],
  ['入口', 'いりぐち'],
  ['牛肉', 'ぎゅうにく'],
  ['豚肉', 'ぶたにく'],
  ['鶏肉', 'とりにく'],
  ['野菜', 'やさい'],
  ['食べ物', 'たべもの'],
  ['飲み物', 'のみもの'],
  ['昼ごはん', 'ひるごはん'],
  ['朝ごはん', 'あさごはん'],
  ['晩ごはん', 'ばんごはん'],
  ['電車', 'でんしゃ'],
  ['飛行機', 'ひこうき'],
  ['新幹線', 'しんかんせん'],
  ['コンビニ', ''],
  ['コピー機', 'コピーき'],
  ['地下鉄', 'ちかてつ'],
  ['便利', 'べんり'],
  ['親切', 'しんせつ'],
  ['危険', 'きけん'],
  ['大変', 'たいへん'],
  ['一緒', 'いっしょ'],
  ['一番', 'いちばん'],
  ['何度', 'なんど'],
  ['何時', 'なんじ'],
  ['何人', 'なんにん'],
  ['何円', 'なんえん'],
  ['何階', 'なんがい'],
  ['何曜日', 'なんようび'],
  ['月曜日', 'げつようび'],
  ['火曜日', 'かようび'],
  ['水曜日', 'すいようび'],
  ['木曜日', 'もくようび'],
  ['金曜日', 'きんようび'],
  ['土曜日', 'どようび'],
  ['日曜日', 'にちようび'],
  ['食べる', 'たべる'],
  ['食べます', 'たべます'],
  ['飲む', 'のむ'],
  ['飲みます', 'のみます'],
  ['見る', 'みる'],
  ['見ます', 'みます'],
  ['行く', 'いく'],
  ['行きます', 'いきます'],
  ['来る', 'くる'],
  ['来ます', 'きます'],
  ['買う', 'かう'],
  ['買います', 'かいます'],
  ['使う', 'つかう'],
  ['使わない', 'つかわない'],
  ['動かない', 'うごかない'],
  ['動く', 'うごく'],
  ['起きる', 'おきる'],
  ['起きます', 'おきます'],
  ['帰る', 'かえる'],
  ['帰ります', 'かえります'],
  ['勉強', 'べんきょう'],
  ['図書館', 'としょかん'],
  ['郵便局', 'ゆうびんきょく'],
  ['富士山', 'ふじさん'],
  ['北海道', 'ほっかいどう'],
  ['東京', 'とうきょう'],
];

const KANJI_REGEX = /[\u4e00-\u9faf]/;

/**
 * Strips Sinhala/English parenthetical hints from options/prompts
 * so CBT Mock Exams display strictly Japanese (+ optional furigana).
 */
export function stripNonJapanese(text: string): string {
  // Remove parenthetical blocks containing Sinhala Unicode (0D80-0DFF) or pure English glosses
  return text
    .replace(/\s*\([^)]*[\u0D80-\u0DFF][^)]*\)/g, '')
    .replace(/\s*（[^）]*[\u0D80-\u0DFF][^）]*）/g, '')
    .replace(/\s*\([A-Za-z][A-Za-z\s/,.'-]*\)\s*$/g, '')
    .trim();
}

/**
 * Splits a bilingual option string like "イタリア (ඉතාලිය)" into JP and SI parts.
 */
export function splitOptionText(text: string): { jp: string; si: string } {
  const match = text.match(/^(.*?)\s*[(（]([^()（）]+)[)）]\s*$/);
  if (match && /[\u0D80-\u0DFF]/.test(match[2])) {
    return { jp: match[1].trim(), si: match[2].trim() };
  }
  return { jp: text.trim(), si: '' };
}

/**
 * Renders Japanese text with real <ruby> furigana annotations.
 * Supports:
 *  - Explicit bracket readings from Irodori JSON: `この[かさ]はいくらですか。`
 *  - Automatic compound/kanji ruby readings for plain Japanese text (e.g., past paper items)
 */
export function renderJapaneseWithFurigana(
  rawText: string,
  showFurigana: boolean,
  explicitFurigana?: string | null,
): React.ReactNode {
  const source = showFurigana && explicitFurigana ? explicitFurigana : rawText;

  if (!showFurigana) {
    return <span>{rawText}</span>;
  }

  // Case 1: Explicit Irodori furigana brackets e.g. この[かさ]はいくらですか。
  if (source.includes('[') && source.includes(']')) {
    const parts = source.split(/(\[[^\]]+\])/g);
    return (
      <span>
        {parts.map((part, idx) => {
          if (part.startsWith('[') && part.endsWith(']')) {
            return (
              <span key={idx} className="font-medium text-emerald-700">
                {part.slice(1, -1)}
              </span>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </span>
    );
  }

  // Case 2: Automatic <ruby> generation for plain kanji strings (compound-first)
  if (!KANJI_REGEX.test(source)) {
    return <span>{source}</span>;
  }

  const nodes: React.ReactNode[] = [];
  let i = 0;
  let keyIdx = 0;
  while (i < source.length) {
    let matched = false;
    for (const [word, reading] of COMPOUND_FURIGANA) {
      if (source.startsWith(word, i)) {
        if (reading && KANJI_REGEX.test(word)) {
          nodes.push(
            <ruby key={keyIdx++} className="ruby-align">
              {word}
              <rt className="text-[0.62em] font-medium text-emerald-700">{reading}</rt>
            </ruby>,
          );
        } else {
          nodes.push(<React.Fragment key={keyIdx++}>{word}</React.Fragment>);
        }
        i += word.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    const ch = source[i];
    if (KANJI_REGEX.test(ch) && KANJI_FURIGANA_MAP[ch]) {
      nodes.push(
        <ruby key={keyIdx++} className="ruby-align">
          {ch}
          <rt className="text-[0.62em] font-medium text-emerald-700">{KANJI_FURIGANA_MAP[ch]}</rt>
        </ruby>,
      );
    } else {
      nodes.push(<React.Fragment key={keyIdx++}>{ch}</React.Fragment>);
    }
    i += 1;
  }

  return <span>{nodes}</span>;
}

// Common Japanese phrase → English translation lookup for Practice Mode tri-language display
const ENGLISH_PHRASES: Array<[RegExp, string]> = [
  [/どこの国の人|どこのくに/, 'Which country is this person from?'],
  [/いくらですか/, 'How much does this cost?'],
  [/何時(から|まで)?ですか|なんじ/, 'What time is it / does it start or end?'],
  [/何曜日|なんようび/, 'Which day of the week is it?'],
  [/どこに.*あります|どこですか/, 'Where is it located?'],
  [/何階|なんがい/, 'Which floor is it on?'],
  [/何(を|が).*好き|すきですか/, 'What do you like?'],
  [/何を食べ|なにをたべ/, 'What will you eat / did you eat?'],
  [/何を飲み|なにをのみ/, 'What will you drink / did you drink?'],
  [/何を買い|なにをかい/, 'What will you buy / did you buy?'],
  [/何をしま|なにし/, 'What will you do / should you do?'],
  [/いつですか|いつから/, 'When is it / when does it start?'],
  [/だれと|誰と/, 'With whom?'],
  [/だれが|誰が/, 'Who?'],
  [/どうして|なぜ/, 'Why? / For what reason?'],
  [/どうやって/, 'How? / By what method?'],
  [/天気|てんき/, 'How is the weather?'],
  [/誕生日|たんじょうび/, 'Question about a birthday.'],
  [/仕事|しごと/, 'Question about work / job.'],
  [/趣味|しゅみ/, 'Question about hobbies.'],
  [/旅行|りょこう/, 'Question about travel / a trip.'],
  [/料理|りょうり/, 'Question about cooking / food.'],
  [/約束|やくそく|予約|よやく/, 'Question about a reservation / plan.'],
  [/写真|しゃしん|イラスト|いらすと/, 'Choose the option that matches the picture.'],
  [/ただしい|正しい/, 'Choose the correct statement.'],
  [/あってい|合ってい/, 'Decide whether the statement matches (True / False).'],
  [/電話番号|でんわばんごう/, 'What is the phone number?'],
  [/住所|じゅうしょ/, 'What is the address?'],
  [/休み|やすみ/, 'Question about holidays / days off.'],
  [/病院|びょういん|くすり|薬/, 'Question about health / medicine / hospital.'],
  [/コピー/, 'Question about using the copy machine.'],
  [/ごみ|ゴミ/, 'Question about garbage disposal rules.'],
  [/地震|じしん/, 'Question about what to do during an earthquake.'],
  [/電車|でんしゃ|バス|駅|えき/, 'Question about public transport / station.'],
  [/パーティー|まつり|イベント/, 'Question about a party / festival / event.'],
  [/かぞく|家族/, 'Question about family.'],
  [/ともだち|友達/, 'Question about a friend.'],
  [/日本語|にほんご/, 'Question about Japanese language study.'],
];

const OPTION_EN_MAP: Array<[string, string]> = [
  ['イタリア', 'Italy'],
  ['ブラジル', 'Brazil'],
  ['フィリピン', 'Philippines'],
  ['スリランカ', 'Sri Lanka'],
  ['インドネシア', 'Indonesia'],
  ['ベトナム', 'Vietnam'],
  ['タイ', 'Thailand'],
  ['中国', 'China'],
  ['韓国', 'South Korea'],
  ['日本', 'Japan'],
  ['アメリカ', 'USA'],
  ['月曜日', 'Monday'],
  ['火曜日', 'Tuesday'],
  ['水曜日', 'Wednesday'],
  ['木曜日', 'Thursday'],
  ['金曜日', 'Friday'],
  ['土曜日', 'Saturday'],
  ['日曜日', 'Sunday'],
  ['げつようび', 'Monday'],
  ['かようび', 'Tuesday'],
  ['すいようび', 'Wednesday'],
  ['もくようび', 'Thursday'],
  ['きんようび', 'Friday'],
  ['どようび', 'Saturday'],
  ['にちようび', 'Sunday'],
  ['晴れ', 'Sunny'],
  ['はれ', 'Sunny'],
  ['くもり', 'Cloudy'],
  ['雨', 'Rain'],
  ['あめ', 'Rain'],
  ['電車', 'Train'],
  ['でんしゃ', 'Train'],
  ['バス', 'Bus'],
  ['自転車', 'Bicycle'],
  ['タクシー', 'Taxi'],
  ['お茶', 'Tea'],
  ['おちゃ', 'Tea'],
  ['コーヒー', 'Coffee'],
  ['水', 'Water'],
  ['みず', 'Water'],
  ['パン', 'Bread'],
  ['ごはん', 'Rice / Meal'],
  ['ラーメン', 'Ramen'],
  ['すし', 'Sushi'],
  ['カレー', 'Curry'],
  ['りんご', 'Apple'],
  ['トマト', 'Tomato'],
  ['たまご', 'Egg'],
  ['牛乳', 'Milk'],
  ['牛にく', 'Beef'],
  ['豚肉', 'Pork'],
  ['鶏肉', 'Chicken'],
  ['魚', 'Fish'],
  ['はい', 'Yes'],
  ['いいえ', 'No'],
];

export function getEnglishQuestionHint(q: NormalizedQuiz): string {
  const jp = q.question_japanese || '';
  for (const [regex, en] of ENGLISH_PHRASES) {
    if (regex.test(jp)) return en;
  }
  if (q.question_type === 'true_false') {
    return 'Read or listen carefully and decide if this statement is True (◯) or False (✕).';
  }
  if (q.task_category === 'listening') {
    return 'Listen to the Japanese audio dialogue and choose the best answer.';
  }
  if (q.task_category === 'reading') {
    return 'Read the Japanese document / sign carefully and choose the correct answer.';
  }
  return `Choose the correct Japanese answer (${q.book_label} · Lesson ${q.lesson}).`;
}

export function getEnglishOptionHint(optId: string, optText: string): string {
  if (optId === 'True') return 'True (Matches)';
  if (optId === 'False') return 'False (Does not match)';
  const { jp } = splitOptionText(optText);
  const yenMatch = jp.match(/([\d,]+)\s*円/);
  if (yenMatch) return `¥${yenMatch[1]}`;
  const timeMatch = jp.match(/(\d{1,2})[:：時](\d{0,2})/);
  if (timeMatch) return `Time: ${timeMatch[1]}:${(timeMatch[2] || '00').padStart(2, '0')}`;
  const floorMatch = jp.match(/(\d+)\s*[階かい]/);
  if (floorMatch) return `Floor ${floorMatch[1]}`;
  for (const [key, val] of OPTION_EN_MAP) {
    if (jp.includes(key)) return val;
  }
  return '';
}

export interface JapaneseParticle {
  id: string;
  particle: string;
  reading: string;
  role_en: string;
  role_si: string;
  usage_si: string;
  mistake_si: string;
  level: 'Starter (A1)' | 'Elementary 1 (A2.1)' | 'Elementary 2 (A2.2)';
  examples: Array<{ jp: string; romaji: string; en: string; si: string }>;
}

export interface OfficialIrodoriResource {
  id: string;
  title: string;
  level: string;
  desc_si: string;
  url: string;
  category: 'Hub' | 'Textbook & Audio' | 'Grammar' | 'Vocabulary' | 'Kanji';
}

export interface WritingPhrase {
  id: string;
  jp: string;
  kanji?: string;
  romaji: string;
  en: string;
  si: string;
  category: string;
  icon: 'wave' | 'bow' | 'sun' | 'moon' | 'thanks' | 'sorry' | 'meal' | 'home';
}

export const JAPANESE_PARTICLES: JapaneseParticle[] = [
  {
    id: 'wa',
    particle: 'は',
    reading: 'wa (topic)',
    role_en: 'Topic marker ("As for...")',
    role_si: 'මාතෘකා නිපාතය (ගැන කතා කරන විට)',
    usage_si: 'වාක්‍යයේ මාතෘකාව හෝ ප්‍රධාන පුද්ගලයා පෙන්වීමට නාම පදයකට පසුව යොදයි. අක්ෂරය ha වුවත් නිපාතයක් ලෙස "wa" ලෙස කියවයි.',
    mistake_si: 'වෙනත් ප්‍රශ්න පදයක් (だれ, なに) පිටුපස は යොදන්නේ නැහැ — が යොදන්න (උදා: だれが きましたか).',
    level: 'Starter (A1)',
    examples: [
      { jp: '私はスリランカ人です。', romaji: 'Watashi wa Surirankajin desu.', en: 'I am Sri Lankan.', si: 'මම ශ්‍රී ලාංකිකයෙක්.' },
      { jp: 'これは私の本です。', romaji: 'Kore wa watashi no hon desu.', en: 'This is my book.', si: 'මේක මගේ පොත.' },
      { jp: 'A: 名前は何ですか。 B: 名前はラヴィです。', romaji: 'A: Namae wa nan desu ka. B: Namae wa Ravi desu.', en: 'What is your name? My name is Ravi.', si: 'A: නම මොකක්ද? B: නම රවී.' },
      { jp: '今日はとてもいい天気です。', romaji: 'Kyou wa totemo ii tenki desu.', en: 'Today the weather is very nice.', si: 'අද හරිම හොඳ කාලගුණයක්.' },
      { jp: 'トイレは2階にあります。', romaji: 'Toire wa nikai ni arimasu.', en: 'As for the toilet, it is on the 2nd floor.', si: 'වැසිකිළිය තියෙන්නේ 2 වෙනි මහලේ.' },
    ],
  },
  {
    id: 'ga',
    particle: 'が',
    reading: 'ga (subject)',
    role_en: 'Subject / Likes / Ability / Existence',
    role_si: 'කර්තෘ / කැමැත්ත / හැකියාව / තිබෙනවා නිපාතය',
    usage_si: 'すき (කැමතියි), きらい (අකමැතියි), わかります (තේරෙනවා), あります/います (තිබෙනවා/ඉන්නවා), ほしい (ඕන) සමඟ always が භාවිතා කරයි.',
    mistake_si: 'にほんご を わかります (වැරදියි!) → にほんご が わかります (නිවැරදියි!).',
    level: 'Starter (A1)',
    examples: [
      { jp: '日本料理が好きです。', romaji: 'Nihon ryouri ga suki desu.', en: 'I like Japanese food.', si: 'මම ජපන් කෑමට කැමතියි.' },
      { jp: '部屋にエアコンがあります。', romaji: 'Heya ni eakon ga arimasu.', en: 'There is an AC in the room.', si: 'කාමරයේ AC එකක් තියෙනවා.' },
      { jp: 'A: 日本語がわかりますか。 B: 少しわかります。', romaji: 'A: Nihongo ga wakarimasu ka. B: Sukoshi wakarimasu.', en: 'Do you understand Japanese? A little.', si: 'A: ජපන් තේරෙනවද? B: ටිකක් තේරෙනවා.' },
      { jp: '外で雨が降っています。', romaji: 'Soto de ame ga futte imasu.', en: 'It is raining outside.', si: 'එළියේ වැස්ස වහිනවා.' },
      { jp: 'あそこにだれがいますか。', romaji: 'Asoko ni dare ga imasu ka.', en: 'Who is over there?', si: 'අතන කවුද ඉන්නේ?' },
    ],
  },
  {
    id: 'wo',
    particle: 'を',
    reading: 'o (object)',
    role_en: 'Direct object marker',
    role_si: 'කර්ම නිපාතය (ක්‍රියාවට ලක්වන දෙය)',
    usage_si: 'කනවා (たべます), බොනවා (のみます), බලනවා (みます), මිලදී ගන්නවා (かいます) වැනි ක්‍රියා වලට ලක්වන වස්තුවට පසුව を යොදයි.',
    mistake_si: 'අක්ෂරය wo ලෙස ටයිප් කළත් ශබ්ද කරන්නේ "o" ලෙසයි.',
    level: 'Starter (A1)',
    examples: [
      { jp: '毎朝コーヒーを飲みます。', romaji: 'Maiasa koohii wo nomimasu.', en: 'I drink coffee every morning.', si: 'හැමදාම උදේ කෝපි බොනවා.' },
      { jp: '写真を撮ってください。', romaji: 'Shashin wo totte kudasai.', en: 'Please take a photo.', si: 'කරුණාකර ඡායාරූපයක් ගන්න.' },
      { jp: 'スーパーで野菜を買います。', romaji: 'Suupaa de yasai wo kaimasu.', en: 'I buy vegetables at the supermarket.', si: 'සුපර්මාකට් එකෙන් එළවළු ගන්නවා.' },
      { jp: 'A: 何を食べますか。 B: ラーメンを食べます。', romaji: 'A: Nani wo tabemasu ka. B: Raamen wo tabemasu.', en: 'What will you eat? Ramen.', si: 'A: මොනවද කන්නේ? B: රාමෙන් කනවා.' },
      { jp: 'ここで靴を脱いでください。', romaji: 'Koko de kutsu wo nuide kudasai.', en: 'Please take off your shoes here.', si: 'මෙතන සපත්තු ගලවන්න.' },
    ],
  },
  {
    id: 'ni',
    particle: 'に',
    reading: 'ni (time / place / target)',
    role_en: 'Specific time, destination, location of existence',
    role_si: 'නිශ්චිත වේලාව / ගමනාන්තය / පවතින ස්ථානය / ලැබෙන කෙනා',
    usage_si: '7時に (7ට), 日曜日に (ඉරිදාට), 日本に (ජපානයට), 机の上に (මේසය උඩ) සහ 友達に (යාළුවාට/යාළුවාගෙන්) යන අවස්ථා වලට යොදයි.',
    mistake_si: 'きょう, あした, まいにち, きのう වැනි සාපේක්ෂ කාල පද සමඟ に යොදන්නේ නැහැ.',
    level: 'Starter (A1)',
    examples: [
      { jp: '毎日6時に起きます。', romaji: 'Mainichi rokuji ni okimasu.', en: 'I wake up at 6 every day.', si: 'හැමදාම 6ට නැගිටිනවා.' },
      { jp: 'あそこにトイレがあります。', romaji: 'Asoko ni toire ga arimasu.', en: 'There is a toilet over there.', si: 'අතන වැසිකිළියක් තියෙනවා.' },
      { jp: 'A: いつ日本に来ましたか。 B: 4月に来ました。', romaji: 'A: Itsu Nihon ni kimashita ka. B: Shigatsu ni kimashita.', en: 'When did you come to Japan? In April.', si: 'A: කවදද ජපානයට ආවේ? B: අප්‍රේල් මාසයේ.' },
      { jp: '誕生日に友達にプレゼントをもらいました。', romaji: 'Tanjoubi ni tomodachi ni purezento wo moraimashita.', en: 'I received a gift from a friend on my birthday.', si: 'උපන්දිනයට යාළුවෙක්ගෙන් තෑග්ගක් ලැබුණා.' },
      { jp: 'ごみは箱の中に入れてください。', romaji: 'Gomi wa hako no naka ni irete kudasai.', en: 'Please put trash inside the bin.', si: 'කුණු බාල්දිය ඇතුළට දමන්න.' },
    ],
  },
  {
    id: 'de',
    particle: 'で',
    reading: 'de (action place / means)',
    role_en: 'Place of action, transport, tool/language',
    role_si: 'ක්‍රියාව කරන ස්ථානය / වාහනය / උපකරණය / භාෂාව',
    usage_si: 'ක්‍රියාවක් සිදුවන තැන (レストランで たべます), යන වාහනය (バスで いきます), සහ භාෂාව (にほんごで はなします) පෙන්වීමට で යොදයි.',
    mistake_si: 'ස්ථානයක "තියෙනවා" = に あります | ස්ථානයක "ක්‍රියාවක් කරනවා" = で します.',
    level: 'Starter (A1)',
    examples: [
      { jp: '電車で会社に行きます。', romaji: 'Densha de kaisha ni ikimasu.', en: 'I go to the company by train.', si: 'දුම්රියෙන් සමාගමට යනවා.' },
      { jp: '日本語で書いてください。', romaji: 'Nihongo de kaite kudasai.', en: 'Please write in Japanese.', si: 'ජපන් භාෂාවෙන් ලියන්න.' },
      { jp: 'A: どこで昼ごはんを食べますか。 B: 食堂で食べます。', romaji: 'A: Doko de hirugohan wo tabemasu ka. B: Shokudou de tabemasu.', en: 'Where do you eat lunch? At the cafeteria.', si: 'A: කොහෙද දවල් කෑම කන්නේ? B: ආපනශාලාවේ.' },
      { jp: 'お箸でごはんを食べます。', romaji: 'Ohashi de gohan wo tabemasu.', en: 'I eat rice with chopsticks.', si: 'චොප්ස්ටික් වලින් බත් කනවා.' },
      { jp: '全部で1,500円です。', romaji: 'Zenbu de sen gohyaku-en desu.', en: 'It is 1,500 yen in total.', si: 'ඔක්කොම යෙන් 1,500 යි.' },
    ],
  },
  {
    id: 'e',
    particle: 'へ',
    reading: 'e (direction)',
    role_en: 'Direction toward a place',
    role_si: 'දිශාව (... දෙසට / ... වෙතට)',
    usage_si: 'いきます (යනවා), きます (එනවා), かえります (ආපසු යනවා) සමඟ ගමනාන්ත දිශාව පෙන්වීමට へ ("e") යොදයි.',
    mistake_si: 'へ අක්ෂරය "he" වුවත් නිපාතයක් ලෙස "e" ලෙස උච්චාරණය කරන්න.',
    level: 'Starter (A1)',
    examples: [
      { jp: '来月、国へ帰ります。', romaji: 'Raigetsu, kuni e kaerimasu.', en: 'I will return to my country next month.', si: 'ලබන මාසේ රටට යනවා.' },
      { jp: 'A: どこへ行きますか。 B: 銀行へ行きます。', romaji: 'A: Doko e ikimasu ka. B: Ginkou e ikimasu.', en: 'Where are you going? To the bank.', si: 'A: කොහෙද යන්නේ? B: බැංකුවට.' },
      { jp: 'まっすぐ行って、右へ曲がってください。', romaji: 'Massugu itte, migi e magatte kudasai.', en: 'Go straight and turn right.', si: 'කෙළින් ගිහින් දකුණට හැරෙන්න.' },
      { jp: '日曜日に海へ遊びに行きました。', romaji: 'Nichiyoubi ni umi e asobi ni ikimashita.', en: 'I went to the beach on Sunday.', si: 'ඉරිදා මුහුදු වෙරළට ගියා.' },
      { jp: 'ようこそ日本へ！', romaji: 'Youkoso Nihon e!', en: 'Welcome to Japan!', si: 'ජපානයට සාදරයෙන් පිළිගනිමු!' },
    ],
  },
  {
    id: 'to',
    particle: 'と',
    reading: 'to (and / with)',
    role_en: '"And" (complete list) / "With" (person)',
    role_si: 'සහ (සියල්ලම) / සමඟ (පුද්ගලයෙක්)',
    usage_si: 'නාම පද සම්පූර්ණ ලැයිස්තුවක් එකතු කිරීමට (パンとたまご) සහ කෙනෙක් එක්ක යමක් කරන විට (友達と行きます) යොදයි.',
    mistake_si: 'වාක්‍ය දෙකක් එකතු කිරීමට と යොදන්න බැහැ. "තව දේවල් අතර" නම් や යොදන්න.',
    level: 'Starter (A1)',
    examples: [
      { jp: '家族と食事をしました。', romaji: 'Kazoku to shokuji wo shimashita.', en: 'I ate a meal with my family.', si: 'පවුලේ අය සමඟ කෑම කෑවා.' },
      { jp: '朝ごはんにパンと卵を食べました。', romaji: 'Asagohan ni pan to tamago wo tabemashita.', en: 'I ate bread and eggs for breakfast.', si: 'උදේට පාන් සහ බිත්තර කෑවා.' },
      { jp: 'A: だれと旅行しますか。 B: 友達と行きます。', romaji: 'A: Dare to ryokou shimasu ka. B: Tomodachi to ikimasu.', en: 'Who are you traveling with? With a friend.', si: 'A: කාත් එක්කද යන්නේ? B: යාළුවෙක් එක්ක.' },
      { jp: '休みは水曜日と日曜日です。', romaji: 'Yasumi wa suiyoubi to nichiyoubi desu.', en: 'Days off are Wednesday and Sunday.', si: 'නිවාඩු බදාදා සහ ඉරිදා.' },
      { jp: 'この町は便利だと思います。', romaji: 'Kono machi wa benri da to omoimasu.', en: 'I think this town is convenient.', si: 'මේ නගරය පහසුයි කියලා මම හිතනවා.' },
    ],
  },
  {
    id: 'no',
    particle: 'の',
    reading: 'no (possession / link)',
    role_en: 'Possession ("\'s" / "of")',
    role_si: 'අයිතිය / සම්බන්ධය (... ගේ / ... හි)',
    usage_si: 'නාම පද දෙකක් සම්බන්ධ කරයි: わたしの ほん (මගේ පොත), にほんごの せんせい (ජපන් භාෂා ගුරුවරයා).',
    mistake_si: 'い-විශේෂණ සමඟ の එන්නේ නැහැ (たかい くるま).',
    level: 'Starter (A1)',
    examples: [
      { jp: '駅の前のコンビニです。', romaji: 'Eki no mae no konbini desu.', en: 'The convenience store in front of the station.', si: 'ස්ටේෂන් එක ඉදිරිපිට කන්වීනියන්ස් ස්ටෝර් එක.' },
      { jp: 'これは山田さんの傘です。', romaji: 'Kore wa Yamada-san no kasa desu.', en: 'This is Mr. Yamada’s umbrella.', si: 'මේක යමදා මහතාගේ කුඩය.' },
      { jp: 'A: どこの国の方ですか。 B: スリランカの出身です。', romaji: 'A: Doko no kuni no kata desu ka. B: Suriranka no shusshin desu.', en: 'Which country are you from? Sri Lanka.', si: 'A: කොයි රටේද? B: ශ්‍රී ලංකාවේ.' },
      { jp: '日本語のクラスは10時からです。', romaji: 'Nihongo no kurasu wa juuji kara desu.', en: 'The Japanese class starts at 10.', si: 'ජපන් පන්තිය 10 ඉඳන්.' },
      { jp: '机の下に猫がいます。', romaji: 'Tsukue no shita ni neko ga imasu.', en: 'There is a cat under the desk.', si: 'මේසය යට පූසෙක් ඉන්නවා.' },
    ],
  },
  {
    id: 'mo',
    particle: 'も',
    reading: 'mo (also / too)',
    role_en: '"Also / Too" (replaces は, が, を)',
    role_si: 'ත් / ද (... ත් එහෙමයි)',
    usage_si: 'කලින් කියූ දේට සමාන දෙයක් පැවසීමට は, が, を වෙනුවට も යොදයි.',
    mistake_si: 'わたしも です (මමත්!). はも කියා දෙකම එකට ලියන්න එපා.',
    level: 'Starter (A1)',
    examples: [
      { jp: '私もカレーが好きです。', romaji: 'Watashi mo karee ga suki desu.', en: 'I also like curry.', si: 'මමත් කරි වලට කැමතියි.' },
      { jp: 'A: コーヒーを飲みますか。 B: お茶も飲みます。', romaji: 'A: Koohii wo nomimasu ka. B: Ocha mo nomimasu.', en: 'Do you drink coffee? I drink tea too.', si: 'A: කෝපි බොනවද? B: තේත් බොනවා.' },
      { jp: '今日も寒いですね。', romaji: 'Kyou mo samui desu ne.', en: 'Today is cold too, isn’t it?', si: 'අදත් සීතලයි නේද.' },
      { jp: '連休はどこにも行きません。', romaji: 'Renkyuu wa doko ni mo ikimasen.', en: 'I am not going anywhere during the holidays.', si: 'නිවාඩුවට කොහෙවත් යන්නේ නැහැ.' },
      { jp: '田中さんも会社員です。', romaji: 'Tanaka-san mo kaishain desu.', en: 'Mr. Tanaka is also a company employee.', si: 'තනකා මහතාත් සමාගම් සේවකයෙක්.' },
    ],
  },
  {
    id: 'kara_made',
    particle: 'から・まで',
    reading: 'kara / made',
    role_en: 'From ... to/until ...',
    role_si: 'සිට ... දක්වා (කාලය සහ ස්ථාන)',
    usage_si: 'ආරම්භක වේලාව/ස්ථානය සඳහා から ද, අවසාන වේලාව/ස්ථානය සඳහා まで ද භාවිතා කරයි.',
    mistake_si: '「から」 යන්න "නිසා" (reason) යන අර්ථයෙන්ද වාක්‍ය අවසානයේ යෙදේ.',
    level: 'Starter (A1)',
    examples: [
      { jp: '仕事は9時から5時までです。', romaji: 'Shigoto wa kuji kara goji made desu.', en: 'Work is from 9 to 5.', si: 'වැඩ 9 සිට 5 දක්වා.' },
      { jp: 'A: 駅までどのくらいかかりますか。 B: 歩いて10分です。', romaji: 'A: Eki made dono kurai kakarimasu ka. B: Aruite juppun desu.', en: 'How long to the station? 10 min on foot.', si: 'A: ස්ටේෂන් එකට කොච්චර වෙලා යනවද? B: පයින් විනාඩි 10යි.' },
      { jp: '土曜日は11時から開いています。', romaji: 'Doyoubi wa juuichiji kara aite imasu.', en: 'Open from 11:00 on Saturdays.', si: 'සෙනසුරාදා 11 ඉඳන් ඇරලා.' },
      { jp: '明日は午後3時までに来てください。', romaji: 'Ashita wa gogo sanji made ni kite kudasai.', en: 'Please come by 3:00 PM tomorrow.', si: 'හෙට හවස 3 වෙන්න කලින් එන්න.' },
      { jp: '家から工場までバスで通勤しています。', romaji: 'Ie kara koujou made basu de tsuukin shite imasu.', en: 'I commute from home to the factory by bus.', si: 'ගෙදර ඉඳන් කර්මාන්තශාලාවට බස් එකෙන් යනවා.' },
    ],
  },
  {
    id: 'ya',
    particle: 'や (〜など)',
    reading: 'ya (... nado)',
    role_en: '"Such as A and B" (partial list)',
    role_si: '... වැනි දේවල් (උදාහරණ ලැයිස්තුව)',
    usage_si: 'බොහෝ දේවල් අතරින් කිහිපයක් පමණක් උදාහරණ ලෙස දක්වන විට や ... など භාවිතා කරයි.',
    mistake_si: 'と = සම්පූර්ණ ලැයිස්තුව, や = කිහිපයක් පමණි.',
    level: 'Elementary 1 (A2.1)',
    examples: [
      { jp: 'りんごやバナナなどを買いました。', romaji: 'Ringo ya banana nado wo kaimashita.', en: 'I bought apples, bananas, etc.', si: 'ඇපල්, කෙසෙල් වැනි දේවල් ගත්තා.' },
      { jp: 'かばんの中に財布や鍵が入っています。', romaji: 'Kaban no naka ni saifu ya kagi ga haitte imasu.', en: 'My wallet, keys, etc. are in the bag.', si: 'බෑග් එක ඇතුළේ පර්ස්, යතුරු වැනි දේ තියෙනවා.' },
      { jp: 'A: 趣味は何ですか。 B: 音楽や映画が好きです。', romaji: 'A: Shumi wa nan desu ka. B: Ongaku ya eiga ga suki desu.', en: 'I like music, movies, etc.', si: 'A: විනෝදාංශය මොකක්ද? B: සංගීතය, චිත්‍රපට වගේ දේවල්.' },
      { jp: '日本では寿司やラーメンなどが人気です。', romaji: 'Nihon de wa sushi ya raamen nado ga ninki desu.', en: 'Sushi, ramen, etc. are popular in Japan.', si: 'ජපානයේ සුෂි, රාමෙන් වැනි කෑම ජනප්‍රියයි.' },
      { jp: '図書館で本や新聞を読みます。', romaji: 'Toshokan de hon ya shinbun wo yomimasu.', en: 'I read books, newspapers, etc. at the library.', si: 'පුස්තකාලයේ පොත්, පත්තර වැනි දේ කියවනවා.' },
    ],
  },
  {
    id: 'yori',
    particle: 'より',
    reading: 'yori (comparison)',
    role_en: '"Than ..." (comparing two things)',
    role_si: 'වඩා (... ට වඩා)',
    usage_si: 'A は B より [adj] です — A, B ට වඩා [විශේෂණය] යි.',
    mistake_si: 'まえより じょうずに なりました (කලින්ට වඩා දක්ෂ වුණා!).',
    level: 'Elementary 2 (A2.2)',
    examples: [
      { jp: '電車はバスより速いです。', romaji: 'Densha wa basu yori hayai desu.', en: 'Trains are faster than buses.', si: 'දුම්රිය බස් එකට වඩා වේගවත්.' },
      { jp: '前より日本語が話せるようになりました。', romaji: 'Mae yori Nihongo ga hanaseru you ni narimashita.', en: 'I can speak Japanese better than before.', si: 'කලින්ට වඩා ජපන් කතා කරන්න පුළුවන් වුණා.' },
      { jp: '夏より冬のほうが好きです。', romaji: 'Natsu yori fuyu no hou ga suki desu.', en: 'I prefer winter over summer.', si: 'ගිම්හානයට වඩා ශීත කාලයට කැමතියි.' },
      { jp: '東京は私の町より大きいです。', romaji: 'Toukyou wa watashi no machi yori ookii desu.', en: 'Tokyo is bigger than my town.', si: 'ටෝකියෝ මගේ නගරයට වඩා ලොකුයි.' },
      { jp: 'この店はあそこの店より安いです。', romaji: 'Kono mise wa asoko no mise yori yasui desu.', en: 'This shop is cheaper than that shop.', si: 'මේ කඩේ අර කඩේට වඩා ලාභයි.' },
    ],
  },
  {
    id: 'ka_ne_yo',
    particle: 'か・ね・よ',
    reading: 'ka / ne / yo',
    role_en: 'Sentence-ending particles',
    role_si: 'වාක්‍ය අවසාන නිපාත (ප්‍රශ්න / නේද / තහවුරු කිරීම)',
    usage_si: 'か = ප්‍රශ්නය, ね = එකඟතාවය ("නේද?"), よ = අලුත් තොරතුරක් දීම ("හොඳේ! / ඇත්තටම!").',
    mistake_si: 'あついですね (රස්නෙයි නේද!). あそこに ありますよ (අතන තියෙනවා හොඳේ!).',
    level: 'Starter (A1)',
    examples: [
      { jp: '今日はいい天気ですね。', romaji: 'Kyou wa ii tenki desu ne.', en: 'Nice weather today, isn’t it?', si: 'අද හොඳ කාලගුණයක් නේද.' },
      { jp: 'このラーメンはおいしいですよ。', romaji: 'Kono raamen wa oishii desu yo.', en: 'This ramen is delicious, you know!', si: 'මේ රාමෙන් එක හරිම රසයි!' },
      { jp: 'A: ここは駅ですか。 B: いいえ、図書館ですよ。', romaji: 'A: Koko wa eki desu ka. B: Iie, toshokan desu yo.', en: 'Is this the station? No, it’s the library!', si: 'A: මේ ස්ටේෂන් එකද? B: නැහැ, පුස්තකාලය හොඳේ!' },
      { jp: '明日、一緒に映画に行きませんか。', romaji: 'Ashita, issho ni eiga ni ikimasen ka.', en: 'Shall we go to a movie together tomorrow?', si: 'හෙට එකට චිත්‍රපටයක් බලන්න යමුද?' },
      { jp: 'お疲れ様でした。また明日ね。', romaji: 'Otsukaresama deshita. Mata ashita ne.', en: 'Good work today. See you tomorrow!', si: 'මහන්සි වුණාට ස්තුතියි. හෙට හමුවෙමු!' },
    ],
  },
];

export const OFFICIAL_IRODORI_RESOURCES: OfficialIrodoriResource[] = [
  {
    id: 'res_hub',
    title: 'IRODORI Official Resources Hub',
    level: 'All Levels',
    desc_si: 'Japan Foundation නිල Irodori පිටුව — සියලුම නොමිලේ බාගත කළ හැකි PDF, Word සහ MP3 ගොනු.',
    url: 'https://www.irodori.jpf.go.jp/en/resources.html',
    category: 'Hub',
  },
  {
    id: 'res_starter',
    title: 'Starter (A1) Textbook & Lesson MP3s',
    level: 'Starter (A1)',
    desc_si: 'පොත 1 හි සම්පූර්ණ PDF සහ පාඩම් 1–18 සඳහා නිල MP3 ශ්‍රව්‍ය පට.',
    url: 'https://www.irodori.jpf.go.jp/en/starter/pdf.html',
    category: 'Textbook & Audio',
  },
  {
    id: 'res_elem1',
    title: 'Elementary 1 (A2.1) Textbook & MP3s',
    level: 'Elementary 1 (A2)',
    desc_si: 'පොත 2 හි සම්පූර්ණ PDF සහ පාඩම් 1–18 සඳහා නිල ශ්‍රව්‍ය පට.',
    url: 'https://www.irodori.jpf.go.jp/en/elementary01/pdf.html',
    category: 'Textbook & Audio',
  },
  {
    id: 'res_elem2',
    title: 'Elementary 2 (A2.2) Textbook & MP3s',
    level: 'Elementary 2 (A2)',
    desc_si: 'පොත 3 හි සම්පූර්ණ PDF සහ පාඩම් 1–18 සඳහා නිල ශ්‍රව්‍ය පට.',
    url: 'https://www.irodori.jpf.go.jp/en/elementary02/pdf.html',
    category: 'Textbook & Audio',
  },
  {
    id: 'res_grammar',
    title: 'Official Grammar Worksheets & Audio',
    level: 'Starter – Elem 2',
    desc_si: 'Furigana සහිත/රහිත නිල ව්‍යාකරණ අභ්‍යාස පත්‍රිකා සහ MP3 ශ්‍රව්‍ය පට (මෙම යෙදුමේද 257ක් ඇතුළත්!).',
    url: 'https://www.irodori.jpf.go.jp/en/resources.html',
    category: 'Grammar',
  },
  {
    id: 'res_words',
    title: 'Official Word Lists & Sentence Patterns (.xlsx)',
    level: 'Starter – Elem 2',
    desc_si: 'සියලුම වචන මාලාව (wordlist MP3s) සහ වාක්‍ය රටා ලැයිස්තුව.',
    url: 'https://www.irodori.jpf.go.jp/en/resources.html',
    category: 'Vocabulary',
  },
  {
    id: 'res_kanji',
    title: 'Official Kanji & Illustration Lists',
    level: 'A1 – A2',
    desc_si: 'Irodori නිල කන්ජි ලැයිස්තුව සහ රූප සටහන් (මෙම යෙදුමේ 400 කන්ජි + 489 රූප ඇතුළත්!).',
    url: 'https://www.irodori.jpf.go.jp/en/resources.html',
    category: 'Kanji',
  },
];

// ScriptPad-style daily Japanese greeting phrases for character-by-character tracing
export const WRITING_PHRASES: WritingPhrase[] = [
  {
    id: 'sayounara',
    jp: 'さようなら',
    romaji: 'sayounara',
    en: 'Goodbye',
    si: 'ආයුබෝවන් (සමුගැනීම)',
    category: 'Greetings',
    icon: 'wave',
  },
  {
    id: 'onegaishimasu',
    jp: 'おねがいします',
    kanji: 'お願いします',
    romaji: 'onegaishimasu',
    en: 'Please',
    si: 'කරුණාකර (ඉල්ලීමක්)',
    category: 'Greetings',
    icon: 'bow',
  },
  {
    id: 'ohayou',
    jp: 'おはよう',
    romaji: 'ohayou',
    en: 'Good morning',
    si: 'සුබ උදෑසනක්',
    category: 'Greetings',
    icon: 'sun',
  },
  {
    id: 'konnichiwa',
    jp: 'こんにちは',
    romaji: 'konnichiwa',
    en: 'Hello / Good afternoon',
    si: 'ආයුබෝවන් / හෙලෝ',
    category: 'Greetings',
    icon: 'wave',
  },
  {
    id: 'arigatou',
    jp: 'ありがとう',
    romaji: 'arigatou',
    en: 'Thank you',
    si: 'ස්තුතියි',
    category: 'Polite',
    icon: 'thanks',
  },
  {
    id: 'sumimasen',
    jp: 'すみません',
    romaji: 'sumimasen',
    en: 'Excuse me / Sorry',
    si: 'සමාවෙන්න',
    category: 'Polite',
    icon: 'sorry',
  },
  {
    id: 'itadakimasu',
    jp: 'いただきます',
    romaji: 'itadakimasu',
    en: 'Before eating',
    si: 'කෑමට පෙර කියන වදන',
    category: 'Daily Life',
    icon: 'meal',
  },
  {
    id: 'tadaima',
    jp: 'ただいま',
    romaji: 'tadaima',
    en: "I'm home",
    si: 'මම ගෙදර ආවා',
    category: 'Daily Life',
    icon: 'home',
  },
];

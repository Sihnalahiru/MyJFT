import type { BookId } from '../types';

export interface VocabItem {
  id: string;
  book_id: BookId;
  lesson: number;
  topic: string;
  subtopic: string;
  jp: string;
  furigana: string;
  romaji: string;
  en: string;
  si: string;
  example_jp?: string;
  example_si?: string;
  audio_prefix?: string;
}

export const VOCABULARY_LIST: VocabItem[] = [
  // BOOK 1 — STARTER (A1)
  { id: 'v_x1_1', book_id: 'starter', lesson: 1, topic: 'Greetings & Self-Intro', subtopic: 'People & Roles', jp: 'はじめまして', furigana: 'はじめまして', romaji: 'hajimemashite', en: 'Nice to meet you', si: 'හමුවීම සතුටක්', audio_prefix: 'wordlist_X_01' },
  { id: 'v_x1_2', book_id: 'starter', lesson: 1, topic: 'Greetings & Self-Intro', subtopic: 'People & Roles', jp: '私', furigana: 'わたし', romaji: 'watashi', en: 'I / Me', si: 'මම', audio_prefix: 'wordlist_X_01' },
  { id: 'v_x1_3', book_id: 'starter', lesson: 1, topic: 'Greetings & Self-Intro', subtopic: 'People & Roles', jp: '学生', furigana: 'がくせい', romaji: 'gakusei', en: 'Student', si: 'ශිෂ්‍යයා', audio_prefix: 'wordlist_X_01' },
  { id: 'v_x1_4', book_id: 'starter', lesson: 1, topic: 'Greetings & Self-Intro', subtopic: 'People & Roles', jp: '会社員', furigana: 'かいしゃいん', romaji: 'kaishain', en: 'Company employee', si: 'සමාගම් සේවකයා', audio_prefix: 'wordlist_X_01' },
  { id: 'v_x1_5', book_id: 'starter', lesson: 1, topic: 'Greetings & Self-Intro', subtopic: 'Countries', jp: 'エンジニア', furigana: 'えんじにあ', romaji: 'enjinia', en: 'Engineer', si: 'ඉංජිනේරුවා', audio_prefix: 'wordlist_X_01' },
  { id: 'v_x1_6', book_id: 'starter', lesson: 1, topic: 'Greetings & Self-Intro', subtopic: 'Countries', jp: '国', furigana: 'くに', romaji: 'kuni', en: 'Country', si: 'රට', audio_prefix: 'wordlist_X_01' },
  { id: 'v_x1_7', book_id: 'starter', lesson: 1, topic: 'Greetings & Self-Intro', subtopic: 'Polite phrases', jp: 'すみません', furigana: 'すみません', romaji: 'sumimasen', en: 'Excuse me / Sorry', si: 'සමාවෙන්න', audio_prefix: 'wordlist_X_01' },
  { id: 'v_x1_8', book_id: 'starter', lesson: 1, topic: 'Greetings & Self-Intro', subtopic: 'Polite phrases', jp: '大丈夫', furigana: 'だいじょうぶ', romaji: 'daijoubu', en: 'All right / Fine', si: 'කමක් නැහැ / හොඳයි', audio_prefix: 'wordlist_X_01' },
  { id: 'v_x2_1', book_id: 'starter', lesson: 2, topic: 'Daily Objects', subtopic: 'Work & Study', jp: '名刺', furigana: 'めいし', romaji: 'meishi', en: 'Business card', si: 'ව්‍යාපාරික කාඩ්පත', audio_prefix: 'wordlist_X_02' },
  { id: 'v_x2_2', book_id: 'starter', lesson: 2, topic: 'Daily Objects', subtopic: 'Work & Study', jp: '紙', furigana: 'かみ', romaji: 'kami', en: 'Paper', si: 'කඩදාසි', audio_prefix: 'wordlist_X_02' },
  { id: 'v_x2_3', book_id: 'starter', lesson: 2, topic: 'Daily Objects', subtopic: 'Work & Study', jp: '切符', furigana: 'きっぷ', romaji: 'kippu', en: 'Ticket', si: 'ප්‍රවේශ පත්‍රය', audio_prefix: 'wordlist_X_02' },
  { id: 'v_x2_4', book_id: 'starter', lesson: 2, topic: 'Daily Objects', subtopic: 'Work & Study', jp: '鍵', furigana: 'かぎ', romaji: 'kagi', en: 'Key', si: 'යතුර', audio_prefix: 'wordlist_X_02' },
  { id: 'v_x2_5', book_id: 'starter', lesson: 2, topic: 'Daily Objects', subtopic: 'Home items', jp: '鞄', furigana: 'かばん', romaji: 'kaban', en: 'Bag', si: 'බෑගය', audio_prefix: 'wordlist_X_02' },
  { id: 'v_x2_6', book_id: 'starter', lesson: 2, topic: 'Daily Objects', subtopic: 'Home items', jp: 'ゴミ箱', furigana: 'ごみばこ', romaji: 'gomibako', en: 'Dustbin / Trash can', si: 'කුණු බාල්දිය', audio_prefix: 'wordlist_X_02' },
  { id: 'v_x3_1', book_id: 'starter', lesson: 3, topic: 'Places & Directions', subtopic: 'Building', jp: 'トイレ', furigana: 'といれ', romaji: 'toire', en: 'Toilet / Restroom', si: 'වැසිකිළිය', audio_prefix: 'wordlist_X_03' },
  { id: 'v_x3_2', book_id: 'starter', lesson: 3, topic: 'Places & Directions', subtopic: 'Building', jp: '出口', furigana: 'でぐち', romaji: 'deguchi', en: 'Exit', si: 'පිටවීමේ දොරටුව', audio_prefix: 'wordlist_X_03' },
  { id: 'v_x3_3', book_id: 'starter', lesson: 3, topic: 'Places & Directions', subtopic: 'Building', jp: '事務所', furigana: 'じむしょ', romaji: 'jimusho', en: 'Office', si: 'කාර්යාලය', audio_prefix: 'wordlist_X_03' },
  { id: 'v_x3_4', book_id: 'starter', lesson: 3, topic: 'Places & Directions', subtopic: 'Building', jp: '台所', furigana: 'だいどころ', romaji: 'daidokoro', en: 'Kitchen', si: 'මුළුතැන්ගෙය', audio_prefix: 'wordlist_X_03' },
  { id: 'v_x3_5', book_id: 'starter', lesson: 3, topic: 'Places & Directions', subtopic: 'City', jp: '郵便局', furigana: 'ゆうびんきょく', romaji: 'yuubinkyoku', en: 'Post office', si: 'තැපැල් කාර්යාලය', audio_prefix: 'wordlist_X_03' },
  { id: 'v_x4_1', book_id: 'starter', lesson: 4, topic: 'Daily Routines', subtopic: 'Time', jp: '午前', furigana: 'ごぜん', romaji: 'gozen', en: 'Morning / AM', si: 'උදෑසන (පෙ.ව.)', audio_prefix: 'wordlist_X_04' },
  { id: 'v_x4_2', book_id: 'starter', lesson: 4, topic: 'Daily Routines', subtopic: 'Time', jp: '午後', furigana: 'ごご', romaji: 'gogo', en: 'Afternoon / PM', si: 'සවස (ප.ව.)', audio_prefix: 'wordlist_X_04' },
  { id: 'v_x4_3', book_id: 'starter', lesson: 4, topic: 'Daily Routines', subtopic: 'Verbs', jp: '起きます', furigana: 'おきます', romaji: 'okimasu', en: 'Wake up', si: 'නැගිටිනවා', audio_prefix: 'wordlist_X_04' },
  { id: 'v_x4_4', book_id: 'starter', lesson: 4, topic: 'Daily Routines', subtopic: 'Verbs', jp: '寝ます', furigana: 'ねます', romaji: 'nemasu', en: 'Sleep', si: 'නිදාගන්නවා', audio_prefix: 'wordlist_X_04' },
  { id: 'v_x5_1', book_id: 'starter', lesson: 5, topic: 'Food & Drinks', subtopic: 'Meals', jp: '朝ごはん', furigana: 'あさごはん', romaji: 'asagohan', en: 'Breakfast', si: 'උදේ ආහාරය', audio_prefix: 'wordlist_X_05' },
  { id: 'v_x5_2', book_id: 'starter', lesson: 5, topic: 'Food & Drinks', subtopic: 'Meals', jp: '昼ごはん', furigana: 'ひるごはん', romaji: 'hirugohan', en: 'Lunch', si: 'දවල් ආහාරය', audio_prefix: 'wordlist_X_05' },
  { id: 'v_x5_3', book_id: 'starter', lesson: 5, topic: 'Food & Drinks', subtopic: 'Items', jp: 'お茶', furigana: 'おちゃ', romaji: 'ocha', en: 'Green tea', si: 'තේ (කොළ තේ)', audio_prefix: 'wordlist_X_05' },
  { id: 'v_x5_4', book_id: 'starter', lesson: 5, topic: 'Food & Drinks', subtopic: 'Items', jp: '砂糖', furigana: 'さとう', romaji: 'satou', en: 'Sugar', si: 'සීනි', audio_prefix: 'wordlist_X_05' },
  { id: 'v_x5_5', book_id: 'starter', lesson: 5, topic: 'Food & Drinks', subtopic: 'Items', jp: '卵', furigana: 'たまご', romaji: 'tamago', en: 'Egg', si: 'බිත්තර', audio_prefix: 'wordlist_X_05' },
  { id: 'v_x6_1', book_id: 'starter', lesson: 6, topic: 'Ordering & Shopping', subtopic: 'Phrases', jp: '注文', furigana: 'ちゅうもん', romaji: 'chuumon', en: 'Order', si: 'ඇණවුම', audio_prefix: 'wordlist_X_06' },
  { id: 'v_x6_2', book_id: 'starter', lesson: 6, topic: 'Ordering & Shopping', subtopic: 'Phrases', jp: 'いくら', furigana: 'いくら', romaji: 'ikura', en: 'How much?', si: 'කීයද?', audio_prefix: 'wordlist_X_06' },
  { id: 'v_x6_3', book_id: 'starter', lesson: 6, topic: 'Ordering & Shopping', subtopic: 'Phrases', jp: 'お釣り', furigana: 'おつり', romaji: 'otsuri', en: 'Change (money)', si: 'ඉතිරි මුදල', audio_prefix: 'wordlist_X_06' },
  { id: 'v_x6_4', book_id: 'starter', lesson: 6, topic: 'Ordering & Shopping', subtopic: 'Phrases', jp: '無料', furigana: 'むりょう', romaji: 'muryou', en: 'Free of charge', si: 'නොමිලේ', audio_prefix: 'wordlist_X_06' },
  { id: 'v_x7_1', book_id: 'starter', lesson: 7, topic: 'Town & Adjectives', subtopic: 'Describing', jp: 'にぎやか', furigana: 'にぎやか', romaji: 'nigiyaka', en: 'Lively / Bustling', si: 'සජීවී / කලබලකාරී', audio_prefix: 'wordlist_X_07' },
  { id: 'v_x7_2', book_id: 'starter', lesson: 7, topic: 'Town & Adjectives', subtopic: 'Describing', jp: '便利', furigana: 'べんり', romaji: 'benri', en: 'Convenient', si: 'පහසු', audio_prefix: 'wordlist_X_07' },
  { id: 'v_x7_3', book_id: 'starter', lesson: 7, topic: 'Town & Adjectives', subtopic: 'Describing', jp: '高い', furigana: 'たかい', romaji: 'takai', en: 'High / Expensive', si: 'උස / මිල අධික', audio_prefix: 'wordlist_X_07' },
  { id: 'v_x7_4', book_id: 'starter', lesson: 7, topic: 'Town & Adjectives', subtopic: 'Describing', jp: '軽い', furigana: 'かるい', romaji: 'karui', en: 'Light (weight)', si: 'සැහැල්ලු', audio_prefix: 'wordlist_X_07' },
  { id: 'v_x7_5', book_id: 'starter', lesson: 7, topic: 'Town & Adjectives', subtopic: 'Describing', jp: '重い', furigana: 'おもい', romaji: 'omoi', en: 'Heavy', si: 'බර', audio_prefix: 'wordlist_X_07' },
  { id: 'v_x8_1', book_id: 'starter', lesson: 8, topic: 'Weather & Seasons', subtopic: 'Seasons', jp: '季節', furigana: 'きせつ', romaji: 'kisetsu', en: 'Season', si: 'ඍතුව', audio_prefix: 'wordlist_X_08' },
  { id: 'v_x8_2', book_id: 'starter', lesson: 8, topic: 'Weather & Seasons', subtopic: 'Weather', jp: '晴れ', furigana: 'はれ', romaji: 'hare', en: 'Sunny / Clear', si: 'අව්ව සහිතයි', audio_prefix: 'wordlist_X_08' },
  { id: 'v_x8_3', book_id: 'starter', lesson: 8, topic: 'Weather & Seasons', subtopic: 'Weather', jp: '曇り', furigana: 'くもり', romaji: 'kumori', en: 'Cloudy', si: 'වලාකුළු සහිතයි', audio_prefix: 'wordlist_X_08' },
  { id: 'v_x8_4', book_id: 'starter', lesson: 8, topic: 'Weather & Seasons', subtopic: 'Weather', jp: '台風', furigana: 'たいふう', romaji: 'taifuu', en: 'Typhoon', si: 'සුළි කුණාටුව', audio_prefix: 'wordlist_X_08' },
  { id: 'v_x8_5', book_id: 'starter', lesson: 8, topic: 'Weather & Seasons', subtopic: 'Weather', jp: '暑い', furigana: 'あつい', romaji: 'atsui', en: 'Hot (weather)', si: 'රස්නෙයි / උණුසුම්', audio_prefix: 'wordlist_X_08' },
  { id: 'v_x11_1', book_id: 'starter', lesson: 11, topic: 'Events & Calendar', subtopic: 'Days & Holidays', jp: 'お祭り', furigana: 'おまつり', romaji: 'omatsuri', en: 'Festival', si: 'උත්සවය', audio_prefix: 'wordlist_X_11' },
  { id: 'v_x11_2', book_id: 'starter', lesson: 11, topic: 'Events & Calendar', subtopic: 'Days & Holidays', jp: '美術館', furigana: 'びじゅつかん', romaji: 'bijutsukan', en: 'Art museum', si: 'කලා කෞතුකාගාරය', audio_prefix: 'wordlist_X_11' },
  { id: 'v_x11_3', book_id: 'starter', lesson: 11, topic: 'Events & Calendar', subtopic: 'Days & Holidays', jp: '休み', furigana: 'やすみ', romaji: 'yasumi', en: 'Holiday / Closed', si: 'නිවාඩුව / වසා ඇත', audio_prefix: 'wordlist_X_11' },
  { id: 'v_x14_1', book_id: 'starter', lesson: 14, topic: 'Workplace & Rules', subtopic: 'Everyday Verbs', jp: '案内します', furigana: 'あんないします', romaji: 'annai shimasu', en: 'Guide / Show around', si: 'මග පෙන්වනවා', audio_prefix: 'wordlist_X_14' },
  { id: 'v_x14_2', book_id: 'starter', lesson: 14, topic: 'Workplace & Rules', subtopic: 'Everyday Verbs', jp: '紹介します', furigana: 'しょうかいします', romaji: 'shoukai shimasu', en: 'Introduce', si: 'හඳුන්වා දෙනවා', audio_prefix: 'wordlist_X_14' },
  { id: 'v_x14_3', book_id: 'starter', lesson: 14, topic: 'Workplace & Rules', subtopic: 'Everyday Verbs', jp: '手伝います', furigana: 'てつだいます', romaji: 'tetsudaimasu', en: 'Help / Assist', si: 'උදව් කරනවා', audio_prefix: 'wordlist_X_14' },
  { id: 'v_x17_1', book_id: 'starter', lesson: 17, topic: 'Requests & Life', subtopic: 'Expressions', jp: 'お先に失礼します', furigana: 'おさきにしつれいします', romaji: 'osaki ni shitsurei shimasu', en: 'Excuse me for leaving first', si: 'පළමුවෙන් පිටත්ව යමි', audio_prefix: 'wordlist_X_17' },
  { id: 'v_x17_2', book_id: 'starter', lesson: 17, topic: 'Requests & Life', subtopic: 'Expressions', jp: 'お疲れ様でした', furigana: 'おつかれさまでした', romaji: 'otsukaresama deshita', en: 'Thank you for your hard work', si: 'මහන්සි වුණාට ස්තුතියි', audio_prefix: 'wordlist_X_17' },

  // BOOK 2 — ELEMENTARY 1 (A2.1)
  { id: 'v_y1_1', book_id: 'elem1', lesson: 1, topic: 'Hobbies & Skills', subtopic: 'Free time', jp: '趣味', furigana: 'しゅみ', romaji: 'shumi', en: 'Hobby', si: 'විනෝදාංශය', audio_prefix: 'wordlist_Y_01' },
  { id: 'v_y1_2', book_id: 'elem1', lesson: 1, topic: 'Hobbies & Skills', subtopic: 'Free time', jp: '映画', furigana: 'えいが', romaji: 'eiga', en: 'Movie', si: 'චිත්‍රපටිය', audio_prefix: 'wordlist_Y_01' },
  { id: 'v_y1_3', book_id: 'elem1', lesson: 1, topic: 'Hobbies & Skills', subtopic: 'Free time', jp: '運転', furigana: 'うんてん', romaji: 'unten', en: 'Driving', si: 'රිය පැදවීම', audio_prefix: 'wordlist_Y_01' },
  { id: 'v_y1_4', book_id: 'elem1', lesson: 1, topic: 'Hobbies & Skills', subtopic: 'Free time', jp: '料理', furigana: 'りょうり', romaji: 'ryouri', en: 'Cooking / Cuisine', si: 'ආහාර පිසීම', audio_prefix: 'wordlist_Y_01' },
  { id: 'v_y3_1', book_id: 'elem1', lesson: 3, topic: 'Travel & Transport', subtopic: 'Commuting', jp: '出発', furigana: 'しゅっぱつ', romaji: 'shuppatsu', en: 'Departure', si: 'පිටත් වීම', audio_prefix: 'wordlist_Y_03' },
  { id: 'v_y3_2', book_id: 'elem1', lesson: 3, topic: 'Travel & Transport', subtopic: 'Commuting', jp: '駐車場', furigana: 'ちゅうしゃじょう', romaji: 'chuushajou', en: 'Parking lot', si: 'වාහන නැවතුම්පොළ', audio_prefix: 'wordlist_Y_03' },
  { id: 'v_y3_3', book_id: 'elem1', lesson: 3, topic: 'Travel & Transport', subtopic: 'Commuting', jp: '自転車', furigana: 'じてんしゃ', romaji: 'jitensha', en: 'Bicycle', si: 'පාපැදිය', audio_prefix: 'wordlist_Y_03' },
  { id: 'v_y3_4', book_id: 'elem1', lesson: 3, topic: 'Travel & Transport', subtopic: 'Commuting', jp: '間違えます', furigana: 'まちがえます', romaji: 'machigaemasu', en: 'Make a mistake', si: 'වැරදීමක් කරනවා', audio_prefix: 'wordlist_Y_03' },
  { id: 'v_y5_1', book_id: 'elem1', lesson: 5, topic: 'Health & Body', subtopic: 'Symptoms', jp: '頭が痛い', furigana: 'あたまがいたい', romaji: 'atama ga itai', en: 'Have a headache', si: 'ඔළුව රිදෙනවා', audio_prefix: 'wordlist_Y_05' },
  { id: 'v_y5_2', book_id: 'elem1', lesson: 5, topic: 'Health & Body', subtopic: 'Symptoms', jp: '腰が痛い', furigana: 'こしがいたい', romaji: 'koshi ga itai', en: 'Have lower back pain', si: 'ඉණ රුදාවයි', audio_prefix: 'wordlist_Y_05' },
  { id: 'v_y5_3', book_id: 'elem1', lesson: 5, topic: 'Health & Body', subtopic: 'Symptoms', jp: 'のどが痛い', furigana: 'のどがいたい', romaji: 'nodo ga itai', en: 'Have a sore throat', si: 'උගුර රිදෙනවා', audio_prefix: 'wordlist_Y_05' },
  { id: 'v_y5_4', book_id: 'elem1', lesson: 5, topic: 'Health & Body', subtopic: 'Care', jp: '薬', furigana: 'くすり', romaji: 'kusuri', en: 'Medicine', si: 'බෙහෙත්', audio_prefix: 'wordlist_Y_05' },
  { id: 'v_y5_5', book_id: 'elem1', lesson: 5, topic: 'Health & Body', subtopic: 'Care', jp: '運動します', furigana: 'うんどうします', romaji: 'undou shimasu', en: 'Exercise', si: 'ව්‍යායාම කරනවා', audio_prefix: 'wordlist_Y_05' },
  { id: 'v_y8_1', book_id: 'elem1', lesson: 8, topic: 'Social Life', subtopic: 'Feelings', jp: '心配', furigana: 'しんぱい', romaji: 'shinpai', en: 'Worry / Anxious', si: 'බය / සිතේ බර', audio_prefix: 'wordlist_Y_08' },
  { id: 'v_y8_2', book_id: 'elem1', lesson: 8, topic: 'Social Life', subtopic: 'Feelings', jp: '幸せ', furigana: 'しあわせ', romaji: 'shiawase', en: 'Happy / Fortunate', si: 'සතුටු / වාසනාවන්ත', audio_prefix: 'wordlist_Y_08' },
  { id: 'v_y8_3', book_id: 'elem1', lesson: 8, topic: 'Social Life', subtopic: 'Feelings', jp: 'びっくりします', furigana: 'びっくりします', romaji: 'bikkuri shimasu', en: 'Be surprised', si: 'පුදුම වෙනවා', audio_prefix: 'wordlist_Y_08' },
  { id: 'v_y8_4', book_id: 'elem1', lesson: 8, topic: 'Social Life', subtopic: 'Feelings', jp: '怒ります', furigana: 'おこります', romaji: 'okorimasu', en: 'Get angry', si: 'කේන්ති ගන්නවා', audio_prefix: 'wordlist_Y_08' },
  { id: 'v_y11_1', book_id: 'elem1', lesson: 11, topic: 'Office & Work', subtopic: 'Tasks', jp: '報告します', furigana: 'ほうこくします', romaji: 'houkoku shimasu', en: 'Report', si: 'වාර්තා කරනවා', audio_prefix: 'wordlist_Y_11' },
  { id: 'v_y11_2', book_id: 'elem1', lesson: 11, topic: 'Office & Work', subtopic: 'Tasks', jp: '会議', furigana: 'かいぎ', romaji: 'kaigi', en: 'Meeting', si: 'රැස්වීම', audio_prefix: 'wordlist_Y_11' },
  { id: 'v_y11_3', book_id: 'elem1', lesson: 11, topic: 'Office & Work', subtopic: 'Tasks', jp: '準備', furigana: 'じゅんび', romaji: 'junbi', en: 'Preparation', si: 'සූදානම් වීම', audio_prefix: 'wordlist_Y_11' },
  { id: 'v_y11_4', book_id: 'elem1', lesson: 11, topic: 'Office & Work', subtopic: 'Tasks', jp: '試験', furigana: 'しけん', romaji: 'shiken', en: 'Exam / Test', si: 'විභාගය', audio_prefix: 'wordlist_Y_11' },
  { id: 'v_y14_1', book_id: 'elem1', lesson: 14, topic: 'Shopping & Garb', subtopic: 'Clothes & Recycle', jp: '汚れます', furigana: 'よごれます', romaji: 'yogoremasu', en: 'Get dirty', si: 'කිළිටි වෙනවා', audio_prefix: 'wordlist_Y_14' },
  { id: 'v_y14_2', book_id: 'elem1', lesson: 14, topic: 'Shopping & Garb', subtopic: 'Clothes & Recycle', jp: '捨てます', furigana: 'すてます', romaji: 'sutemasu', en: 'Throw away', si: 'ඉවත දමනවා', audio_prefix: 'wordlist_Y_14' },
  { id: 'v_y14_3', book_id: 'elem1', lesson: 14, topic: 'Shopping & Garb', subtopic: 'Clothes & Recycle', jp: '値段', furigana: 'ねだん', romaji: 'nedan', en: 'Price', si: 'මිල', audio_prefix: 'wordlist_Y_14' },

  // BOOK 3 — ELEMENTARY 2 (A2.2)
  { id: 'v_z1_1', book_id: 'elem2', lesson: 1, topic: 'New Workplace', subtopic: 'Orientation', jp: '遠慮', furigana: 'えんりょ', romaji: 'enryo', en: 'Hesitation / Hold back', si: 'පැකිලීම / ප්‍රතික්ෂේපය', audio_prefix: 'wordlist_Z_01' },
  { id: 'v_z1_2', book_id: 'elem2', lesson: 1, topic: 'New Workplace', subtopic: 'Orientation', jp: '歓迎会', furigana: 'かんげいかい', romaji: 'kangeikai', en: 'Welcome party', si: 'පිළිගැනීමේ සාදය', audio_prefix: 'wordlist_Z_01' },
  { id: 'v_z1_3', book_id: 'elem2', lesson: 1, topic: 'New Workplace', subtopic: 'Orientation', jp: '忘年会', furigana: 'ぼうねんかい', romaji: 'bounenkai', en: 'Year-end party', si: 'අවුරුදු අවසන් සාදය', audio_prefix: 'wordlist_Z_01' },
  { id: 'v_z1_4', book_id: 'elem2', lesson: 1, topic: 'New Workplace', subtopic: 'Orientation', jp: '予定', furigana: 'よてい', romaji: 'yotei', en: 'Schedule / Plan', si: 'සැලසුම', audio_prefix: 'wordlist_Z_01' },
  { id: 'v_z4_1', book_id: 'elem2', lesson: 4, topic: 'Disasters & Safety', subtopic: 'Emergency', jp: '地震', furigana: 'じしん', romaji: 'jishin', en: 'Earthquake', si: 'භූමිකම්පාව', audio_prefix: 'wordlist_Z_04' },
  { id: 'v_z4_2', book_id: 'elem2', lesson: 4, topic: 'Disasters & Safety', subtopic: 'Emergency', jp: '隠れます', furigana: 'かくれます', romaji: 'kakuremasu', en: 'Hide / Take cover', si: 'සැඟවෙනවා', audio_prefix: 'wordlist_Z_04' },
  { id: 'v_z4_3', book_id: 'elem2', lesson: 4, topic: 'Disasters & Safety', subtopic: 'Emergency', jp: '助けます', furigana: 'たすけます', romaji: 'tasukemasu', en: 'Rescue / Help', si: 'උදව් / බේරා ගන්නවා', audio_prefix: 'wordlist_Z_04' },
  { id: 'v_z4_4', book_id: 'elem2', lesson: 4, topic: 'Disasters & Safety', subtopic: 'Emergency', jp: '中止', furigana: 'ちゅうし', romaji: 'chuushi', en: 'Cancellation', si: 'අවලංගු කිරීම', audio_prefix: 'wordlist_Z_04' },
  { id: 'v_z7_1', book_id: 'elem2', lesson: 7, topic: 'Daily Living', subtopic: 'Rules & Life', jp: '住所', furigana: 'じゅうしょ', romaji: 'juusho', en: 'Address', si: 'ලිපිනය', audio_prefix: 'wordlist_Z_07' },
  { id: 'v_z7_2', book_id: 'elem2', lesson: 7, topic: 'Daily Living', subtopic: 'Rules & Life', jp: '予約', furigana: 'よやく', romaji: 'yoyaku', en: 'Reservation', si: 'වෙන්කරවා ගැනීම', audio_prefix: 'wordlist_Z_07' },
  { id: 'v_z7_3', book_id: 'elem2', lesson: 7, topic: 'Daily Living', subtopic: 'Rules & Life', jp: '必ず', furigana: 'かならず', romaji: 'kanarazu', en: 'Surely / Definitely', si: 'අනිවාර්යයෙන්ම', audio_prefix: 'wordlist_Z_07' },
  { id: 'v_z7_4', book_id: 'elem2', lesson: 7, topic: 'Daily Living', subtopic: 'Rules & Life', jp: '場合', furigana: 'ばあい', romaji: 'baai', en: 'Case / Situation', si: 'අවස්ථාවකදී', audio_prefix: 'wordlist_Z_07' },
  { id: 'v_z10_1', book_id: 'elem2', lesson: 10, topic: 'Culture & Events', subtopic: 'New Year', jp: '大みそか', furigana: 'おおみそか', romaji: 'oomisoka', en: "New Year's Eve", si: 'අවුරුදු උදාව / අවසන් රාත්‍රිය', audio_prefix: 'wordlist_Z_10' },
  { id: 'v_z10_2', book_id: 'elem2', lesson: 10, topic: 'Culture & Events', subtopic: 'New Year', jp: '正月', furigana: 'しょうがつ', romaji: 'shougatsu', en: 'New Year', si: 'අලුත් අවුරුද්ද', audio_prefix: 'wordlist_Z_10' },
  { id: 'v_z10_3', book_id: 'elem2', lesson: 10, topic: 'Culture & Events', subtopic: 'New Year', jp: '門松', furigana: 'かどまつ', romaji: 'kadomatsu', en: 'New Year pine decoration', si: 'කදොමත්සු (අවුරුදු සැරසිලි)', audio_prefix: 'wordlist_Z_10' },
  { id: 'v_z13_1', book_id: 'elem2', lesson: 13, topic: 'Community', subtopic: 'Relationships', jp: 'お久しぶり', furigana: 'おひさしぶり', romaji: 'ohisashiburi', en: 'Long time no see', si: 'බොහෝ කලකට පසු', audio_prefix: 'wordlist_Z_13' },
  { id: 'v_z13_2', book_id: 'elem2', lesson: 13, topic: 'Community', subtopic: 'Relationships', jp: '結婚', furigana: 'けっこん', romaji: 'kekkon', en: 'Marriage', si: 'විවාහය', audio_prefix: 'wordlist_Z_13' },
  { id: 'v_z13_3', book_id: 'elem2', lesson: 13, topic: 'Community', subtopic: 'Relationships', jp: '気をつけて', furigana: 'きをつけて', romaji: 'ki wo tsukete', en: 'Take care / Be careful', si: 'පරිස්සමෙන් යන්න', audio_prefix: 'wordlist_Z_13' },
  { id: 'v_z16_1', book_id: 'elem2', lesson: 16, topic: 'Work Experience', subtopic: 'Progress', jp: 'まだまだ', furigana: 'まだまだ', romaji: 'madamada', en: 'Still have a long way to go', si: 'තවම එතරම් බැහැ / තව ඉගෙනගන්න ඕන', audio_prefix: 'wordlist_Z_16' },
  { id: 'v_z16_2', book_id: 'elem2', lesson: 16, topic: 'Work Experience', subtopic: 'Progress', jp: 'お待たせしました', furigana: 'おまたせしました', romaji: 'omatase shimashita', en: 'Sorry to keep you waiting', si: 'රඳවා තැබීමට සමාවෙන්න', audio_prefix: 'wordlist_Z_16' },
];

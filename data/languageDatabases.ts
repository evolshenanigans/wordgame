import { Word, LanguageConfig } from '../types/game';
export type Language = 'japanese' | 'chinese' | 'spanish';

export const languageConfigs: Record<Language, LanguageConfig> = {
  japanese: {
    name: 'japanese',
    displayLabel: 'Japanese',
    primaryLabel: 'Kanji',
    inputLabel: 'Romanji',
    placeholder: 'Type romanji here...'
  },
  chinese: {
    name: 'chinese',
    displayLabel: 'Chinese (Mandarin)',
    primaryLabel: 'Chinese',
    inputLabel: 'Pinyin',
    placeholder: 'Type pinyin here...'
  },
  spanish: {
    name: 'spanish',
    displayLabel: 'Spanish',
    primaryLabel: 'Spanish',
    inputLabel: 'English',
    placeholder: 'Type English here...'
  }
};

export const japaneseWords: Word[] = [
  { primary: '私', input: 'watashi', english: 'I, me' },
  { primary: '人', input: 'hito', english: 'person' },
  { primary: '日', input: 'hi', english: 'day, sun' },
  { primary: '時', input: 'toki', english: 'time' },
  { primary: '年', input: 'toshi', english: 'year' },
  { primary: '月', input: 'tsuki', english: 'month, moon' },
  { primary: '水', input: 'mizu', english: 'water' },
  { primary: '火', input: 'hi', english: 'fire' },
  { primary: '木', input: 'ki', english: 'tree, wood' },
  { primary: '金', input: 'kin', english: 'gold, money' },
  { primary: '土', input: 'tsuchi', english: 'earth, soil' },
  { primary: '手', input: 'te', english: 'hand' },
  { primary: '足', input: 'ashi', english: 'foot, leg' },
  { primary: '目', input: 'me', english: 'eye' },
  { primary: '口', input: 'kuchi', english: 'mouth' },
  { primary: '心', input: 'kokoro', english: 'heart, mind' },
  { primary: '愛', input: 'ai', english: 'love' },
  { primary: '友', input: 'tomo', english: 'friend' },
  { primary: '家', input: 'ie', english: 'house, home' },
  { primary: '学', input: 'gaku', english: 'study, learning' },
  // ... add more Japanese words
];

export const chineseWords: Word[] = [
  { primary: '我', input: 'wo3', english: 'I, me' },
  { primary: '人', input: 'ren2', english: 'person' },
  { primary: '日', input: 'ri4', english: 'day, sun' },
  { primary: '时', input: 'shi2', english: 'time' },
  { primary: '年', input: 'nian2', english: 'year' },
  { primary: '月', input: 'yue4', english: 'month, moon' },
  { primary: '水', input: 'shui3', english: 'water' },
  { primary: '火', input: 'huo3', english: 'fire' },
  { primary: '木', input: 'mu4', english: 'tree, wood' },
  { primary: '金', input: 'jin1', english: 'gold, money' },
  { primary: '土', input: 'tu3', english: 'earth, soil' },
  { primary: '手', input: 'shou3', english: 'hand' },
  { primary: '脚', input: 'jiao3', english: 'foot, leg' },
  { primary: '眼', input: 'yan3', english: 'eye' },
  { primary: '口', input: 'kou3', english: 'mouth' },
  { primary: '心', input: 'xin1', english: 'heart, mind' },
  { primary: '爱', input: 'ai4', english: 'love' },
  { primary: '朋友', input: 'peng2you3', english: 'friend' },
  { primary: '家', input: 'jia1', english: 'house, home' },
  { primary: '学', input: 'xue2', english: 'study, learning' },
  { primary: '中国', input: 'zhong1guo2', english: 'China' },
  { primary: '好', input: 'hao3', english: 'good' },
  { primary: '不', input: 'bu4', english: 'no, not' },
  { primary: '妈妈', input: 'ma1ma1', english: 'mother' },
  // ... add more words
];

export const spanishWords: Word[] = [
  { primary: 'yo', input: 'I', english: 'I, me' },
  { primary: 'persona', input: 'person', english: 'person' },
  { primary: 'día', input: 'day', english: 'day' },
  { primary: 'tiempo', input: 'time', english: 'time' },
  { primary: 'año', input: 'year', english: 'year' },
  { primary: 'mes', input: 'month', english: 'month' },
  { primary: 'agua', input: 'water', english: 'water' },
  { primary: 'fuego', input: 'fire', english: 'fire' },
  { primary: 'árbol', input: 'tree', english: 'tree' },
  { primary: 'oro', input: 'gold', english: 'gold' },
  { primary: 'tierra', input: 'earth', english: 'earth' },
  { primary: 'mano', input: 'hand', english: 'hand' },
  { primary: 'pie', input: 'foot', english: 'foot' },
  { primary: 'ojo', input: 'eye', english: 'eye' },
  { primary: 'boca', input: 'mouth', english: 'mouth' },
  { primary: 'corazón', input: 'heart', english: 'heart' },
  { primary: 'amor', input: 'love', english: 'love' },
  { primary: 'amigo', input: 'friend', english: 'friend' },
  { primary: 'casa', input: 'house', english: 'house' },
  { primary: 'estudio', input: 'study', english: 'study' },
  // ... add more Spanish words
];

// Generate additional sample words for each language
for (let i = 20; i < 100; i++) {
  japaneseWords.push({
    primary: `漢${i}`,
    input: `kanji${i}`,
    english: `word ${i}`
  });
  
  chineseWords.push({
    primary: `汉${i}`,
    input: `hàn${i}`,
    english: `word ${i}`
  });
  
  spanishWords.push({
    primary: `palabra${i}`,
    input: `word${i}`,
    english: `word ${i}`
  });
}

export const wordDatabases: Record<Language, Word[]> = {
  japanese: japaneseWords,
  chinese: chineseWords,
  spanish: spanishWords
};

export const getWordDatabase = (language: Language): Word[] => {
  return wordDatabases[language] || [];
};
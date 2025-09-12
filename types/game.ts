export interface Word {
  primary: string;    // kanji, chinese characters, or spanish words
  input: string;      // romanji, pinyin, or english
  english: string;    // always english translation
}

export interface FallingWord {
  word: Word;
  x: number;
  y: number;
  speed: number;
}

export interface Firework {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  decay: number;
}

export type Language = 'japanese' | 'chinese' | 'spanish';

export interface LanguageConfig {
  name: string;
  displayLabel: string;
  primaryLabel: string;   // "Kanji", "Chinese", "Spanish"
  inputLabel: string;     // "Romanji", "Pinyin", "English"
  placeholder: string;    // "Type romanji here...", etc.
}

export interface LanguageProgress {
  wordMastery: Record<string, number>;
  totalScore: number;
  currentWordIndex: number;
  wordHistory: Record<string, {
    timesCorrect: number;
    timesWrong: number;
    lastUpdated: number;
    firstLearned: number;
  }>;
}

export interface SessionStats {
  sessionStartTime: number;
  roundsCompleted: number;
  sessionCorrect: number;
  sessionWrong: number;
  totalSessionScore: number;
  wordsLearnedThisSession: string[];
  wordsImprovedThisSession: Record<string, { before: number; after: number }>;
}

export interface GameState {
  // Current language and progress
  currentLanguage: Language | null;
  languageProgress: Record<Language, LanguageProgress>;
  
  // Current round state
  roundCorrect: number;
  roundWrong: number;
  roundScore: number;
  activeWords: Word[];
  fallingWords: FallingWord[];
  fireworks: Firework[];
  gameRunning: boolean;
  isPaused: boolean;
  isManuallyPaused: boolean;
  introductionQueue: Word[];
  currentIntroduction: { word: Word } | null;
  
  // Round timing
  roundStartTime: number;
  roundDuration: number;
  isRoundComplete: boolean;
  totalPausedTime: number;
  pauseStartTime: number | null;
  
  // Session tracking
  sessionStats: SessionStats;
  showProfile: boolean;
  showLanguageSelection: boolean;
}
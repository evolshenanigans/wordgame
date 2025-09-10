export interface Word {
  kanji: string;
  romanji: string;
  english: string;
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

export interface WordMasteryRecord {
  word: Word;
  mastery: number;
  lastUpdated: number;
  timesCorrect: number;
  timesWrong: number;
  firstLearned: number;
}

export interface SessionStats {
  sessionStartTime: number;
  roundsCompleted: number;
  sessionCorrect: number;
  sessionWrong: number;
  totalSessionScore: number;
  wordsLearnedThisSession: string[]; // keys of words learned this session
  wordsImprovedThisSession: Record<string, { before: number; after: number }>;
}

export interface GameState {
  wordMastery: Record<string, number>;
  totalScore: number;
  currentWordIndex: number;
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
  roundDuration: number; // 5 minutes = 300000ms
  isRoundComplete: boolean;
  
  // Session tracking
  sessionStats: SessionStats;
  showProfile: boolean;
  
  // Word history for detailed stats
  wordHistory: Record<string, {
    timesCorrect: number;
    timesWrong: number;
    lastUpdated: number;
    firstLearned: number;
  }>;
}
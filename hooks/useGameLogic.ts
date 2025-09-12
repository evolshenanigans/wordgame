'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Word, FallingWord, Firework, GameState, Language, LanguageProgress } from '../types/game';
import { getWordDatabase, languageConfigs } from '../data/languageDatabases';

export const useGameLogic = () => {
  const [gameState, setGameState] = useState<GameState>({
    currentLanguage: null,
    languageProgress: {
      japanese: {
        wordMastery: {},
        totalScore: 0,
        currentWordIndex: 0,
        wordHistory: {},
      },
      chinese: {
        wordMastery: {},
        totalScore: 0,
        currentWordIndex: 0,
        wordHistory: {},
      },
      spanish: {
        wordMastery: {},
        totalScore: 0,
        currentWordIndex: 0,
        wordHistory: {},
      },
    },
    roundCorrect: 0,
    roundWrong: 0,
    roundScore: 0,
    activeWords: [],
    fallingWords: [],
    fireworks: [],
    gameRunning: true,
    isPaused: false,
    isManuallyPaused: false,
    introductionQueue: [],
    currentIntroduction: null,
    
    roundStartTime: Date.now(),
    roundDuration: 300000, // 5 minutes
    isRoundComplete: false,
    totalPausedTime: 0,
    pauseStartTime: null,
    
    sessionStats: {
      sessionStartTime: Date.now(),
      roundsCompleted: 0,
      sessionCorrect: 0,
      sessionWrong: 0,
      totalSessionScore: 0,
      wordsLearnedThisSession: [],
      wordsImprovedThisSession: {},
    },
    showProfile: false,
    showLanguageSelection: true,
  });

  const lastSpawnRef = useRef<number>(0);
  const spawnRateRef = useRef(3000);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);

  // Get current language progress
  const getCurrentProgress = useCallback((): LanguageProgress => {
    if (!gameState.currentLanguage) {
      return {
        wordMastery: {},
        totalScore: 0,
        currentWordIndex: 0,
        wordHistory: {},
      };
    }
    return gameState.languageProgress[gameState.currentLanguage];
  }, [gameState.currentLanguage, gameState.languageProgress]);

  // Get current word database
  const getCurrentWordDatabase = useCallback((): Word[] => {
    if (!gameState.currentLanguage) return [];
    return getWordDatabase(gameState.currentLanguage);
  }, [gameState.currentLanguage]);

  // Save progress to localStorage
  const saveProgress = useCallback(() => {
    const data = {
      japanese: gameState.languageProgress.japanese,
      chinese: gameState.languageProgress.chinese,
      spanish: gameState.languageProgress.spanish,
    };
    localStorage.setItem('multiLanguageGameProgress', JSON.stringify(data));
  }, [gameState.languageProgress]);

  // Select language and start game
  const selectLanguage = useCallback((language: Language) => {
    setGameState(prev => ({
      ...prev,
      currentLanguage: language,
      showLanguageSelection: false,
      roundStartTime: Date.now(),
      totalPausedTime: 0,
      pauseStartTime: null,
      sessionStats: {
        sessionStartTime: Date.now(),
        roundsCompleted: 0,
        sessionCorrect: 0,
        sessionWrong: 0,
        totalSessionScore: 0,
        wordsLearnedThisSession: [],
        wordsImprovedThisSession: {},
      },
    }));
  }, []);

  // Return to language selection
  const returnToLanguageSelection = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      currentLanguage: null,
      showLanguageSelection: true,
      activeWords: [],
      fallingWords: [],
      introductionQueue: [],
      currentIntroduction: null,
      isPaused: false,
      isManuallyPaused: false,
      isRoundComplete: false,
    }));
  }, []);

  // Get remaining time in round (accounting for paused time)
  const getRemainingTime = useCallback(() => {
    const now = Date.now();
    const currentPausedTime = gameState.pauseStartTime ? now - gameState.pauseStartTime : 0;
    const totalElapsed = (now - gameState.roundStartTime) - gameState.totalPausedTime - currentPausedTime;
    return Math.max(0, gameState.roundDuration - totalElapsed);
  }, [gameState.roundStartTime, gameState.roundDuration, gameState.totalPausedTime, gameState.pauseStartTime]);

  // Check if round is complete
  const checkRoundComplete = useCallback(() => {
    if (getRemainingTime() <= 0 && !gameState.isRoundComplete) {
      setGameState(prev => ({
        ...prev,
        isRoundComplete: true,
        isPaused: true,
        sessionStats: {
          ...prev.sessionStats,
          roundsCompleted: prev.sessionStats.roundsCompleted + 1,
        }
      }));
    }
  }, [getRemainingTime, gameState.isRoundComplete]);

  // Start new round (try again)
  const startNewRound = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      roundStartTime: Date.now(),
      roundCorrect: 0,
      roundWrong: 0,
      roundScore: 0,
      isRoundComplete: false,
      isPaused: false,
      totalPausedTime: 0,
      pauseStartTime: null,
      sessionStats: {
        ...prev.sessionStats,
        wordsImprovedThisSession: {},
      }
    }));
  }, []);

  // Toggle profile modal
  const toggleProfile = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      showProfile: !prev.showProfile,
    }));
  }, []);

  // Get word speed based on mastery
const getWordSpeed = useCallback((word: Word): number => {
  const key = `${word.primary}-${word.input}`;
  const currentProgress = getCurrentProgress();
  const mastery = currentProgress.wordMastery[key] || 0;
  const canvas = canvasRef.current;
  
  if (!canvas) return 2;

  const baseFallTime = 20;
  const masteryReduction = mastery * 1;
  const minimumFallTime = 10;
  
  const fallTime = Math.max(minimumFallTime, baseFallTime - masteryReduction);

  return canvas.height / (fallTime * 60);
}, [getCurrentProgress]);

  // Introduce next word
  const introduceNextWord = useCallback((word: Word) => {
    if (!gameState.currentLanguage) return;
    
    const key = `${word.primary}-${word.input}`;
    const now = Date.now();
    const currentLang = gameState.currentLanguage;
    
    setGameState(prev => {
      const currentProgress = prev.languageProgress[currentLang];
      
      if (currentProgress.wordMastery[key] !== undefined) {
        const newQueue = prev.introductionQueue.filter(w => 
          `${w.primary}-${w.input}` !== key
        );
        
        if (newQueue.length > 0) {
          setTimeout(() => introduceNextWord(newQueue[0]), 500);
        }
        
        return {
          ...prev,
          introductionQueue: newQueue,
        };
      }
      
      const pauseStartTime = !prev.isPaused ? now : prev.pauseStartTime;
      
      return {
        ...prev,
        languageProgress: {
          ...prev.languageProgress,
          [currentLang]: {
            ...currentProgress,
            wordMastery: { ...currentProgress.wordMastery, [key]: 0.2 },
            wordHistory: {
              ...currentProgress.wordHistory,
              [key]: {
                timesCorrect: 0,
                timesWrong: 0,
                lastUpdated: now,
                firstLearned: now,
              }
            }
          }
        },
        activeWords: [...prev.activeWords, word],
        introductionQueue: prev.introductionQueue.filter(w => 
          `${w.primary}-${w.input}` !== key
        ),
        isPaused: true,
        pauseStartTime: pauseStartTime,
        currentIntroduction: { word },
        sessionStats: {
          ...prev.sessionStats,
          wordsLearnedThisSession: [...prev.sessionStats.wordsLearnedThisSession, key],
        }
      };
    });
    
    saveProgress();
  }, [gameState.currentLanguage, saveProgress]);

  // Initialize active words for current language
  const initializeActiveWords = useCallback(() => {
    if (!gameState.currentLanguage) return;
    
    const wordDatabase = getCurrentWordDatabase();
    const currentProgress = getCurrentProgress();
    const wordsToActivate: Word[] = [];
    const introQueue: Word[] = [];

    const initialWordCount = Math.min(5, wordDatabase.length);
    
    for (let i = 0; i < initialWordCount; i++) {
      const word = wordDatabase[i];
      const key = `${word.primary}-${word.input}`;
      
      if (currentProgress.wordMastery[key] === undefined) {
        introQueue.push(word);
      } else {
        wordsToActivate.push(word);
      }
    }
    
    for (let i = initialWordCount; i < currentProgress.currentWordIndex; i++) {
      if (i < wordDatabase.length) {
        const word = wordDatabase[i];
        const key = `${word.primary}-${word.input}`;
        if (currentProgress.wordMastery[key] !== undefined) {
          wordsToActivate.push(word);
        }
      }
    }

    setGameState(prev => ({
      ...prev,
      activeWords: wordsToActivate,
      introductionQueue: introQueue,
    }));

    if (introQueue.length > 0) {
      introduceNextWord(introQueue[0]);
    }
  }, [gameState.currentLanguage, getCurrentWordDatabase, getCurrentProgress, introduceNextWord]);

  // Check for new word introduction
  const checkForNewWordIntroduction = useCallback(() => {
    if (!gameState.currentLanguage) return;
    
    const wordDatabase = getCurrentWordDatabase();
    
    setGameState(prev => {
      const currentProgress = prev.languageProgress[gameState.currentLanguage!];
      
      if (currentProgress.currentWordIndex >= wordDatabase.length) return prev;
      if (prev.activeWords.length === 0) return prev;
      
      const totalMastery = prev.activeWords.reduce((sum, word) => {
        const key = `${word.primary}-${word.input}`;
        return sum + (currentProgress.wordMastery[key] || 0);
      }, 0);
      
      const averageMastery = totalMastery / prev.activeWords.length;
      
      if (averageMastery >= 2.5) {
        const nextWord = wordDatabase[currentProgress.currentWordIndex];
        
        setTimeout(() => {
          if (!gameState.isPaused) {
            introduceNextWord(nextWord);
          }
        }, 0);
        
        return {
          ...prev,
          languageProgress: {
            ...prev.languageProgress,
            [gameState.currentLanguage!]: {
              ...currentProgress,
              currentWordIndex: currentProgress.currentWordIndex + 1,
            }
          },
          introductionQueue: [...prev.introductionQueue, nextWord],
        };
      }
      
      return prev;
    });
  }, [gameState.currentLanguage, gameState.isPaused, getCurrentWordDatabase, introduceNextWord]);

  // Spawn word with weighted probability
  const spawnWord = useCallback(() => {
    if (gameState.activeWords.length === 0 || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const currentProgress = getCurrentProgress();
    
    const wordWeights = gameState.activeWords.map(word => {
      const key = `${word.primary}-${word.input}`;
      const mastery = currentProgress.wordMastery[key] || 0;
      
      if (mastery >= 5.0) {
        return { word, weight: 0.25 };
      } else {
        return { word, weight: 5.0 - mastery };
      }
    });
    
    const totalWeight = wordWeights.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;
    let selectedWord = wordWeights[0].word;
    
    for (const item of wordWeights) {
      random -= item.weight;
      if (random <= 0) {
        selectedWord = item.word;
        break;
      }
    }
    
    const leftMargin = 280;
    const rightMargin = 250;
    const safeWidth = canvas.width - leftMargin - rightMargin;
    
    const fallingWord: FallingWord = {
      word: selectedWord,
      x: safeWidth < 100 ? canvas.width / 2 : leftMargin + Math.random() * safeWidth,
      y: -50,
      speed: getWordSpeed(selectedWord),
    };

    setGameState(prev => ({
      ...prev,
      fallingWords: [...prev.fallingWords, fallingWord],
    }));
  }, [gameState.activeWords, getCurrentProgress, getWordSpeed]);

  // Update falling words
  const updateWords = useCallback(() => {
    if (!gameState.currentLanguage) return;
    
    setGameState(prev => {
      const updatedWords = prev.fallingWords.map(fallingWord => ({
        ...fallingWord,
        y: fallingWord.y + fallingWord.speed,
      }));

      const currentProgress = prev.languageProgress[gameState.currentLanguage!];
      let updatedProgress = currentProgress;

      const remainingWords = updatedWords.filter(fallingWord => {
        if (fallingWord.y > (canvasRef.current?.height || 0)) {
          const key = `${fallingWord.word.primary}-${fallingWord.word.input}`;
          const newMastery = Math.max(0.1, currentProgress.wordMastery[key] - 0.1);
          
          updatedProgress = {
            ...updatedProgress,
            wordMastery: { ...updatedProgress.wordMastery, [key]: newMastery },
            wordHistory: {
              ...updatedProgress.wordHistory,
              [key]: updatedProgress.wordHistory[key] ? {
                ...updatedProgress.wordHistory[key],
                timesWrong: updatedProgress.wordHistory[key].timesWrong + 1,
                lastUpdated: Date.now(),
              } : updatedProgress.wordHistory[key]
            }
          };
          return false;
        }
        return true;
      });

      return {
        ...prev,
        fallingWords: remainingWords,
        languageProgress: {
          ...prev.languageProgress,
          [gameState.currentLanguage!]: updatedProgress,
        }
      };
    });
  }, [gameState.currentLanguage]);

  // Create fireworks
  const createFireworks = useCallback((x: number, y: number) => {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];
    const newFireworks: Firework[] = [];
    
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const velocity = 3 + Math.random() * 2;
      
      newFireworks.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0,
        decay: 0.02 + Math.random() * 0.02,
      });
    }

    setGameState(prev => ({
      ...prev,
      fireworks: [...prev.fireworks, ...newFireworks],
    }));
  }, []);

  // Update fireworks
  const updateFireworks = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      fireworks: prev.fireworks
        .map(fw => ({
          ...fw,
          x: fw.x + fw.vx,
          y: fw.y + fw.vy,
          vy: fw.vy + 0.1,
          life: fw.life - fw.decay,
        }))
        .filter(fw => fw.life > 0),
    }));
  }, []);

 const checkAnswer = useCallback((userInput: string) => {
  if (!gameState.currentLanguage) return false;
  
  const trimmedInput = userInput.toLowerCase().trim();
  if (!trimmedInput) return false;

  // Handle introduction mode
  if (gameState.isPaused && gameState.currentIntroduction) {
    const expectedInput = gameState.currentIntroduction.word.input.toLowerCase();
    const isCorrect = isInputCorrect(trimmedInput, gameState.currentIntroduction.word, gameState.currentLanguage);
    
    if (isCorrect) {
      const now = Date.now();
      const pauseDuration = gameState.pauseStartTime ? now - gameState.pauseStartTime : 0;
      
      setGameState(prev => ({
        ...prev,
        isPaused: false,
        currentIntroduction: null,
        totalPausedTime: prev.totalPausedTime + pauseDuration,
        pauseStartTime: null,
      }));
      
      if (gameState.introductionQueue.length > 0) {
        setTimeout(() => {
          const nextWord = gameState.introductionQueue[0];
          if (nextWord) {
            introduceNextWord(nextWord);
          }
        }, 500);
      }
      
      return true;
    }
    return false;
  }

  // Handle falling words
  for (let i = 0; i < gameState.fallingWords.length; i++) {
    const fallingWord = gameState.fallingWords[i];
    
    if (isInputCorrect(trimmedInput, fallingWord.word, gameState.currentLanguage)) {
      createFireworks(fallingWord.x, fallingWord.y);
      
      const key = `${fallingWord.word.primary}-${fallingWord.word.input}`;
      const currentProgress = getCurrentProgress();
      const oldMastery = currentProgress.wordMastery[key];
      const newMastery = Math.min(5.0, oldMastery + 0.2);
      
      // Log what the user actually typed for Chinese mode
      if (gameState.currentLanguage === 'chinese') {
        console.log(`✅ Correct! For ${fallingWord.word.primary}, you typed: "${userInput}"`);
        console.log(`Expected pinyin: "${fallingWord.word.input}"`);
      }
      
      setGameState(prev => ({
        ...prev,
        fallingWords: prev.fallingWords.filter((_, index) => index !== i),
        languageProgress: {
          ...prev.languageProgress,
          [gameState.currentLanguage!]: {
            ...currentProgress,
            wordMastery: { ...currentProgress.wordMastery, [key]: newMastery },
            totalScore: currentProgress.totalScore + 20,
            wordHistory: {
              ...currentProgress.wordHistory,
              [key]: {
                ...(currentProgress.wordHistory[key] || { firstLearned: Date.now() }),
                timesCorrect: (currentProgress.wordHistory[key]?.timesCorrect || 0) + 1,
                lastUpdated: Date.now(),
              }
            }
          }
        },
        roundCorrect: prev.roundCorrect + 1,
        roundScore: prev.roundScore + 20,
        sessionStats: {
          ...prev.sessionStats,
          sessionCorrect: prev.sessionStats.sessionCorrect + 1,
          totalSessionScore: prev.sessionStats.totalSessionScore + 20,
          wordsImprovedThisSession: {
            ...prev.sessionStats.wordsImprovedThisSession,
            [key]: {
              before: prev.sessionStats.wordsImprovedThisSession[key]?.before || oldMastery,
              after: newMastery,
            }
          }
        },
      }));
      
      saveProgress();
      checkForNewWordIntroduction();
      return true;
    }
  }
  
  setGameState(prev => ({
    ...prev,
    roundWrong: prev.roundWrong + 1,
    sessionStats: {
      ...prev.sessionStats,
      sessionWrong: prev.sessionStats.sessionWrong + 1,
    }
  }));
  
  return false;
}, [gameState, getCurrentProgress, createFireworks, saveProgress, introduceNextWord, checkForNewWordIntroduction]);

// Add this helper function to your useGameLogic.ts file:
const isInputCorrect = (userInput: string, word: Word, language: Language): boolean => {
  const normalizedInput = userInput.toLowerCase().trim();
  const expectedInput = word.input.toLowerCase();
  
  // For Chinese: accept both pinyin AND the converted Chinese characters
  if (language === 'chinese') {
    const expectedCharacters = word.primary;
    
    return (
      normalizedInput === expectedInput ||      // Accept pinyin (e.g., "zhongguo")
      userInput.trim() === expectedCharacters   // Accept Chinese chars (e.g., "中国")
    );
  }
  
  // For other languages, use standard comparison
  return normalizedInput === expectedInput;
};
  // Toggle pause
  const togglePause = useCallback(() => {
    if (gameState.isPaused && gameState.currentIntroduction) {
      return;
    }
    
    const now = Date.now();
    
    setGameState(prev => {
      if (prev.isManuallyPaused) {
        const pauseDuration = prev.pauseStartTime ? now - prev.pauseStartTime : 0;
        return {
          ...prev,
          isManuallyPaused: false,
          totalPausedTime: prev.totalPausedTime + pauseDuration,
          pauseStartTime: null,
        };
      } else {
        return {
          ...prev,
          isManuallyPaused: true,
          pauseStartTime: now,
        };
      }
    });
  }, [gameState.isPaused, gameState.currentIntroduction]);

  // Draw words
  const drawWords = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e3f2fd';
    ctx.strokeStyle = '#1565c0';
    ctx.lineWidth = 2;

    gameState.fallingWords.forEach(fallingWord => {
      ctx.fillText(fallingWord.word.primary, fallingWord.x, fallingWord.y);
      ctx.strokeText(fallingWord.word.primary, fallingWord.x, fallingWord.y);
    });
  }, [gameState.fallingWords]);

  // Draw fireworks
  const drawFireworks = useCallback((ctx: CanvasRenderingContext2D) => {
    gameState.fireworks.forEach(fw => {
      ctx.save();
      ctx.globalAlpha = fw.life;
      ctx.fillStyle = fw.color;
      ctx.beginPath();
      ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }, [gameState.fireworks]);

  // Game loop
  const gameLoop = useCallback(() => {
    if (!gameState.gameRunning || gameState.showLanguageSelection) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    checkRoundComplete();

    if (!gameState.isPaused && !gameState.isManuallyPaused && !gameState.isRoundComplete) {
      const now = Date.now();
      if (now - lastSpawnRef.current > spawnRateRef.current && gameState.activeWords.length > 0) {
        spawnWord();
        lastSpawnRef.current = now;
      }

      updateWords();
    }

    updateFireworks();
    drawWords(ctx);
    drawFireworks(ctx);

    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, spawnWord, updateWords, updateFireworks, drawWords, drawFireworks, checkRoundComplete]);

  // Load progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('multiLanguageGameProgress');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setGameState(prev => ({
          ...prev,
          languageProgress: {
            japanese: data.japanese || prev.languageProgress.japanese,
            chinese: data.chinese || prev.languageProgress.chinese,
            spanish: data.spanish || prev.languageProgress.spanish,
          },
        }));
      } catch (error) {
        console.error('Error loading saved progress:', error);
      }
    }
  }, []);

  // Start game loop
  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameLoop]);

  // Initialize active words when language is selected
  useEffect(() => {
    if (gameState.currentLanguage && !gameState.showLanguageSelection) {
      initializeActiveWords();
    }
  }, [gameState.currentLanguage, gameState.showLanguageSelection, initializeActiveWords]);

  return {
    gameState,
    canvasRef,
    selectLanguage,
    returnToLanguageSelection,
    checkAnswer,
    togglePause,
    toggleProfile,
    startNewRound,
    getRemainingTime,
    saveProgress,
  };
};
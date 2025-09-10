'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Word, FallingWord, Firework, GameState } from '../types/game';
import { wordDatabase } from '../data/wordDatabase';

export const useGameLogic = () => {
  const [gameState, setGameState] = useState<GameState>({
    wordMastery: {},
    totalScore: 0,
    currentWordIndex: 0,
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
    
    // Round timing
    roundStartTime: Date.now(),
    roundDuration: 300000, // 5 minutes
    isRoundComplete: false,
    
    // Session tracking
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
    
    // Word history
    wordHistory: {},
  });

  const lastSpawnRef = useRef<number>(0);
  const spawnRateRef = useRef(3000);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);

  // Load progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('wordGameProgress');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setGameState(prev => ({
          ...prev,
          wordMastery: data.wordMastery || {},
          totalScore: data.totalScore || 0,
          currentWordIndex: data.currentWordIndex || 0,
          wordHistory: data.wordHistory || {},
        }));
      } catch (error) {
        console.error('Error loading saved progress:', error);
      }
    }
  }, []);

  // Save progress to localStorage
  const saveProgress = useCallback(() => {
    const data = {
      wordMastery: gameState.wordMastery,
      totalScore: gameState.totalScore,
      currentWordIndex: gameState.currentWordIndex,
      wordHistory: gameState.wordHistory,
    };
    localStorage.setItem('wordGameProgress', JSON.stringify(data));
  }, [gameState.wordMastery, gameState.totalScore, gameState.currentWordIndex, gameState.wordHistory]);

  // Get remaining time in round
  const getRemainingTime = useCallback(() => {
    const elapsed = Date.now() - gameState.roundStartTime;
    return Math.max(0, gameState.roundDuration - elapsed);
  }, [gameState.roundStartTime, gameState.roundDuration]);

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

  // Start new round
  const startNewRound = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      roundStartTime: Date.now(),
      roundCorrect: 0,
      roundWrong: 0,
      roundScore: 0,
      isRoundComplete: false,
      isPaused: false,
      sessionStats: {
        ...prev.sessionStats,
        wordsImprovedThisSession: {}, // Reset round improvements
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

  // Introduce next word
  const introduceNextWord = useCallback((word: Word) => {
    const key = `${word.kanji}-${word.romanji}`;
    const now = Date.now();
    
    setGameState(prev => ({
      ...prev,
      wordMastery: { ...prev.wordMastery, [key]: 0.2 },
      activeWords: [...prev.activeWords, word],
      introductionQueue: prev.introductionQueue.slice(1),
      isPaused: true,
      currentIntroduction: { word },
      wordHistory: {
        ...prev.wordHistory,
        [key]: {
          timesCorrect: 0,
          timesWrong: 0,
          lastUpdated: now,
          firstLearned: now,
        }
      },
      sessionStats: {
        ...prev.sessionStats,
        wordsLearnedThisSession: [...prev.sessionStats.wordsLearnedThisSession, key],
      }
    }));
    
    saveProgress();
  }, [saveProgress]);

  // Check for new word introduction
  const checkForNewWordIntroduction = useCallback(() => {
    if (gameState.currentWordIndex >= wordDatabase.length) return;
    if (gameState.activeWords.length === 0) return;
    
    const totalMastery = gameState.activeWords.reduce((sum, word) => {
      const key = `${word.kanji}-${word.romanji}`;
      return sum + (gameState.wordMastery[key] || 0);
    }, 0);
    
    const averageMastery = totalMastery / gameState.activeWords.length;
    
    if (averageMastery >= 2.5) {
      const nextWord = wordDatabase[gameState.currentWordIndex];
      setGameState(prev => ({
        ...prev,
        currentWordIndex: prev.currentWordIndex + 1,
        introductionQueue: [...prev.introductionQueue, nextWord],
      }));
      
      if (!gameState.isPaused) {
        introduceNextWord(nextWord);
      }
    }
  }, [gameState, introduceNextWord]);

  // Initialize active words
  const initializeActiveWords = useCallback(() => {
    const wordsToActivate: Word[] = [];
    const introQueue: Word[] = [];

    const initialWordCount = Math.min(5, wordDatabase.length);
    
    for (let i = 0; i < initialWordCount; i++) {
      const word = wordDatabase[i];
      const key = `${word.kanji}-${word.romanji}`;
      
      if (gameState.wordMastery[key] === undefined) {
        introQueue.push(word);
      } else {
        wordsToActivate.push(word);
      }
    }
    
    for (let i = initialWordCount; i < gameState.currentWordIndex; i++) {
      if (i < wordDatabase.length) {
        const word = wordDatabase[i];
        const key = `${word.kanji}-${word.romanji}`;
        if (gameState.wordMastery[key] !== undefined) {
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
  }, [gameState.wordMastery, gameState.currentWordIndex, introduceNextWord]);

  // Get word speed based on mastery
  const getWordSpeed = useCallback((word: Word): number => {
    const key = `${word.kanji}-${word.romanji}`;
    const mastery = gameState.wordMastery[key] || 0;
    const canvas = canvasRef.current;
    
    if (!canvas) return 2;
    
    const fallTime = Math.max(3, 15 - mastery);
    return canvas.height / (fallTime * 60);
  }, [gameState.wordMastery]);

  // Spawn word with weighted probability
  const spawnWord = useCallback(() => {
    if (gameState.activeWords.length === 0 || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    
    const wordWeights = gameState.activeWords.map(word => {
      const key = `${word.kanji}-${word.romanji}`;
      const mastery = gameState.wordMastery[key] || 0;
      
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
  }, [gameState.activeWords, gameState.wordMastery, getWordSpeed]);

  // Update falling words
  const updateWords = useCallback(() => {
    setGameState(prev => {
      const updatedWords = prev.fallingWords.map(fallingWord => ({
        ...fallingWord,
        y: fallingWord.y + fallingWord.speed,
      }));

      const remainingWords = updatedWords.filter(fallingWord => {
        if (fallingWord.y > (canvasRef.current?.height || 0)) {
          const key = `${fallingWord.word.kanji}-${fallingWord.word.romanji}`;
          const newMastery = Math.max(0.1, prev.wordMastery[key] - 0.1);
          prev.wordMastery[key] = newMastery;
          
          // Update word history
          const history = prev.wordHistory[key];
          if (history) {
            prev.wordHistory[key] = {
              ...history,
              timesWrong: history.timesWrong + 1,
              lastUpdated: Date.now(),
            };
          }
          return false;
        }
        return true;
      });

      return {
        ...prev,
        fallingWords: remainingWords,
      };
    });
  }, []);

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

  // Check answer
  const checkAnswer = useCallback((userInput: string) => {
    const trimmedInput = userInput.toLowerCase().trim();
    if (!trimmedInput) return false;

    if (gameState.isPaused && gameState.currentIntroduction) {
      if (trimmedInput === gameState.currentIntroduction.word.romanji.toLowerCase()) {
        setGameState(prev => ({
          ...prev,
          isPaused: false,
          currentIntroduction: null,
        }));
        
        if (gameState.introductionQueue.length > 0) {
          setTimeout(() => introduceNextWord(gameState.introductionQueue[0]), 500);
        }
        
        return true;
      }
      return false;
    }

    for (let i = 0; i < gameState.fallingWords.length; i++) {
      const fallingWord = gameState.fallingWords[i];
      if (fallingWord.word.romanji.toLowerCase() === trimmedInput) {
        createFireworks(fallingWord.x, fallingWord.y);
        
        const key = `${fallingWord.word.kanji}-${fallingWord.word.romanji}`;
        const oldMastery = gameState.wordMastery[key];
        const newMastery = Math.min(5.0, oldMastery + 0.2);
        
        setGameState(prev => ({
          ...prev,
          fallingWords: prev.fallingWords.filter((_, index) => index !== i),
          wordMastery: { ...prev.wordMastery, [key]: newMastery },
          roundCorrect: prev.roundCorrect + 1,
          roundScore: prev.roundScore + 20,
          totalScore: prev.totalScore + 20,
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
          wordHistory: {
            ...prev.wordHistory,
            [key]: {
              ...(prev.wordHistory[key] || { firstLearned: Date.now() }),
              timesCorrect: (prev.wordHistory[key]?.timesCorrect || 0) + 1,
              lastUpdated: Date.now(),
            }
          }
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
  }, [gameState, createFireworks, saveProgress, introduceNextWord, checkForNewWordIntroduction]);

  // Toggle pause
  const togglePause = useCallback(() => {
    if (gameState.isPaused && gameState.currentIntroduction) {
      return;
    }
    
    setGameState(prev => ({
      ...prev,
      isManuallyPaused: !prev.isManuallyPaused,
    }));
  }, [gameState.isPaused, gameState.currentIntroduction]);

  // Draw words
  const drawWords = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e3f2fd';
    ctx.strokeStyle = '#1565c0';
    ctx.lineWidth = 2;

    gameState.fallingWords.forEach(fallingWord => {
      ctx.fillText(fallingWord.word.kanji, fallingWord.x, fallingWord.y);
      ctx.strokeText(fallingWord.word.kanji, fallingWord.x, fallingWord.y);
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
    if (!gameState.gameRunning) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Check if round is complete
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

  // Start game loop
  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameLoop]);

  // Initialize game
  useEffect(() => {
    initializeActiveWords();
  }, [initializeActiveWords]);

  return {
    gameState,
    canvasRef,
    checkAnswer,
    togglePause,
    toggleProfile,
    startNewRound,
    getRemainingTime,
    saveProgress,
  };
};
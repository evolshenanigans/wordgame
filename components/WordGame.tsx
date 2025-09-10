'use client';

import React, { useEffect, useRef } from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import GameCanvas from './Game/GameCanvas';
import GameUI from './Game/GameUI';
import WordIntroduction from './Game/WordIntroduction';
import PauseOverlay from './Game/PauseOverlay';
import styles from '../styles/Game.module.css';

const WordGame: React.FC = () => {
  const { gameState, canvasRef, checkAnswer, togglePause, saveProgress } = useGameLogic();
  const inputRef = useRef<HTMLInputElement>(null);

  // Handle input submission
  const handleInputSubmit = (input: string) => {
    const success = checkAnswer(input);
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
    return success;
  };

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Spacebar pause (when not in input field)
      if (e.code === 'Space' && e.target !== inputRef.current) {
        e.preventDefault();
        togglePause();
      }
      
      // Spacebar pause in input field when empty
      if (e.code === 'Space' && e.target === inputRef.current && inputRef.current?.value.trim() === '') {
        e.preventDefault();
        togglePause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePause]);

  // Focus input on mount and when resuming
  useEffect(() => {
    if (inputRef.current && !gameState.isManuallyPaused) {
      inputRef.current.focus();
    }
  }, [gameState.isManuallyPaused]);

  // Auto-save progress periodically
  useEffect(() => {
    const interval = setInterval(saveProgress, 30000); // Save every 30 seconds
    return () => clearInterval(interval);
  }, [saveProgress]);

  return (
    <div className={styles.gameContainer}>
      <GameCanvas ref={canvasRef} />
      
      <GameUI 
        gameState={gameState} 
        onPause={togglePause}
        inputRef={inputRef}
        onInputSubmit={handleInputSubmit}
      />
      
      {gameState.currentIntroduction && (
        <WordIntroduction 
          word={gameState.currentIntroduction.word}
          onComplete={() => inputRef.current?.focus()}
        />
      )}
      
      {gameState.isManuallyPaused && (
        <PauseOverlay onResume={togglePause} />
      )}
    </div>
  );
};

export default WordGame;
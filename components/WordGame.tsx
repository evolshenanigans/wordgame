'use client';

import React, { useEffect, useRef } from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import GameCanvas from './Game/GameCanvas';
import GameUI from './Game/GameUI';
import WordIntroduction from './Game/WordIntroduction';
import PauseOverlay from './Game/PauseOverlay';
import ProfileModal from './Game/ProfileModal';
import RoundCompleteModal from './Game/RoundCompleteModal';
import LanguageSelection from './LanguageSelection';
import styles from '../styles/Game.module.css';

const WordGame: React.FC = () => {
  const { 
    gameState, 
    canvasRef, 
    selectLanguage,
    returnToLanguageSelection,
    checkAnswer, 
    togglePause, 
    toggleProfile,
    startNewRound,
    getRemainingTime,
    saveProgress 
  } = useGameLogic();
  
  const inputRef = useRef<HTMLInputElement>(null);

  // Handle input submission - simplified since GameUI manages clearing
  const handleInputSubmit = (input: string) => {
    return checkAnswer(input);
  };

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.showLanguageSelection || gameState.showProfile || gameState.isRoundComplete) return;
      
      if (e.code === 'Space' && e.target !== inputRef.current) {
        e.preventDefault();
        togglePause();
      }
      
      if (e.code === 'Space' && e.target === inputRef.current && inputRef.current?.value.trim() === '') {
        e.preventDefault();
        togglePause();
      }

      if (e.key.toLowerCase() === 'p' && e.target !== inputRef.current && gameState.isManuallyPaused) {
        e.preventDefault();
        toggleProfile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePause, toggleProfile, gameState.showLanguageSelection, gameState.showProfile, gameState.isRoundComplete, gameState.isManuallyPaused]);

  // Focus input when appropriate
  useEffect(() => {
    if (inputRef.current && !gameState.isManuallyPaused && !gameState.showProfile && !gameState.isRoundComplete && !gameState.showLanguageSelection) {
      inputRef.current.focus();
    }
  }, [gameState.isManuallyPaused, gameState.showProfile, gameState.isRoundComplete, gameState.showLanguageSelection]);

  // Auto-save progress
  useEffect(() => {
    const interval = setInterval(saveProgress, 30000);
    return () => clearInterval(interval);
  }, [saveProgress]);

  // Show language selection screen
  if (gameState.showLanguageSelection) {
    return <LanguageSelection onLanguageSelect={selectLanguage} />;
  }

  return (
    <div className={styles.gameContainer}>
      <GameCanvas ref={canvasRef} />
      
      <GameUI 
        gameState={gameState} 
        onPause={togglePause}
        onProfile={toggleProfile}
        inputRef={inputRef}
        onInputSubmit={handleInputSubmit}
        remainingTime={getRemainingTime()}
      />
      
      {gameState.currentIntroduction && (
        <WordIntroduction 
          word={gameState.currentIntroduction.word}
          language={gameState.currentLanguage}
          onComplete={() => inputRef.current?.focus()}
        />
      )}
      
      {gameState.isManuallyPaused && !gameState.showProfile && !gameState.isRoundComplete && (
        <PauseOverlay onResume={togglePause} onProfile={toggleProfile} />
      )}

      {gameState.showProfile && (
        <ProfileModal gameState={gameState} onClose={toggleProfile} />
      )}

      {gameState.isRoundComplete && (
        <RoundCompleteModal 
          gameState={gameState} 
          onContinue={startNewRound}
          onReturnToLanguages={returnToLanguageSelection}
        />
      )}
    </div>
  );
};

export default WordGame;
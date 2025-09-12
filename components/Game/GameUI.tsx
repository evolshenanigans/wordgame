'use client';

import React, { useState } from 'react';
import { GameState } from '../../types/game';
import { languageConfigs } from '../../data/languageDatabases';
import styles from '../../styles/Game.module.css';

interface GameUIProps {
  gameState: GameState;
  onPause: () => void;
  onProfile: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onInputSubmit: (input: string) => boolean;
  remainingTime: number;
}

const GameUI: React.FC<GameUIProps> = ({ 
  gameState, 
  onPause, 
  onProfile,
  inputRef, 
  onInputSubmit, 
  remainingTime
}) => {
  const [isComposing, setIsComposing] = useState(false);
  const [lastInput, setLastInput] = useState('');

  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Handle composition events for international keyboards
  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = () => {
    setIsComposing(false);
  };

  // Handle key events
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Don't process during IME composition
    if (isComposing) return;
    
    if (e.key === 'Enter') {
      e.preventDefault();
      
      const inputElement = e.currentTarget;
      const inputValue = inputElement.value.trim();
      
      if (inputValue) {
        console.log('Submitting input:', inputValue);
        setLastInput(inputValue); // Track what user actually typed
        
        try {
          const success = onInputSubmit(inputValue);
          
          // Always clear the input after submission
          inputElement.value = '';
          
          // Show feedback for Chinese mode
          if (gameState.currentLanguage === 'chinese' && success) {
            console.log('✅ Correct! You typed:', inputValue);
          }
          
          // Refocus the input
          setTimeout(() => {
            inputElement.focus();
          }, 10);
          
        } catch (error) {
          console.error('Error processing input:', error);
          inputElement.value = '';
        }
      }
    }
  };

  // Handle focus restoration
  const handleBlur = () => {
    if (gameState.isPaused && gameState.currentIntroduction && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  };

  const currentLanguageConfig = gameState.currentLanguage ? 
    languageConfigs[gameState.currentLanguage] : null;
  
  const currentProgress = gameState.currentLanguage ? 
    gameState.languageProgress[gameState.currentLanguage] : null;

  // Show instructions for Chinese mode
  const getInstructions = () => {
    if (gameState.currentLanguage === 'chinese') {
      return (
        <div style={{ 
          fontSize: 12, 
          color: '#ccc', 
          marginTop: 4,
          textAlign: 'center',
          lineHeight: 1.3
        }}>
          Type pinyin (e.g. "zhongguo") and press Enter<br/>
          Chinese IME conversion is welcome!
        </div>
      );
    }
    return null;
  };

  return (
    <div className={styles.uiOverlay}>
      {/* Score Display with Timer */}
      <div className={styles.scoreDisplay}>
        {currentLanguageConfig && (
          <div className={styles.languageIndicator}>
            {currentLanguageConfig.displayLabel}
          </div>
        )}
        <div className={styles.timerDisplay}>
          <div className={styles.timerLabel}>Round Time</div>
          <div className={`${styles.timerValue} ${remainingTime < 60000 ? styles.timerWarning : ''}`}>
            {formatTime(remainingTime)}
          </div>
        </div>
        <div>Total Score: {currentProgress?.totalScore.toLocaleString() || 0}</div>
        <div>Words Learned: {Object.keys(currentProgress?.wordMastery || {}).length}/2000</div>
        <div className={styles.buttonGroup}>
          <button 
            className={`${styles.pauseBtn} ${gameState.isManuallyPaused ? styles.paused : ''}`}
            onClick={onPause}
          >
            {gameState.isManuallyPaused ? 'Resume' : 'Pause'}
          </button>
          {gameState.isManuallyPaused && (
            <button className={styles.profileBtn} onClick={onProfile}>
              Profile
            </button>
          )}
        </div>
      </div>

      {/* Scoreboard */}
      <div className={styles.scoreboard}>
        <div><strong>Round Stats</strong></div>
        <div>Correct: {gameState.roundCorrect}</div>
        <div>Wrong: {gameState.roundWrong}</div>
        <div>Round Score: {gameState.roundScore}</div>
        <div style={{ marginTop: 10 }}><strong>Session Stats</strong></div>
        <div>Rounds: {gameState.sessionStats.roundsCompleted}</div>
        <div>Session Score: {gameState.sessionStats.totalSessionScore}</div>
        <div style={{ marginTop: 10 }}><strong>Active Words</strong></div>
        <div className={styles.activeWordsList}>
          {gameState.activeWords.map((word, index) => {
            const key = `${word.primary}-${word.input}`;
            const mastery = currentProgress?.wordMastery[key] || 0;
            return (
              <div key={index} style={{ fontSize: 12, marginTop: 5 }}>
                {word.primary} ({word.input})
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill} 
                    style={{ width: `${(mastery / 5) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Input Area */}
      <div className={styles.inputArea}>
        <input
          ref={inputRef}
          type="text"
          className={styles.kanjiInput}
          placeholder={currentLanguageConfig?.placeholder || "Type here..."}
          onKeyDown={handleKeyDown}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onBlur={handleBlur}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        {getInstructions()}
      </div>
    </div>
  );
};

export default GameUI;
'use client';

import React from 'react';
import { GameState } from '../../types/game';
import styles from '../../styles/Game.module.css';

interface GameUIProps {
  gameState: GameState;
  onPause: () => void;
  onProfile: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onInputSubmit: (input: string) => boolean;
  remainingTime: number;
  formatTime: (ms: number) => string;
}

const GameUI: React.FC<GameUIProps> = ({ 
  gameState, 
  onPause, 
  onProfile,
  inputRef, 
  onInputSubmit, 
  remainingTime,
  formatTime 
}) => {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const input = e.currentTarget.value;
      onInputSubmit(input);
    }
  };

  const handleInputFocus = () => {
    if (gameState.isPaused && gameState.currentIntroduction && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  };

  return (
    <div className={styles.uiOverlay}>
      {/* Score Display with Timer */}
      <div className={styles.scoreDisplay}>
        <div className={styles.timerDisplay}>
          <div className={styles.timerLabel}>Round Time</div>
          <div className={`${styles.timerValue} ${remainingTime < 60000 ? styles.timerWarning : ''}`}>
            {formatTime(remainingTime)}
          </div>
        </div>
        <div>Total Score: {gameState.totalScore.toLocaleString()}</div>
        <div>Words Learned: {Object.keys(gameState.wordMastery).length}/2000</div>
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
            const key = `${word.kanji}-${word.romanji}`;
            const mastery = gameState.wordMastery[key] || 0;
            return (
              <div key={index} style={{ fontSize: 12, marginTop: 5 }}>
                {word.kanji} ({word.romanji})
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
          placeholder="Type romanji here..."
          onKeyPress={handleKeyPress}
          onBlur={handleInputFocus}
          autoComplete="off"
        />
      </div>
    </div>
  );
};

export default GameUI;
'use client';

import React from 'react';
import { GameState } from '../../types/game';
import { languageConfigs } from '../../data/languageDatabases';
import styles from '../../styles/Game.module.css';

interface RoundCompleteModalProps {
  gameState: GameState;
  onContinue: () => void;
  onReturnToLanguages: () => void;
}

const RoundCompleteModal: React.FC<RoundCompleteModalProps> = ({ 
  gameState, 
  onContinue, 
  onReturnToLanguages 
}) => {
  const wordsImproved = Object.entries(gameState.sessionStats.wordsImprovedThisSession);
  const totalImprovement = wordsImproved.reduce((sum, [_, improvement]) => 
    sum + (improvement.after - improvement.before), 0);

  const currentLanguageConfig = gameState.currentLanguage ? 
    languageConfigs[gameState.currentLanguage] : null;

  return (
    <div className={styles.roundCompleteModal}>
      <div className={styles.roundCompleteContent}>
        <h2>Round Complete!</h2>
        
        {currentLanguageConfig && (
          <div className={styles.languageHeader}>
            <h3>{currentLanguageConfig.displayLabel}</h3>
          </div>
        )}
        
        <div className={styles.roundStats}>
          <div className={styles.roundStatsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{gameState.roundCorrect}</div>
              <div className={styles.statLabel}>Correct Answers</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{gameState.roundWrong}</div>
              <div className={styles.statLabel}>Wrong Answers</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{gameState.roundScore}</div>
              <div className={styles.statLabel}>Round Score</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>
                {gameState.roundCorrect + gameState.roundWrong > 0 
                  ? Math.round((gameState.roundCorrect / (gameState.roundCorrect + gameState.roundWrong)) * 100)
                  : 0}%
              </div>
              <div className={styles.statLabel}>Accuracy</div>
            </div>
          </div>
        </div>

        {gameState.sessionStats.wordsLearnedThisSession.length > 0 && (
          <div className={styles.newWordsSection}>
            <h3>New Words Learned This Session</h3>
            <div className={styles.newWordsList}>
              {gameState.sessionStats.wordsLearnedThisSession.slice(-5).map(wordKey => {
                const [primary, input] = wordKey.split('-');
                return (
                  <div key={wordKey} className={styles.newWordItem}>
                    <span className={styles.newWordPrimary}>{primary}</span>
                    <span className={styles.newWordInput}>{input}</span>
                  </div>
                );
              })}
              {gameState.sessionStats.wordsLearnedThisSession.length > 5 && (
                <div className={styles.moreWords}>
                  +{gameState.sessionStats.wordsLearnedThisSession.length - 5} more
                </div>
              )}
            </div>
          </div>
        )}

        {wordsImproved.length > 0 && (
          <div className={styles.improvementSection}>
            <h3>Word Improvements</h3>
            <div className={styles.improvementList}>
              {wordsImproved.slice(0, 8).map(([wordKey, improvement]) => {
                const [primary, input] = wordKey.split('-');
                const improvementAmount = improvement.after - improvement.before;
                return (
                  <div key={wordKey} className={styles.improvementItem}>
                    <span className={styles.improvementWord}>{primary} ({input})</span>
                    <span className={styles.improvementAmount}>
                      +{improvementAmount.toFixed(1)} mastery
                    </span>
                  </div>
                );
              })}
            </div>
            <div className={styles.totalImprovement}>
              Total Improvement: +{totalImprovement.toFixed(1)} mastery points
            </div>
          </div>
        )}

        <div className={styles.roundCompleteButtons}>
          <button className={styles.tryAgainBtn} onClick={onContinue}>
            Try Again (5 more minutes)
          </button>
          <button className={styles.continueBtn} onClick={onReturnToLanguages}>
            Choose New Language
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoundCompleteModal;
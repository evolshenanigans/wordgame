'use client';

import React from 'react';
import { GameState } from '../../types/game';
import { languageConfigs, getWordDatabase } from '../../data/languageDatabases';
import styles from '../../styles/Game.module.css';

interface ProfileModalProps {
  gameState: GameState;
  onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ gameState, onClose }) => {
  if (!gameState.currentLanguage) return null;

  const currentLanguageConfig = languageConfigs[gameState.currentLanguage];
  const currentProgress = gameState.languageProgress[gameState.currentLanguage];
  const wordDatabase = getWordDatabase(gameState.currentLanguage);

  // Get all learned words with their mastery levels
  const learnedWords = Object.entries(currentProgress.wordMastery)
    .map(([key, mastery]) => {
      const [primary, input] = key.split('-');
      const word = wordDatabase.find(w => w.primary === primary && w.input === input);
      if (!word) return null;
      
      const history = currentProgress.wordHistory[key];
      return {
        word,
        mastery,
        accuracy: history ? (history.timesCorrect / (history.timesCorrect + history.timesWrong)) * 100 : 0,
        totalAttempts: history ? history.timesCorrect + history.timesWrong : 0,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b!.mastery - a!.mastery);

  const sessionTime = Date.now() - gameState.sessionStats.sessionStartTime;
  const sessionHours = Math.floor(sessionTime / 3600000);
  const sessionMinutes = Math.floor((sessionTime % 3600000) / 60000);
  const sessionAccuracy = gameState.sessionStats.sessionCorrect + gameState.sessionStats.sessionWrong > 0 
    ? (gameState.sessionStats.sessionCorrect / (gameState.sessionStats.sessionCorrect + gameState.sessionStats.sessionWrong)) * 100 
    : 0;

  const masteredWords = learnedWords.filter(w => w!.mastery >= 5.0).length;
  const learningWords = learnedWords.filter(w => w!.mastery < 5.0).length;

  return (
    <div className={styles.profileModal}>
      <div className={styles.profileContent}>
        <div className={styles.profileHeader}>
          <h2>{currentLanguageConfig.displayLabel} Profile</h2>
          <button className={styles.closeBtn} onClick={onClose}>×</button>
        </div>
        
        <div className={styles.profileStats}>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{learnedWords.length}</div>
              <div className={styles.statLabel}>Words Learned</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{masteredWords}</div>
              <div className={styles.statLabel}>Mastered</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{learningWords}</div>
              <div className={styles.statLabel}>Learning</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{currentProgress.totalScore.toLocaleString()}</div>
              <div className={styles.statLabel}>Total Score</div>
            </div>
          </div>
          
          <div className={styles.sessionStatsSection}>
            <h3>Session Stats</h3>
            <div className={styles.sessionGrid}>
              <div>Time Played: {sessionHours}h {sessionMinutes}m</div>
              <div>Rounds: {gameState.sessionStats.roundsCompleted}</div>
              <div>Session Score: {gameState.sessionStats.totalSessionScore}</div>
              <div>Accuracy: {sessionAccuracy.toFixed(1)}%</div>
              <div>Words Learned: {gameState.sessionStats.wordsLearnedThisSession.length}</div>
              <div>Correct: {gameState.sessionStats.sessionCorrect}</div>
            </div>
          </div>
        </div>

        <div className={styles.wordsList}>
          <h3>Word Mastery ({learnedWords.length} words)</h3>
          <div className={styles.wordsGrid}>
            {learnedWords.map((item, index) => {
              if (!item) return null;
              const masteryPercent = (item.mastery / 5.0) * 100;
              const masteryColor = item.mastery >= 5.0 ? '#4caf50' : 
                                 item.mastery >= 3.0 ? '#ff9800' : '#f44336';
              
              return (
                <div key={index} className={styles.wordCard}>
                  <div className={styles.wordHeader}>
                    <span className={styles.wordPrimary}>{item.word.primary}</span>
                    <span className={styles.wordInput}>{item.word.input}</span>
                  </div>
                  <div className={styles.wordEnglish}>{item.word.english}</div>
                  <div className={styles.wordProgress}>
                    <div className={styles.progressBar}>
                      <div 
                        className={styles.progressFill} 
                        style={{ 
                          width: `${masteryPercent}%`,
                          backgroundColor: masteryColor
                        }}
                      />
                    </div>
                    <div className={styles.wordStats}>
                      <span>Mastery: {item.mastery.toFixed(1)}/5.0</span>
                      {item.totalAttempts > 0 && (
                        <span>Accuracy: {item.accuracy.toFixed(0)}%</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
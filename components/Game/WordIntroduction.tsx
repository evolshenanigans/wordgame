'use client';

import React, { useEffect } from 'react';
import { Word } from '../../types/game';
import styles from '../../styles/Game.module.css';

interface WordIntroductionProps {
  word: Word;
  onComplete: () => void;
}

const WordIntroduction: React.FC<WordIntroductionProps> = ({ word, onComplete }) => {
  useEffect(() => {
    // Focus input when component mounts
    onComplete();
  }, [onComplete]);

  const handleClick = () => {
    // Clicking anywhere refocuses the input
    onComplete();
  };

  return (
    <div className={styles.wordIntroduction} onClick={handleClick}>
      <div className={styles.introContent}>
        <div className={styles.introKanji}>{word.kanji}</div>
        <div className={styles.introRomanji}>{word.romanji}</div>
        <div className={styles.introEnglish}>{word.english}</div>
        <div className={styles.introInstruction}>
          Type "{word.romanji}" to continue
        </div>
        <div className={styles.introInstruction} style={{ fontSize: 14, opacity: 0.7 }}>
          (Click here if input loses focus)
        </div>
      </div>
    </div>
  );
};

export default WordIntroduction;
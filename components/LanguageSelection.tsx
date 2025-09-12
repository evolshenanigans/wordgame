'use client';

import React from 'react';
import { Language, languageConfigs } from '../data/languageDatabases';
import styles from '../styles/Game.module.css';

interface LanguageSelectionProps {
  onLanguageSelect: (language: Language) => void;
}

const LanguageSelection: React.FC<LanguageSelectionProps> = ({ onLanguageSelect }) => {
  return (
    <div className={styles.languageSelection}>
      <div className={styles.languageSelectionContent}>
        <h1>Choose Your Language</h1>
        <p>Select a language to start learning:</p>
        
        <div className={styles.languageGrid}>
          {Object.entries(languageConfigs).map(([key, config]) => (
            <button
              key={key}
              className={styles.languageCard}
              data-language={key}
              onClick={() => onLanguageSelect(key as Language)}
            >
              <div className={styles.languageTitle}>{config.displayLabel}</div>
              <div className={styles.languageDescription}>
                {config.primaryLabel} → {config.inputLabel}
              </div>
            </button>
          ))}
        </div>
        
        <div className={styles.languageFooter}>
          <p>Your progress will be saved separately for each language</p>
        </div>
      </div>
    </div>
  );
};

export default LanguageSelection;
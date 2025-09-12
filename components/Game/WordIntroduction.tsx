'use client';

import React, { useEffect } from 'react';
import { Word } from '../../types/game';
import { Language } from '../../data/languageDatabases';  // Fixed import
import styles from '../../styles/Game.module.css';

interface WordIntroductionProps {
  word: Word;
  language?: Language | null;  // Allow null to match gameState.currentLanguage type
  onComplete: () => void;
}

// Helper function to convert numbered tones to tone marks
const convertNumberedToToneMarks = (numberedPinyin: string): string => {
  if (!numberedPinyin) return '';
  
  const input = numberedPinyin.toLowerCase();
  
  // Check if it ends with a tone number
  const toneMatch = input.match(/^(.+)([1-4])$/);
  if (!toneMatch) return input; // No tone number found
  
  const syllable = toneMatch[1];
  const tone = parseInt(toneMatch[2]) as 1 | 2 | 3 | 4;
  
  // Find the main vowel and apply tone marks
  let result = syllable;
  
  // Apply tone marks based on standard pinyin rules
  const toneMap: Record<1 | 2 | 3 | 4, Record<string, string>> = {
    1: { 'a': 'ā', 'e': 'ē', 'i': 'ī', 'o': 'ō', 'u': 'ū', 'ü': 'ǖ', 'v': 'ǖ' },
    2: { 'a': 'á', 'e': 'é', 'i': 'í', 'o': 'ó', 'u': 'ú', 'ü': 'ǘ', 'v': 'ǘ' },
    3: { 'a': 'ǎ', 'e': 'ě', 'i': 'ǐ', 'o': 'ǒ', 'u': 'ǔ', 'ü': 'ǚ', 'v': 'ǚ' },
    4: { 'a': 'à', 'e': 'è', 'i': 'ì', 'o': 'ò', 'u': 'ù', 'ü': 'ǜ', 'v': 'ǜ' }
  };
  
  // Pinyin tone mark rules (priority order):
  // 1. 'a' or 'e' gets the tone mark
  // 2. In 'ou', 'o' gets the tone mark  
  // 3. Otherwise, the last vowel gets the tone mark
  
  if (result.includes('a')) {
    result = result.replace('a', toneMap[tone]['a'] || 'a');
  } else if (result.includes('e')) {
    result = result.replace('e', toneMap[tone]['e'] || 'e');
  } else if (result.includes('ou')) {
    result = result.replace('o', toneMap[tone]['o'] || 'o');
  } else {
    // Apply to the last vowel
    const vowels = ['o', 'i', 'u', 'ü', 'v'];
    for (let i = vowels.length - 1; i >= 0; i--) {
      const vowel = vowels[i];
      if (result.includes(vowel)) {
        const lastIndex = result.lastIndexOf(vowel);
        result = result.substring(0, lastIndex) + 
                (toneMap[tone][vowel] || vowel) + 
                result.substring(lastIndex + 1);
        break;
      }
    }
  }
  
  return result;
};

const WordIntroduction: React.FC<WordIntroductionProps> = ({ word, language, onComplete }) => {
  const isChineseMode = language === 'chinese';
  const toneMarkPinyin = isChineseMode ? convertNumberedToToneMarks(word.input) : null;
  
  useEffect(() => {
    onComplete();
  }, [onComplete]);

  const handleClick = () => {
    onComplete();
  };

  return (
    <div className={styles.wordIntroduction} onClick={handleClick}>
      <div className={styles.introContent}>
        <div className={styles.introPrimary}>{word.primary}</div>
        
        {/* Enhanced input section for Chinese */}
        {isChineseMode ? (
          <div className={styles.introInput}>
            <div>{word.input}</div>
            {toneMarkPinyin && toneMarkPinyin !== word.input.toLowerCase() && (
              <div style={{ 
                fontSize: '0.8em', 
                color: '#81c784', 
                marginTop: '4px',
                fontStyle: 'italic'
              }}>
                ({toneMarkPinyin})
              </div>
            )}
          </div>
        ) : (
          <div className={styles.introInput}>{word.input}</div>
        )}
        
        <div className={styles.introEnglish}>{word.english}</div>
        <div className={styles.introInstruction}>
          Type "{word.input}" to continue
        </div>
        
        {/* Enhanced hint for Chinese */}
        {isChineseMode && toneMarkPinyin && toneMarkPinyin !== word.input.toLowerCase() && (
          <div className={styles.introInstruction} style={{ 
            fontSize: 12, 
            opacity: 0.6,
            marginTop: '8px',
            lineHeight: 1.3
          }}>
            You can also type: {toneMarkPinyin} (with tone marks)
          </div>
        )}
        
        <div className={styles.introInstruction} style={{ fontSize: 14, opacity: 0.7 }}>
          (Click here if input loses focus)
        </div>
      </div>
    </div>
  );
};

export default WordIntroduction;
'use client';

import React from 'react';
import styles from '../../styles/Game.module.css';

interface PauseOverlayProps {
  onResume: () => void;
  onProfile: () => void;
}

const PauseOverlay: React.FC<PauseOverlayProps> = ({ onResume, onProfile }) => {
  return (
    <div className={styles.pauseOverlay}>
      <div className={styles.gamePausedContent}>
        <h2>Game Paused</h2>
        <p>Take a break and review your progress!</p>
        <div className={styles.pauseButtons}>
          <button className={styles.resumeBtn} onClick={onResume}>
            Resume Game
          </button>
          <button className={styles.profileBtn} onClick={onProfile}>
            View Profile
          </button>
        </div>
        <p style={{ fontSize: 14, opacity: 0.8, marginTop: 20 }}>
          Press SPACE to resume or P to view profile
        </p>
      </div>
    </div>
  );
};

export default PauseOverlay;
'use client';

import React, { forwardRef, useEffect } from 'react';
import styles from '../../styles/Game.module.css';

interface GameCanvasProps {}

const GameCanvas = forwardRef<HTMLCanvasElement, GameCanvasProps>((props, ref) => {
  useEffect(() => {
    const canvas = ref as React.RefObject<HTMLCanvasElement>;
    if (canvas.current) {
      const resizeCanvas = () => {
        if (canvas.current) {
          canvas.current.width = window.innerWidth;
          canvas.current.height = window.innerHeight;
        }
      };

      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      
      return () => window.removeEventListener('resize', resizeCanvas);
    }
  }, [ref]);

  return <canvas ref={ref} className={styles.gameCanvas} />;
});

GameCanvas.displayName = 'GameCanvas';

export default GameCanvas;
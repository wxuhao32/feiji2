
import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { GameEngine } from '../game/engine';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../game/constants';

interface GameCanvasProps {
  onScoreUpdate: (s: number) => void;
  onHealthUpdate: (h: number) => void;
  onWeaponUpdate: (w: number) => void;
  onGameOver: (s: number) => void;
  onHit: () => void;
  isPaused?: boolean;
}

export interface GameCanvasHandle {
  setFiring: (firing: boolean) => void;
}

const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(({ 
  onScoreUpdate, 
  onHealthUpdate, 
  onWeaponUpdate,
  onGameOver,
  onHit,
  isPaused = false
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const isPausedRef = useRef(isPaused);

  // Keep ref in sync for the loop
  useEffect(() => {
    isPausedRef.current = isPaused;
    if (isPaused && engineRef.current) {
      engineRef.current.setFiring(false); // Force stop firing when pausing
    }
  }, [isPaused]);

  useImperativeHandle(ref, () => ({
    setFiring: (firing: boolean) => {
      if (engineRef.current && !isPausedRef.current) {
        engineRef.current.setFiring(firing);
      }
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    if (engineRef.current) {
      engineRef.current.destroy();
    }

    const engine = new GameEngine(ctx, {
      onScoreUpdate,
      onHealthUpdate,
      onWeaponUpdate,
      onGameOver,
      onHit
    });
    
    engineRef.current = engine;

    let lastTime = performance.now();
    let animationFrameId: number;

    const loop = (time: number) => {
      const dt = time - lastTime;
      lastTime = time;

      const currentEngine = engineRef.current;
      if (currentEngine && typeof currentEngine.draw === 'function') {
        if (!isPausedRef.current) {
          currentEngine.update(dt);
        }
        currentEngine.draw();
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
    };
  }, [onScoreUpdate, onHealthUpdate, onWeaponUpdate, onGameOver, onHit]);

  return (
    <canvas 
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="w-full h-full shadow-2xl touch-none bg-sky-900"
    />
  );
});

export default GameCanvas;


import React, { useState, useCallback, useRef } from 'react';
import GameCanvas, { GameCanvasHandle } from './components/GameCanvas';
import HUD from './components/HUD';
import MainMenu from './components/MainMenu';
import GameOver from './components/GameOver';
import PauseMenu from './components/PauseMenu';
import { GameState } from './game/types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(4);
  const [weaponLevel, setWeaponLevel] = useState(1);
  const [isShaking, setIsShaking] = useState(false);
  const canvasRef = useRef<GameCanvasHandle>(null);

  const startGame = useCallback(() => {
    setGameState(GameState.PLAYING);
    setScore(0);
    setHealth(4);
    setWeaponLevel(1);
  }, []);

  const togglePause = useCallback(() => {
    setGameState(prev => prev === GameState.PLAYING ? GameState.PAUSED : GameState.PLAYING);
  }, []);

  const backToMenu = useCallback(() => {
    setGameState(GameState.MENU);
  }, []);

  const triggerShake = useCallback(() => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 300);
  }, []);

  const handleGameOver = useCallback((finalScore: number) => {
    setScore(finalScore);
    setGameState(GameState.GAME_OVER);
  }, []);

  return (
    <div className={`relative w-full h-screen bg-slate-950 flex items-center justify-center overflow-hidden`}>
      <div className={`relative aspect-[9/16] h-full max-w-full ${isShaking ? 'screen-shake' : ''} shadow-[0_0_100px_rgba(0,0,0,0.8)]`}>
        {gameState === GameState.MENU && <MainMenu onStart={startGame} />}
        
        {(gameState === GameState.PLAYING || gameState === GameState.PAUSED) && (
          <>
            <GameCanvas 
              ref={canvasRef}
              onScoreUpdate={setScore} 
              onHealthUpdate={setHealth}
              onWeaponUpdate={setWeaponLevel}
              onGameOver={handleGameOver}
              onHit={triggerShake}
              isPaused={gameState === GameState.PAUSED}
            />
            <HUD 
              score={score} 
              health={health} 
              weaponLevel={weaponLevel} 
              onFireStart={() => canvasRef.current?.setFiring(true)}
              onFireEnd={() => canvasRef.current?.setFiring(false)}
              onPause={togglePause}
              isPaused={gameState === GameState.PAUSED}
            />
            {gameState === GameState.PAUSED && (
              <PauseMenu onResume={togglePause} onQuit={backToMenu} />
            )}
          </>
        )}

        {gameState === GameState.GAME_OVER && (
          <GameOver score={score} onRestart={startGame} onQuit={backToMenu} />
        )}
      </div>
    </div>
  );
};

export default App;

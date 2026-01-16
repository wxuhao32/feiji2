
import React from 'react';

interface GameOverProps {
  score: number;
  onRestart: () => void;
  onQuit: () => void;
}

const GameOver: React.FC<GameOverProps> = ({ score, onRestart, onQuit }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/95 backdrop-blur-2xl z-20 p-8 text-center overflow-hidden">
      {/* 背景扫描线特效 */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
      
      <div className="relative">
        <h2 className="text-6xl font-black text-white mb-2 italic tracking-tighter">任务中断</h2>
        <p className="text-red-500 font-mono text-sm tracking-[0.5em] mb-8">MISSION INTERRUPTED // PILOT EJECTED</p>
      </div>
      
      <div className="w-full max-w-xs h-px bg-gradient-to-r from-transparent via-red-500 to-transparent mb-12" />
      
      <div className="mb-16">
        <p className="text-red-300/60 uppercase tracking-[0.3em] font-bold text-xs mb-2">最终作战评估报告</p>
        <div className="text-7xl font-black text-white font-mono drop-shadow-[0_0_20px_rgba(255,0,0,0.5)]">
          {score.toLocaleString()}
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-[240px]">
        <button 
          onClick={onRestart}
          className="group relative px-12 py-4 border-2 border-white/20 text-white hover:border-white transition-all overflow-hidden"
        >
          <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          <span className="relative font-black text-xl tracking-[0.3em] group-hover:text-red-950 transition-colors">
            重新部署
          </span>
        </button>

        <button 
          onClick={onQuit}
          className="px-12 py-3 text-red-400 hover:text-white transition-colors font-bold tracking-[0.2em] uppercase text-sm"
        >
          退出作战
        </button>
      </div>
      
      <div className="mt-12 flex items-center gap-3">
        <div className="w-2 h-2 bg-red-500 animate-ping rounded-full" />
        <p className="text-red-400 text-[10px] font-bold tracking-[0.2em] uppercase">核心能源重构中...</p>
      </div>
    </div>
  );
};

export default GameOver;

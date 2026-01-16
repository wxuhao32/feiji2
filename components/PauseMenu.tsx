
import React from 'react';

interface PauseMenuProps {
  onResume: () => void;
  onQuit: () => void;
}

const PauseMenu: React.FC<PauseMenuProps> = ({ onResume, onQuit }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md z-30 p-8 text-center">
      <div className="mb-10 relative">
        <div className="absolute -inset-6 bg-cyan-500/10 blur-2xl rounded-full" />
        <h2 className="text-5xl font-black italic tracking-tighter text-white relative uppercase">
          作战<span className="text-cyan-400">暂停</span>
        </h2>
        <div className="h-1 w-full bg-cyan-500/30 mt-2" />
      </div>

      <div className="flex flex-col gap-4 w-full max-w-[200px]">
        <button 
          onClick={onResume}
          className="group relative px-8 py-4 bg-cyan-500 hover:bg-cyan-400 transition-colors skew-x-[-10deg]"
        >
          <span className="relative text-slate-950 font-black text-xl tracking-widest block skew-x-[10deg]">
            继续战斗
          </span>
        </button>

        <button 
          onClick={onQuit}
          className="group relative px-8 py-4 border-2 border-white/20 hover:border-white/60 transition-colors skew-x-[-10deg]"
        >
          <span className="relative text-white font-bold text-lg tracking-widest block skew-x-[10deg]">
            返回主页
          </span>
        </button>
      </div>

      <div className="mt-12 text-[10px] text-slate-500 uppercase tracking-widest font-mono">
        SYSTEM STATUS: STANDBY // ENGINE IDLE
      </div>
    </div>
  );
};

export default PauseMenu;

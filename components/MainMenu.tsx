
import React from 'react';

interface MainMenuProps {
  onStart: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStart }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-xl z-10 p-8 text-center border-x border-slate-800">
      <div className="mb-12 relative">
        <div className="absolute -inset-10 bg-cyan-500/20 blur-3xl rounded-full animate-pulse" />
        <h1 className="text-7xl font-black italic tracking-tighter text-white relative">
          苍穹<span className="text-cyan-400">突击</span>
        </h1>
        <p className="text-cyan-600 font-bold tracking-[0.5em] text-lg mt-4 animate-pulse">
          GENESIS : 创世纪协议
        </p>
      </div>

      <button 
        onClick={onStart}
        className="group relative px-16 py-5 bg-transparent overflow-hidden"
      >
        <div className="absolute inset-0 bg-cyan-500 skew-x-[-15deg] group-hover:bg-cyan-400 transition-colors" />
        <span className="relative text-slate-950 font-black text-3xl tracking-widest group-active:scale-95 block transition-transform">
          开始作战
        </span>
      </button>

      <div className="mt-16 grid grid-cols-2 gap-8 text-slate-400 text-sm uppercase tracking-widest font-bold">
        <div className="flex flex-col items-center">
          <span className="text-cyan-500 mb-1">移动控制</span>
          <span>W A S D / 触屏拖拽</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-cyan-500 mb-1">武器系统</span>
          <span>鼠标左键 / 射击键</span>
        </div>
      </div>

      <div className="absolute bottom-8 flex items-center gap-4 text-[10px] text-slate-600 uppercase tracking-[0.2em] font-mono">
        <span className="w-12 h-px bg-slate-800" />
        SKY STRIKER INDUSTRIES // NEURAL-LINK ESTABLISHED
        <span className="w-12 h-px bg-slate-800" />
      </div>
    </div>
  );
};

export default MainMenu;

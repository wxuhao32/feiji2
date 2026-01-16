
import React from 'react';

interface HUDProps {
  score: number;
  health: number;
  weaponLevel: number;
  onFireStart: () => void;
  onFireEnd: () => void;
  onPause: () => void;
  isPaused: boolean;
}

const HUD: React.FC<HUDProps> = ({ score, health, weaponLevel, onFireStart, onFireEnd, onPause, isPaused }) => {
  return (
    <div className={`absolute inset-0 pointer-events-none p-6 flex flex-col justify-between select-none transition-opacity duration-300 ${isPaused ? 'opacity-30' : 'opacity-100'}`}>
      <div className="flex justify-between items-start">
        <div className="relative">
          <div className="text-[10px] uppercase opacity-60 tracking-[0.3em] font-bold text-cyan-400">战术积分</div>
          <div className="text-4xl font-black font-mono tracking-tighter text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]">
            {score.toLocaleString().padStart(8, '0')}
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onPause();
            }}
            className="pointer-events-auto p-2 bg-slate-900/50 border border-white/10 rounded hover:bg-slate-800 transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          </button>
          <div className="text-right">
            <div className="text-[10px] uppercase opacity-60 tracking-[0.3em] font-bold text-pink-500">武器授权等级</div>
            <div className="text-2xl font-black text-pink-500 italic">
              LVL <span className="text-4xl">{weaponLevel}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-end mb-6">
        <div className="max-w-[200px] flex-1">
          <div className="flex justify-between items-end mb-2">
            <div className="text-[10px] uppercase opacity-70 tracking-widest font-bold text-white">机体装甲强度</div>
            <div className="text-xs font-mono text-cyan-400">{health * 25}%</div>
          </div>
          <div className="flex gap-1.5 h-3">
            {[...Array(4)].map((_, i) => (
              <div 
                key={i} 
                className={`flex-1 skew-x-[-20deg] border border-cyan-500/30 transition-all duration-500 ${
                  i < health 
                  ? 'bg-gradient-to-t from-cyan-600 to-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.5)]' 
                  : 'bg-slate-900/50'
                }`}
              />
            ))}
          </div>
        </div>

        {!isPaused && (
          <div 
            className="pointer-events-auto w-24 h-24 rounded-full border-4 border-cyan-500/30 bg-cyan-500/10 active:bg-cyan-500/40 active:scale-90 transition-all flex items-center justify-center group"
            onTouchStart={onFireStart}
            onTouchEnd={onFireEnd}
            onMouseDown={onFireStart}
            onMouseUp={onFireEnd}
          >
            <div className="w-16 h-16 rounded-full border-2 border-cyan-400/50 flex items-center justify-center font-black text-cyan-400 text-sm tracking-tighter italic">
              FIRE
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HUD;

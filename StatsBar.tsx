
import React, { useState } from 'react';
import { User } from '../types';
import { soundManager } from '../utils/SoundManager';

interface StatsBarProps {
  user: User;
  global: { totalWood: number; totalIron: number; taxGoalWood: number; taxGoalIron: number };
}

const StatsBar: React.FC<StatsBarProps> = ({ user, global }) => {
  const { resources: stats } = user;
  const woodPerc = Math.min(100, (global.totalWood / global.taxGoalWood) * 100);
  const ironPerc = Math.min(100, (global.totalIron / global.taxGoalIron) * 100);
  
  const [isMuted, setIsMuted] = useState(soundManager.isMuted());

  const handleToggleSound = () => {
    const newState = soundManager.toggleMute();
    setIsMuted(newState);
  };

  return (
    <div className="relative z-40 w-full px-4 py-3 flex flex-col gap-2 bg-slate-900 border-b border-slate-800 shadow-md">
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          
          {/* STREAK */}
          <div className="flex flex-col items-center">
             <div className="flex items-center gap-1">
                <i className="fa-solid fa-fire text-orange-500 text-sm"></i>
                <span className="font-bold text-white text-xs tabular-nums">{user.streak}</span>
             </div>
          </div>

          <div className="w-px h-4 bg-slate-700"></div>
          
          {/* GOLD */}
          <div className="flex flex-col items-center">
             <div className="flex items-center gap-1">
                <i className="fa-solid fa-coins text-amber-400 text-sm"></i>
                <span className="font-bold text-white text-xs tabular-nums">{stats.gold}</span>
             </div>
          </div>
        </div>

        {/* Center Title */}
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-amber-500 font-arabic">عرش الريان</span>
        </div>

        {/* User & Sound Toggle */}
        <div className="flex items-center gap-3">
            <button 
                onClick={handleToggleSound}
                className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
                <i className={`fa-solid ${isMuted ? 'fa-volume-xmark' : 'fa-volume-high'} text-xs`}></i>
            </button>
            
            <div className="w-8 h-8 rounded-full border border-amber-500/50 overflow-hidden bg-slate-800">
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            </div>
        </div>
      </div>

      {/* Daily Tax Bars */}
      <div className="grid grid-cols-2 gap-2 mt-1">
        <div className="space-y-1">
          <div className="flex justify-between text-[8px] font-bold text-slate-500 uppercase">
            <span>Wood</span>
            <span className={woodPerc >= 100 ? 'text-green-500' : ''}>{global.totalWood}/{global.taxGoalWood}</span>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${woodPerc >= 100 ? 'bg-green-500' : 'bg-amber-700'}`} 
              style={{ width: `${woodPerc}%` }}
            ></div>
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[8px] font-bold text-slate-500 uppercase">
            <span>Iron</span>
            <span className={ironPerc >= 100 ? 'text-green-500' : ''}>{global.totalIron}/{global.taxGoalIron}</span>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${ironPerc >= 100 ? 'bg-green-500' : 'bg-slate-500'}`} 
              style={{ width: `${ironPerc}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsBar;

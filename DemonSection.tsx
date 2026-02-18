
import React, { useEffect, useState } from 'react';
import { Demon } from '../types';

interface DemonSectionProps {
  demon: Demon | null;
}

const DemonSection: React.FC<DemonSectionProps> = ({ demon }) => {
  const [timeLeftStr, setTimeLeftStr] = useState('');

  useEffect(() => {
    if (!demon) return;

    const timer = setInterval(() => {
        const now = Date.now();
        
        if (demon.isDead) {
            // Respawn countdown
            const diff = demon.respawnsAt - now;
            if (diff <= 0) {
                setTimeLeftStr('يظهر الآن!');
            } else {
                const m = Math.floor(diff / (1000 * 60));
                const s = Math.floor((diff % (1000 * 60)) / 1000);
                setTimeLeftStr(`يعود خلال: ${m}د ${s}ث`);
            }
        } else {
            // Attack Cycle (Visual only, logic in App.tsx)
            // Just shows it's active
            setTimeLeftStr('🔥 يهاجم القلعة!');
        }
    }, 1000);

    return () => clearInterval(timer);
  }, [demon]);

  if (!demon) return null;

  if (demon.isDead) {
      return (
         <div className="w-full bg-green-900/20 border border-green-500/30 rounded-2xl p-3 text-center animate-in fade-in">
             <p className="text-green-400 font-bold text-sm">تم دحر الشيطان! 🏆</p>
             <p className="text-slate-400 text-xs mt-1">{timeLeftStr}</p>
         </div>
      );
  }

  return (
    <div className="w-full bg-red-950/30 border border-red-500/50 rounded-2xl p-4 relative overflow-hidden shadow-[0_0_20px_rgba(220,38,38,0.2)] animate-pulse">
        <div className="flex items-center justify-between mb-2">
            <h3 className="text-red-500 font-black text-xl font-royal flex items-center gap-2">
                <i className="fa-solid fa-dragon"></i>
                {demon.name} (Lvl {demon.level})
            </h3>
            <span className="text-xs bg-red-900 text-red-200 px-2 py-1 rounded border border-red-500 font-mono">
                 {timeLeftStr}
            </span>
        </div>
        
        <div className="w-full bg-slate-900 h-4 rounded-full border border-red-900 overflow-hidden mb-2">
            <div 
                className="h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-300" 
                style={{ width: `${(demon.hp / demon.maxHp) * 100}%` }}
            ></div>
        </div>
        
        <div className="flex justify-between text-[10px] text-red-300 font-bold">
            <span>HP: {demon.hp}/{demon.maxHp}</span>
            <span>المكافأة: {demon.rewardGold} ذهب</span>
        </div>
        <p className="text-[9px] text-red-400 text-center mt-2">
            * أنجز المهام لضرب الشيطان وحماية القلعة!
        </p>
    </div>
  );
};

export default DemonSection;

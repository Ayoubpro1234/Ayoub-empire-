
import React from 'react';

const REWARDS = [
  { day: 1, reward: '50 💰', label: 'بداية' },
  { day: 2, reward: '100 🪵', label: 'مثابر' },
  { day: 3, reward: '100 ⛓️', label: 'قوي' },
  { day: 4, reward: 'Mystery 🎁', label: 'غامض' },
  { day: 5, reward: '200 💰', label: 'ثري' },
  { day: 6, reward: '300 🪵', label: 'بناء' },
  { day: 7, reward: '500 💰', label: 'أسطورة' },
];

interface StreakRewardsProps {
  currentStreak: number;
  claimedRewards: number[];
  onClaim: (day: number, reward: string) => void;
}

const StreakRewards: React.FC<StreakRewardsProps> = ({ currentStreak, claimedRewards, onClaim }) => {
  // CRITICAL: Return NULL if reward for current streak is already in claimed array
  if (claimedRewards.includes(currentStreak)) {
      return null;
  }

  // Find the reward for current streak
  const todayReward = REWARDS.find(r => r.day === currentStreak);

  // If streak is higher than defined rewards, fallback to generic
  const displayReward = todayReward || { day: currentStreak, reward: '50 💰', label: 'يومي' };

  return (
    <div className="fixed bottom-[90px] left-0 right-0 z-30 px-4 animate-in slide-in-from-bottom-10 fade-in duration-700 pointer-events-none">
      <div className="max-w-lg mx-auto pointer-events-auto">
          <div className="bg-slate-900/95 backdrop-blur-md border border-amber-500/50 rounded-2xl p-4 shadow-[0_0_30px_rgba(245,158,11,0.3)] relative overflow-hidden text-center">
            
            {/* Shine effect */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-80 animate-pulse"></div>
            
            <h3 className="text-white font-bold font-arabic mb-1 text-lg">مكافأة يومية متاحة!</h3>
            <p className="text-slate-400 text-xs mb-4">لقد حافظت على الستريك لمدة {currentStreak} يوم</p>

            <div className="flex items-center justify-center gap-4 mb-4">
                 <div className="text-4xl animate-bounce">🎁</div>
                 <div className="text-right">
                     <div className="text-2xl font-black text-amber-500">{displayReward.reward}</div>
                     <div className="text-xs text-slate-500 font-bold uppercase">{displayReward.label}</div>
                 </div>
            </div>

            <button 
                onClick={() => onClaim(currentStreak, displayReward.reward)}
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-xl shadow-lg active:scale-95 transition-all"
            >
                استلام المكافأة
            </button>

          </div>
      </div>
    </div>
  );
};

export default StreakRewards;

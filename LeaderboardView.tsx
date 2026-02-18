
import React from 'react';
import { User, Competitor } from '../types';

interface LeaderboardViewProps {
  user: User;
  competitors: Competitor[];
}

const LeaderboardView: React.FC<LeaderboardViewProps> = ({ user, competitors }) => {
  // Competitors are already sorted and fetched from Firestore in App.tsx
  // No fake data injection here.

  const getRankEmoji = (index: number) => {
      switch(index) {
          case 0: return '🥇';
          case 1: return '🥈';
          case 2: return '🥉';
          default: return `${index + 1}`;
      }
  };

  const timeLeft = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const diff = tomorrow.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    return `${hours} ساعة`;
  };

  if (competitors.length === 0) {
      return (
          <div className="p-10 pt-32 text-center">
              <h2 className="text-white font-bold mb-2">لوحة المتصدرين</h2>
              <p className="text-slate-500 text-sm">لا يوجد منافسين حتى الآن. كن الأول!</p>
          </div>
      );
  }

  return (
    <div className="p-4 pt-10 pb-32 animate-in fade-in slide-in-from-bottom-6 min-h-full">
      
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black text-amber-500 font-arabic gold-text-glow">سباق الإمبراطور</h2>
        <div className="flex items-center justify-center gap-2 mt-2">
            <span className="text-slate-400 text-xs">نهاية الجولة خلال:</span>
            <span className="text-white text-xs font-bold bg-slate-800 px-2 py-0.5 rounded">{timeLeft()}</span>
        </div>
        <p className="text-slate-500 text-[10px] mt-2 max-w-xs mx-auto bg-slate-900 p-2 rounded-lg border border-slate-800">
            أعلى لاعب نقاطاً (XP) اليوم سيتم تتويجه إمبراطوراً غداً!
        </p>
      </div>

      {/* List */}
      <div className="space-y-3">
          {competitors.map((player, index) => {
              const isFirst = index === 0;
              const isMe = player.id === user.id;

              return (
                  <div 
                    key={player.id}
                    className={`
                        relative flex items-center p-3 rounded-2xl border transition-all
                        ${isFirst ? 'bg-gradient-to-r from-amber-900/40 to-slate-900 border-amber-500/50 shadow-lg scale-105 my-4' : 'bg-slate-900 border-slate-800'}
                        ${isMe ? 'border-l-4 border-l-blue-500' : ''}
                    `}
                  >
                      {/* Rank Number/Emoji */}
                      <div className={`w-10 h-10 flex items-center justify-center font-bold text-xl ${isFirst ? 'text-4xl' : 'text-slate-500'}`}>
                          {getRankEmoji(index)}
                      </div>

                      {/* Avatar */}
                      <div className="relative mx-3">
                          <div className={`w-12 h-12 rounded-full overflow-hidden border-2 ${isFirst ? 'border-amber-500' : 'border-slate-700'}`}>
                              <img src={player.avatar} alt={player.name} className="w-full h-full object-cover" />
                          </div>
                          {isFirst && (
                              <div className="absolute -top-3 -right-2 text-2xl rotate-12">👑</div>
                          )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 text-right">
                          <h3 className={`font-bold font-arabic ${isFirst ? 'text-amber-400' : 'text-white'}`}>
                              {player.name} {isMe && <span className="text-[9px] bg-blue-600 px-1.5 rounded text-white mr-1">أنت</span>}
                          </h3>
                          <span className="text-[10px] text-slate-500 font-bold">{player.rank}</span>
                      </div>

                      {/* Score */}
                      <div className="text-left pl-2">
                          <span className={`block font-black text-lg ${isFirst ? 'text-amber-500' : 'text-slate-300'}`}>
                              {player.score}
                          </span>
                          <span className="text-[8px] text-slate-600 uppercase">XP Today</span>
                      </div>
                  </div>
              );
          })}
      </div>

    </div>
  );
};

export default LeaderboardView;

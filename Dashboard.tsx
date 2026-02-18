
import React, { useState, useEffect } from 'react';
import { User, EmperorDoc, CastleStatus, Demon } from '../types';
import WeeklyChart from './WeeklyChart';
import CastleView from './CastleView';
import DemonSection from './DemonSection';

interface DashboardProps {
  user: User;
  setUser: (u: User) => void;
  currentEmperor: EmperorDoc | null;
  rankings: any[];
  castleStatus: CastleStatus;
  demon: Demon | null;
}

const Dashboard: React.FC<DashboardProps> = ({ user, setUser, currentEmperor, castleStatus, demon }) => {
  const [empTimeLeft, setEmpTimeLeft] = useState('');

  // Emperor Timer
  useEffect(() => {
    const timer = setInterval(() => {
        const now = Date.now();
        if (currentEmperor) {
            const diff = currentEmperor.endsAt - now;
            if (diff <= 0) {
                setEmpTimeLeft('جاري الانتخاب...');
            } else {
                const h = Math.floor(diff / (1000 * 60 * 60));
                const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                setEmpTimeLeft(`${h}س ${m}د`);
            }
        }
    }, 1000);
    return () => clearInterval(timer);
  }, [currentEmperor]);

  return (
    <div className="relative flex flex-col items-center w-full min-h-[85vh] overflow-x-hidden pb-10 bg-slate-950">
      
      <div className="relative w-full max-w-lg px-6 flex flex-col items-center z-10 pt-4 gap-6">

        {/* --- EMPEROR OF THE DAY --- */}
        {currentEmperor ? (
             <div className="w-full bg-gradient-to-r from-amber-900/40 to-slate-900 border border-amber-500/30 rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden shadow-[0_0_30px_rgba(245,158,11,0.15)] animate-in slide-in-from-top-4">
                 <div className="relative">
                     <div className="w-16 h-16 rounded-full border-2 border-amber-500 overflow-hidden shadow-lg">
                         <img src={currentEmperor.avatar} alt="Emperor" className="w-full h-full object-cover" />
                     </div>
                     <div className="absolute -top-3 -right-2 text-2xl animate-bounce">👑</div>
                 </div>
                 <div className="flex-1">
                     <div className="flex items-center justify-between mb-1">
                         <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">إمبراطور اليوم</span>
                         <span className="text-[10px] text-slate-400 font-mono bg-slate-950 px-2 rounded border border-slate-800">
                             ⏱ {empTimeLeft}
                         </span>
                     </div>
                     <h3 className="text-white font-bold font-arabic text-lg">{currentEmperor.name}</h3>
                     <p className="text-[10px] text-slate-400">
                         XP اليومي: <span className="text-amber-400 font-bold">{currentEmperor.xpToday}</span>
                     </p>
                 </div>
             </div>
        ) : (
            <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center">
                <p className="text-slate-500 text-xs">جاري انتخاب الإمبراطور...</p>
            </div>
        )}

        {/* --- DEMON BOSS --- */}
        <DemonSection demon={demon} />
        
        {/* --- CASTLE STATUS --- */}
        <CastleView 
            user={user} 
            setUser={setUser}
            castleStatus={castleStatus} 
        />
        
        {/* --- PLAYER CARD --- */}
        <div className={`w-full border rounded-3xl p-6 shadow-lg relative overflow-hidden bg-slate-900 border-slate-800`}>
            <div className="flex items-center gap-5 relative z-10">
                <div className="relative w-20 h-20 shrink-0">
                    <div className="w-full h-full rounded-full overflow-hidden border-2 border-slate-700">
                        <img src={user.avatar} className="w-full h-full object-cover" alt={user.name} />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-amber-600 text-white text-[10px] font-bold px-2 rounded-full border border-slate-900">
                        {user.rank}
                    </div>
                </div>
                <div className="flex-1 text-right">
                    <h2 className="text-2xl font-bold text-white font-arabic">{user.name}</h2>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                        <span>XP الكلي: <span className="text-white font-bold">{user.resources.vp}</span></span>
                    </div>
                </div>
            </div>
            <div className="mt-4 bg-slate-950/50 rounded-xl p-3 flex items-center justify-between border border-slate-700/50">
                <span className="text-xs text-slate-400 font-bold px-2">نقاط اليوم (للتصنيف)</span>
                <span className="text-lg font-black text-amber-500 px-2">{user.dailyScore || 0} XP</span>
            </div>
        </div>

        {/* --- WEEKLY CHART --- */}
        <WeeklyChart user={user} />

      </div>
    </div>
  );
};

export default Dashboard;

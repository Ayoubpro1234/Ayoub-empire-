
import React, { useState } from 'react';
import { User, Rank } from '../types';

const ThroneRoom: React.FC<{ user: User; rankings: any[] }> = ({ user, rankings }) => {
  const [showRankMissions, setShowRankMissions] = useState(false);
  const isEmperor = user.rank === Rank.EMPEROR;
  
  const getRankQuotas = (rank: Rank) => {
    switch (rank) {
      case Rank.SOLDIER: return { wood: 100, iron: 50, title: 'واجب الجندي' };
      case Rank.COMMANDER: return { wood: 300, iron: 150, title: 'واجب القائد' };
      case Rank.LEADER: return { wood: 1000, iron: 500, title: 'واجب الزعيم' };
      case Rank.EMPEROR: return { wood: 5000, iron: 3000, title: 'خزينة الإمبراطورية' };
      default: return { wood: 100, iron: 50, title: 'الواجب اليومي' };
    }
  };

  const quotas = getRankQuotas(user.rank);
  const woodProgress = Math.min(100, (user.resources.wood / quotas.wood) * 100);
  const ironProgress = Math.min(100, (user.resources.iron / quotas.iron) * 100);
  const isQuotaComplete = woodProgress >= 100 && ironProgress >= 100;

  // Fake Weekly Data for Dashboard
  const weeklyData = [
      { day: 'S', val: 40 }, { day: 'M', val: 60 }, { day: 'T', val: 30 }, 
      { day: 'W', val: 80 }, { day: 'T', val: 50 }, { day: 'F', val: 90 }, { day: 'S', val: 20 }
  ];

  return (
    <div className="relative flex flex-col items-center w-full min-h-[85vh] overflow-x-hidden pb-10 bg-slate-950">
      
      <div className="relative w-full max-w-lg px-6 flex flex-col items-center z-10 pt-8 gap-6">
        
        {/* PLAYER CARD */}
        <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg relative overflow-hidden group">
            <div className="flex items-center gap-5 relative z-10">
                {/* Avatar with Level Ring */}
                <div className="relative w-20 h-20 shrink-0">
                    <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path className="text-slate-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="2" />
                        <path className="text-amber-500" strokeDasharray={`${(user.resources.castleLevel / 20) * 100}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <div className="absolute inset-1 rounded-full overflow-hidden border-2 border-slate-900">
                        <img src={user.avatar} className="w-full h-full object-cover" alt={user.name} />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-amber-600 text-white text-[10px] font-bold px-2 rounded-full border border-slate-900">
                        LVL {user.resources.castleLevel}
                    </div>
                </div>

                {/* Info */}
                <div className="flex-1 text-right">
                    <h2 className="text-2xl font-bold text-white font-arabic">{user.name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded bg-slate-800 text-slate-300`}>
                           {user.rank}
                        </span>
                        {user.tribe && (
                            <span className="text-[10px] font-bold px-2 py-1 rounded bg-blue-900/20 text-blue-300">
                                {user.tribe}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* ACTION BUTTON - OPEN MISSIONS */}
            <button 
                onClick={() => setShowRankMissions(true)}
                className="w-full mt-4 bg-slate-800/50 border border-slate-700 rounded-xl py-3 flex items-center justify-between px-4 hover:bg-slate-800 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <i className="fa-solid fa-scroll text-amber-500"></i>
                    <span className="text-xs text-slate-300 font-bold">عرض مهام الرتبة</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isQuotaComplete ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {isQuotaComplete ? 'مكتمل' : 'قيد التنفيذ'}
                    </span>
                </div>
            </button>
        </div>

        {/* --- PROGRESS DASHBOARD --- */}
        <div className="w-full bg-slate-900 rounded-3xl p-5 border border-slate-800">
            <h3 className="text-white font-bold font-arabic mb-4 flex items-center gap-2 text-sm">
                <i className="fa-solid fa-chart-bar text-slate-500"></i>
                <span>سجل النشاط الأسبوعي</span>
            </h3>
            
            <div className="flex items-end justify-between h-20 gap-2">
                {weeklyData.map((d, i) => (
                    <div key={i} className="flex flex-col items-center flex-1 gap-1">
                        <div className="w-full bg-slate-800 rounded-sm relative flex items-end h-16 overflow-hidden">
                            <div 
                                className="w-full bg-amber-600"
                                style={{ height: `${d.val}%` }}
                            ></div>
                        </div>
                        <span className="text-[9px] text-slate-500 font-bold">{d.day}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* --- THRONE VISUAL (CROWN) --- */}
        <div className="relative w-full flex-1 flex flex-col items-center justify-center min-h-[250px] opacity-90 mt-4">
          <div className="relative flex flex-col items-center justify-center animate-float">
             {/* Main Symbol of Power: CROWN */}
             <i className={`fa-solid fa-crown text-[10rem] ${isEmperor ? 'text-amber-500 drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]' : 'text-slate-800'}`}></i>
             
             {/* User Avatar - Positioned as the jewel of the crown */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[20%] mt-8 w-16 h-16 rounded-full border-4 border-slate-900 overflow-hidden shadow-2xl z-10 bg-slate-800">
                 <img src={user.avatar} className="w-full h-full object-cover" alt="Ruler" />
             </div>
          </div>
          <p className="mt-8 text-xs text-amber-500/50 font-bold uppercase tracking-[0.3em]">Throne of Al-Rayyan</p>
        </div>

      </div>

      {/* --- RANK MISSION MODAL --- */}
      {showRankMissions && (
          <div className="fixed inset-0 z-[100] bg-slate-950/95 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm relative shadow-2xl">
                  <button 
                    onClick={() => setShowRankMissions(false)}
                    className="absolute top-4 left-4 text-slate-500 hover:text-white"
                  >
                      <i className="fa-solid fa-xmark"></i>
                  </button>

                  <h3 className="text-xl font-bold text-white text-center mb-1 font-arabic">{quotas.title}</h3>
                  <p className="text-center text-slate-500 text-xs mb-6">اجمع هذه الموارد لتثبت استحقاقك لرتبة {user.rank}</p>

                  <div className="space-y-6">
                      <div>
                          <div className="flex justify-between text-sm font-bold text-slate-300 mb-1">
                              <span><i className="fa-solid fa-tree text-amber-700 mr-2"></i>خشب</span>
                              <span className={user.resources.wood >= quotas.wood ? "text-green-500" : "text-amber-500"}>
                                  {user.resources.wood} / {quotas.wood}
                              </span>
                          </div>
                          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-700 transition-all duration-500" style={{ width: `${woodProgress}%` }}></div>
                          </div>
                      </div>

                      <div>
                          <div className="flex justify-between text-sm font-bold text-slate-300 mb-1">
                              <span><i className="fa-solid fa-cube text-slate-400 mr-2"></i>حديد</span>
                              <span className={user.resources.iron >= quotas.iron ? "text-green-500" : "text-slate-400"}>
                                  {user.resources.iron} / {quotas.iron}
                              </span>
                          </div>
                          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-slate-500 transition-all duration-500" style={{ width: `${ironProgress}%` }}></div>
                          </div>
                      </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-slate-800 text-center">
                      {isQuotaComplete ? (
                          <div className="text-green-500 font-bold text-sm">
                              <i className="fa-solid fa-check-circle mr-1"></i> اكتملت المتطلبات!
                          </div>
                      ) : (
                          <div className="text-slate-500 text-xs">
                              أكمل المهام اليومية لجمع هذه الموارد.
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default ThroneRoom;

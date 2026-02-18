
import React, { useState } from 'react';
import { EmpireGlobalState, Rank, User } from '../types';

interface AdminDashboardProps {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  isAdmin: boolean;
  empire: EmpireGlobalState;
  setEmpire: React.Dispatch<React.SetStateAction<EmpireGlobalState>>;
  onOpenDrawer: () => void;
  onTriggerJudgment: () => void;
  onForceElection?: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
    user, setUser, isAdmin, empire, setEmpire, 
    onOpenDrawer, onTriggerJudgment, onForceElection 
}) => {
  const [newWoodGoal, setNewWoodGoal] = useState(empire.stats.taxGoalWood);
  const [newIronGoal, setNewIronGoal] = useState(empire.stats.taxGoalIron);

  const isEmperor = user.rank === Rank.EMPEROR;
  // Access: Admin OR Emperor
  const canAccess = isEmperor || isAdmin;

  if (!canAccess) {
      return (
          <div className="p-6 pt-32 h-full flex flex-col items-center text-center animate-in fade-in">
              <div className="w-32 h-32 bg-slate-900 rounded-full flex items-center justify-center text-6xl text-slate-700 mb-6 border-4 border-slate-800 relative overflow-hidden">
                  <i className="fa-solid fa-lock z-10"></i>
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
              </div>
              <h2 className="text-2xl font-bold text-white font-arabic mb-3">منطقة محظورة</h2>
              <p className="text-slate-400 text-sm max-w-xs mx-auto mb-8 leading-relaxed font-arabic">
                  فقط الإمبراطور أو المسؤولين يمكنهم الوصول إلى هذه القيادة.
              </p>
              <div className="px-6 py-3 bg-red-900/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold flex items-center gap-2">
                  <i className="fa-solid fa-ban"></i>
                  <span>رتبتك الحالية: {user.rank}</span>
              </div>
          </div>
      );
  }

  // --- ACTIONS ---

  const handleUpdateGoals = () => {
    setEmpire(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        taxGoalWood: newWoodGoal,
        taxGoalIron: newIronGoal
      }
    }));
    alert("صدر الأمر الملكي! تم تحديث أهداف اليوم للكتيبة.");
  };

  const handleCollectTaxes = () => {
      if (user.tributeCollected) {
          alert("لقد جمعت الضرائب اليوم بالفعل!");
          return;
      }
      
      const taxGold = 500;
      const taxWood = 200;
      
      const updatedUser = {
          ...user,
          resources: {
              ...user.resources,
              gold: user.resources.gold + taxGold,
              wood: user.resources.wood + taxWood,
          },
          tributeCollected: true
      };
      
      setUser(updatedUser);
      alert(`💰 تم جمع الجزية من الرعية!\n+${taxGold} ذهب\n+${taxWood} خشب`);
  };

  const handleEndDay = () => {
      if(window.confirm("هل أنت متأكد من إنهاء اليوم الآن؟ سيتم الحكم على القلعة (حياة أو موت) بناءً على الموارد الحالية.")) {
          onTriggerJudgment();
      }
  };

  return (
    <div className="p-6 pt-12 animate-in fade-in slide-in-from-top-6 pb-32">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-royal text-amber-500 gold-text-glow">غرفة القيادة</h2>
        <p className="text-slate-400 font-arabic mt-2">
            {isAdmin ? 'لوحة تحكم المشرف العام' : 'أوامر الإمبراطور اليومية'}
        </p>
      </div>

      <div className="bg-slate-900/60 border-2 border-amber-500/20 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-xl space-y-8">
        
        {/* --- ADMIN ONLY CONTROLS --- */}
        {isAdmin && (
            <div className="bg-red-950/30 border border-red-500/30 rounded-2xl p-5 mb-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                <h3 className="text-red-400 font-bold mb-4 flex items-center gap-2 relative z-10">
                    <i className="fa-solid fa-user-secret"></i>
                    <span>أدوات المشرف (Super Admin)</span>
                </h3>
                
                <div className="space-y-3 relative z-10">
                    <button 
                        onClick={onForceElection}
                        className="w-full py-3 bg-red-900/50 hover:bg-red-800 border border-red-500/50 rounded-xl text-white font-bold text-sm transition-all"
                    >
                        ⚡ فرض تحديث الإمبراطور (Force Election)
                    </button>
                    <p className="text-[10px] text-red-300/60">
                        سيقوم هذا الزر بإعادة حساب المتصدر من يوم أمس وتعيينه إمبراطوراً فوراً.
                    </p>
                </div>
            </div>
        )}

        {/* TRIBUTE COLLECTION */}
        <div>
            <h3 className="text-xl font-arabic text-amber-100 mb-4 text-center border-b border-amber-500/10 pb-4">جباية الضرائب</h3>
            <button 
                onClick={handleCollectTaxes}
                disabled={!!user.tributeCollected}
                className={`w-full py-5 rounded-2xl flex items-center justify-between px-6 transition-all group ${
                    user.tributeCollected 
                    ? 'bg-slate-800 border border-slate-700 opacity-60 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-amber-600 to-amber-800 border border-amber-500/50 shadow-lg hover:scale-[1.02] active:scale-95'
                }`}
            >
                <div className="text-right">
                    <span className={`block text-lg font-arabic font-bold ${user.tributeCollected ? 'text-slate-400' : 'text-white'}`}>
                        {user.tributeCollected ? 'تم جمع الجزية اليوم' : 'جمع الجزية اليومية'}
                    </span>
                    {!user.tributeCollected && <span className="text-[10px] text-amber-200">من جميع القبائل والجنود</span>}
                </div>
                <span className="text-3xl">{user.tributeCollected ? '✅' : '💰'}</span>
            </button>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-xl font-arabic text-amber-100 mb-6 text-center border-b border-amber-500/10 pb-4">إجراءات القيادة</h3>
          <div className="flex flex-col gap-4">
            <button 
                onClick={onOpenDrawer}
                className="w-full py-5 bg-slate-800 border border-amber-500/30 rounded-2xl flex items-center justify-between px-6 hover:bg-slate-700 active:scale-95 transition-all group"
            >
                <span className="text-lg font-arabic font-bold text-amber-500 group-hover:text-amber-400">إرسال إشعار ملكي</span>
                <span className="text-3xl">📣</span>
            </button>

            {/* Life or Death Trigger */}
            <button 
                onClick={handleEndDay}
                className="w-full py-5 bg-gradient-to-r from-red-900 to-red-950 border border-red-500/50 rounded-2xl flex items-center justify-between px-6 hover:from-red-800 hover:to-red-900 active:scale-95 transition-all group shadow-[0_0_20px_rgba(220,38,38,0.2)]"
            >
                <div className="text-right">
                    <span className="block text-lg font-arabic font-bold text-red-400 group-hover:text-red-300">إنهاء اليوم (الحكم النهائي)</span>
                    <span className="text-[9px] text-red-500/60">سيتم تدمير القلعة وتصفير النقاط إذا لم تكتمل الضريبة</span>
                </div>
                <span className="text-3xl animate-pulse">⏳</span>
            </button>
          </div>
        </div>

        {/* Tax Goals */}
        <div>
          <h3 className="text-xl font-arabic text-amber-100 mb-8 text-center border-b border-amber-500/10 pb-4">تحديد المطلوب (Tribute)</h3>
          
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-sm font-arabic text-slate-400 flex justify-between px-2">
                <span>هدف الخشب (Wood) 🪵</span>
                <span className="text-amber-500 font-bold">{newWoodGoal}</span>
              </label>
              <input 
                type="range" 
                min="100" 
                max="5000" 
                step="50"
                value={newWoodGoal}
                onChange={(e) => setNewWoodGoal(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-arabic text-slate-400 flex justify-between px-2">
                <span>هدف الحديد (Iron) ⛓️</span>
                <span className="text-slate-300 font-bold">{newIronGoal}</span>
              </label>
              <input 
                type="range" 
                min="50" 
                max="3000" 
                step="25"
                value={newIronGoal}
                onChange={(e) => setNewIronGoal(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-slate-400"
              />
            </div>

            <div className="pt-6">
              <button 
                onClick={handleUpdateGoals}
                className="w-full py-4 bg-gradient-to-r from-amber-600 to-amber-700 rounded-2xl font-royal text-white text-xl shadow-2xl active:scale-95 transition-all border border-amber-400/30"
              >
                إصدار الأمر الملكي ⚔️
              </button>
              <p className="text-[10px] text-slate-500 font-arabic mt-4 text-center">
                * ملاحظة: رفع الأهداف يزيد من خطر انهيار القلعة ولكن يضاعف نقاط الخبرة للجميع.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

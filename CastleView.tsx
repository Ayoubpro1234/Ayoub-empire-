
import React from 'react';
import { User, CastleStatus } from '../types';
import { db, isConfigured } from '../firebaseConfig';
import { doc, runTransaction } from 'firebase/firestore';

interface CastleViewProps {
  user: User;
  setUser: (u: User) => void;
  castleStatus: CastleStatus;
}

const CastleView: React.FC<CastleViewProps> = ({ user, setUser, castleStatus }) => {
  const hp = castleStatus.hp;
  const castleLevel = user.resources.castleLevel || 1;

  // UPGRADE COSTS
  const upgradeCostWood = castleLevel * 150;
  const upgradeCostIron = castleLevel * 100;
  const upgradeCostGold = castleLevel * 50;

  const handleRepair = async () => {
    if (user.resources.gold < 200) { alert("تحتاج 200 ذهب!"); return; }
    if (hp >= 100) { alert("القلعة بحالة ممتازة!"); return; }
    if (!isConfigured) return;

    try {
        await runTransaction(db, async (transaction) => {
            const userRef = doc(db, 'users', user.id);
            const castleRef = doc(db, 'castle', 'status');
            const uSnap = await transaction.get(userRef);
            const cSnap = await transaction.get(castleRef);

            if (!uSnap.exists() || !cSnap.exists()) return;
            const curGold = uSnap.data().resources.gold;
            const curHp = cSnap.data().hp;
            if (curGold < 200) throw "Not enough gold";

            transaction.update(userRef, { "resources.gold": curGold - 200 });
            transaction.update(castleRef, { hp: Math.min(100, curHp + 20) });
        });
        alert("تم إصلاح القلعة!");
    } catch (e) {
        console.error(e);
        alert("فشل الإصلاح.");
    }
  };

  const handleGuardian = async () => {
      if (user.resources.gold < 500) { alert("تحتاج 500 ذهب!"); return; }
      if (!isConfigured) return;

      try {
          await runTransaction(db, async (transaction) => {
              const userRef = doc(db, 'users', user.id);
              const castleRef = doc(db, 'castle', 'status');
              const uSnap = await transaction.get(userRef);
              
              if (!uSnap.exists()) return;
              const curGold = uSnap.data().resources.gold;
              if (curGold < 500) throw "No gold";

              // 3 Hours Protection
              const protectionTime = 3 * 60 * 60 * 1000;

              transaction.update(userRef, { "resources.gold": curGold - 500 });
              transaction.update(castleRef, { 
                  guardianActiveUntil: Date.now() + protectionTime 
              });
          });
          alert("تم تفعيل الحارس لمدة 3 ساعات! القلعة الآن آمنة.");
      } catch (e) {
          console.error(e);
          alert("فشل تفعيل الحارس.");
      }
  };

  const handleUpgradeLevel = async () => {
      if (user.resources.wood < upgradeCostWood || user.resources.iron < upgradeCostIron) {
          alert("مواردك غير كافية للتطوير!");
          return;
      }
      if (!isConfigured) return;

      try {
          await runTransaction(db, async (transaction) => {
              const userRef = doc(db, 'users', user.id);
              const uSnap = await transaction.get(userRef);
              if (!uSnap.exists()) return;
              
              const d = uSnap.data() as User;
              if (d.resources.wood < upgradeCostWood || d.resources.iron < upgradeCostIron) throw "No resources";

              const newRes = {
                  ...d.resources,
                  wood: d.resources.wood - upgradeCostWood,
                  iron: d.resources.iron - upgradeCostIron,
                  gold: d.resources.gold - upgradeCostGold,
                  castleLevel: (d.resources.castleLevel || 1) + 1
              };

              transaction.update(userRef, { resources: newRes });
          });
          alert(`مبروك! تم تطوير قلعتك للمستوى ${castleLevel + 1}`);
      } catch(e) {
          console.error(e);
          alert("فشل التطوير.");
      }
  };

  const isGuardianActive = castleStatus.guardianActiveUntil > Date.now();
  const guardianTimeLeft = Math.max(0, Math.ceil((castleStatus.guardianActiveUntil - Date.now()) / 60000));

  return (
    <div className="w-full space-y-4">
      
      {/* --- STATUS & REPAIR --- */}
      <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-900 border border-slate-700 p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg">
             <span className="text-slate-500 text-[10px] font-bold uppercase mb-1">صحة القلعة</span>
             <div className={`text-2xl font-black ${hp < 50 ? 'text-red-500' : 'text-green-500'}`}>
                {hp}%
             </div>
             <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                <div className={`h-full transition-all duration-500 ${hp < 50 ? 'bg-red-500' : 'bg-green-500'}`} style={{width: `${hp}%`}}></div>
             </div>
          </div>
          
          <div className="flex flex-col gap-2">
             <button 
                onClick={handleRepair}
                className="flex-1 bg-blue-900/40 border border-blue-500/30 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-900/60 active:scale-95 transition-all"
             >
                <i className="fa-solid fa-hammer text-blue-400"></i>
                <div className="text-right">
                    <div className="text-[10px] text-blue-300 font-bold">إصلاح (+20)</div>
                    <div className="text-[9px] text-slate-400">200 ذهب</div>
                </div>
             </button>

             <button 
                onClick={handleGuardian}
                disabled={isGuardianActive}
                className={`flex-1 border rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all ${isGuardianActive ? 'bg-green-900/20 border-green-500/30' : 'bg-amber-900/20 border-amber-500/30 hover:bg-amber-900/40'}`}
             >
                <i className={`fa-solid fa-shield-halved ${isGuardianActive ? 'text-green-500' : 'text-amber-500'}`}></i>
                <div className="text-right">
                    <div className={`text-[10px] font-bold ${isGuardianActive ? 'text-green-400' : 'text-amber-400'}`}>
                        {isGuardianActive ? `محمي (${guardianTimeLeft}د)` : 'تفعيل الحارس'}
                    </div>
                    {!isGuardianActive && <div className="text-[9px] text-slate-400">500 ذهب (3 ساعات)</div>}
                </div>
             </button>
          </div>
      </div>

      {/* --- LEVEL UPGRADE SECTION --- */}
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 bg-amber-500/20 rounded-bl-xl border-l border-b border-amber-500/20">
              <span className="text-xs text-amber-500 font-bold">LVL {castleLevel}</span>
          </div>

          <h3 className="text-amber-100 font-bold font-arabic mb-3 flex items-center gap-2">
              <i className="fa-brands fa-fort-awesome text-amber-500"></i>
              تطوير القلعة
          </h3>

          <div className="grid grid-cols-2 gap-2 mb-4">
               <div className={`flex items-center gap-2 bg-slate-950 p-2 rounded-lg border ${user.resources.wood >= upgradeCostWood ? 'border-green-500/30' : 'border-red-500/30'}`}>
                   <i className="fa-solid fa-tree text-amber-700"></i>
                   <div className="text-[10px]">
                       <span className="block text-slate-400">خشب مطلوب</span>
                       <span className={`font-bold ${user.resources.wood >= upgradeCostWood ? 'text-green-400' : 'text-red-400'}`}>
                           {user.resources.wood}/{upgradeCostWood}
                       </span>
                   </div>
               </div>
               <div className={`flex items-center gap-2 bg-slate-950 p-2 rounded-lg border ${user.resources.iron >= upgradeCostIron ? 'border-green-500/30' : 'border-red-500/30'}`}>
                   <i className="fa-solid fa-cube text-slate-400"></i>
                   <div className="text-[10px]">
                       <span className="block text-slate-400">حديد مطلوب</span>
                       <span className={`font-bold ${user.resources.iron >= upgradeCostIron ? 'text-green-400' : 'text-red-400'}`}>
                           {user.resources.iron}/{upgradeCostIron}
                       </span>
                   </div>
               </div>
          </div>

          <button 
             onClick={handleUpgradeLevel}
             className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
          >
             <span>ترقية للمستوى {castleLevel + 1}</span>
             <i className="fa-solid fa-arrow-up text-xs"></i>
          </button>
      </div>

    </div>
  );
};

export default CastleView;

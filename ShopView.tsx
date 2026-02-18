
import React from 'react';
import { User } from '../types';
import { db, isConfigured } from '../firebaseConfig';
import { doc, runTransaction } from 'firebase/firestore';

interface ShopViewProps {
  user: User;
  setUser?: (u: User) => void;
}

const ShopView: React.FC<ShopViewProps> = ({ user, setUser }) => {
  const items = [
    { 
        id: 'repair', 
        name: 'إصلاح القلعة', 
        price: 200, 
        desc: 'يصلح 20% من صحة القلعة.', 
        icon: 'fa-solid fa-hammer', 
        type: 'common',
        action: 'repair'
    },
    { 
        id: 'shield', 
        name: 'درع الحارس', 
        price: 500, 
        desc: 'يحمي القلعة من الهجمات لمدة 3 ساعات.', 
        icon: 'fa-solid fa-shield-halved', 
        type: 'rare',
        action: 'shield' 
    },
    { 
        id: 'xp_boost', 
        name: 'جرعة الخبرة', 
        price: 300, 
        desc: 'يمنحك 500 XP فوراً.', 
        icon: 'fa-solid fa-flask', 
        type: 'epic',
        action: 'xp' 
    },
    { 
        id: 'strength', 
        name: 'تمرين مكثف', 
        price: 400, 
        desc: 'يزيد قوتك الهجومية ضد الشيطان (+50).', 
        icon: 'fa-solid fa-dumbbell', 
        type: 'rare',
        action: 'strength' 
    },
  ];

  const handleBuy = async (item: any) => {
    if (user.resources.gold < item.price) {
      alert('لا تملك ذهباً كافياً!');
      return;
    }
    if (!isConfigured) return;

    try {
        await runTransaction(db, async (transaction) => {
            const userRef = doc(db, 'users', user.id);
            const castleRef = doc(db, 'castle', 'status');
            
            const userSnap = await transaction.get(userRef);
            if (!userSnap.exists()) throw "User missing";
            const userData = userSnap.data() as User;
            
            if (userData.resources.gold < item.price) throw "Insufficient gold";

            // Deduct Gold
            const newRes = { ...userData.resources };
            newRes.gold -= item.price;

            // Apply Item Effect
            if (item.action === 'repair') {
                const cSnap = await transaction.get(castleRef);
                if (cSnap.exists()) {
                    const hp = cSnap.data().hp;
                    if (hp >= 100) throw "Castle full hp";
                    transaction.update(castleRef, { hp: Math.min(100, hp + 20) });
                } else {
                    // Create if not exists
                    transaction.set(castleRef, { hp: 20, maxHp: 100, guardianActiveUntil: 0, lastAttack: Date.now() });
                }
            } else if (item.action === 'shield') {
                transaction.update(castleRef, { 
                    guardianActiveUntil: Date.now() + (3 * 60 * 60 * 1000) 
                });
            } else if (item.action === 'xp') {
                newRes.vp += 500;
                // Also add to daily score for leaderboard
                transaction.update(userRef, { dailyScore: (userData.dailyScore || 0) + 500 });
            } else if (item.action === 'strength') {
                newRes.strength += 50;
            }

            transaction.update(userRef, { resources: newRes });
            
            // Optimistic update if setUser is provided
            if (setUser) {
                setUser({ ...userData, resources: newRes });
            }
        });
        alert(`تم شراء ${item.name} بنجاح!`);
    } catch (e: any) {
        console.error(e);
        if (e === "Castle full hp") alert("القلعة بحالة ممتازة ولا تحتاج لإصلاح.");
        else alert("فشلت عملية الشراء. حاول مرة أخرى.");
    }
  };

  const getRarityColor = (type: string) => {
      switch(type) {
          case 'epic': return 'border-purple-500/50 bg-purple-900/10 text-purple-400';
          case 'rare': return 'border-blue-500/50 bg-blue-900/10 text-blue-400';
          default: return 'border-slate-700 bg-slate-800/50 text-slate-400';
      }
  };

  return (
    <div className="p-4 pt-8 animate-in fade-in slide-in-from-bottom-6 pb-32">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-amber-500 font-arabic">سوق المدينة</h2>
        <div className="text-white font-bold bg-slate-900 inline-block px-4 py-1 rounded-full border border-slate-700 mt-2">
            رصيدك: {user.resources.gold} 💰
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {items.map(item => (
          <div key={item.id} className={`border ${getRarityColor(item.type)} rounded-xl p-4 flex flex-col items-center text-center transition-all hover:scale-[1.02]`}>
             <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-2xl mb-3 border border-white/5">
                 <i className={item.icon}></i>
             </div>
             <div className="flex-1 mb-3">
                <h4 className="font-bold text-white text-sm mb-1">{item.name}</h4>
                <p className="text-[10px] text-slate-400 leading-tight">{item.desc}</p>
             </div>
             <button 
                onClick={() => handleBuy(item)}
                className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1 mt-auto"
            >
                <span>{item.price}</span>
                <i className="fa-solid fa-coins text-[10px]"></i>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShopView;

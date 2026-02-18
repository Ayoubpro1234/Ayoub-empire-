
import React, { useState, useRef } from 'react';
import { User, Rank } from '../types';

interface ProfileViewProps {
  user: User;
  setUser: (u: User) => void;
}

const AVATARS = [
    'https://api.dicebear.com/7.x/adventurer/svg?seed=King',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Warrior',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Mage',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Rogue',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Archer',
];

const RANK_REQUIREMENTS = [
    { rank: Rank.SOLDIER, minXP: 0, title: 'جندي', icon: '🛡️' },
    { rank: Rank.COMMANDER, minXP: 500, title: 'قائد', icon: '⚔️' },
    { rank: Rank.LEADER, minXP: 1500, title: 'زعيم', icon: '🦅' },
    { rank: Rank.EMPEROR, minXP: 3000, title: 'إمبراطور', icon: '👑' },
];

const ProfileView: React.FC<ProfileViewProps> = ({ user, setUser }) => {
  const [name, setName] = useState(user.name);
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
      const updated = { ...user, name: name, avatar: selectedAvatar };
      setUser(updated);
      alert("تم تحديث الملف الشخصي بنجاح!");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { 
        alert("عذراً، حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 2 ميجابايت.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setSelectedAvatar(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  // XP Calc
  const xp = user.resources.vp;
  let nextRankXP = 500;
  let currentBaseXP = 0;
  
  if (xp >= 3000) { currentBaseXP = 3000; nextRankXP = 10000; } // Max
  else if (xp >= 1500) { currentBaseXP = 1500; nextRankXP = 3000; }
  else if (xp >= 500) { currentBaseXP = 500; nextRankXP = 1500; }
  else { currentBaseXP = 0; nextRankXP = 500; }

  const progressPercent = Math.min(100, Math.max(0, ((xp - currentBaseXP) / (nextRankXP - currentBaseXP)) * 100));

  return (
    <div className="p-4 pt-8 pb-32 animate-in fade-in slide-in-from-bottom-6">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-black text-amber-500 font-arabic gold-text-glow">ملف القائد</h2>
      </div>

      <div className="space-y-6">
          
        {/* PLAYER ID CARD */}
        <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 flex items-center gap-5 shadow-lg">
            <div className="w-20 h-20 rounded-full border-2 border-amber-500 overflow-hidden shrink-0">
                <img src={user.avatar} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                    <h3 className="text-xl font-bold text-white">{user.name}</h3>
                    <span className="text-xs bg-amber-900/50 text-amber-500 px-2 py-1 rounded border border-amber-500/20">{user.rank}</span>
                </div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden mb-1">
                    <div className="bg-amber-500 h-full transition-all" style={{ width: `${progressPercent}%` }}></div>
                </div>
                <div className="flex justify-between text-[9px] text-slate-500 font-bold">
                    <span>{xp} XP</span>
                    <span>{nextRankXP} XP</span>
                </div>
            </div>
        </div>

        {/* --- RANK JOURNEY TABLE --- */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
            <h3 className="text-white font-bold font-arabic mb-4 flex items-center gap-2">
                <i className="fa-solid fa-layer-group text-amber-500"></i>
                مسار الترقية
            </h3>
            <div className="space-y-2">
                {RANK_REQUIREMENTS.map((req, i) => {
                    const isReached = xp >= req.minXP;
                    const isNext = !isReached && xp < req.minXP && (i === 0 || xp >= RANK_REQUIREMENTS[i-1].minXP);
                    
                    return (
                        <div key={req.rank} className={`flex items-center justify-between p-3 rounded-xl border ${isReached ? 'bg-amber-900/20 border-amber-500/30' : 'bg-slate-800/50 border-slate-700'} ${isNext ? 'ring-1 ring-blue-500' : ''}`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${isReached ? 'bg-amber-500 text-black' : 'bg-slate-700 text-slate-500'}`}>
                                    {req.icon}
                                </div>
                                <div>
                                    <div className={`text-sm font-bold ${isReached ? 'text-amber-100' : 'text-slate-400'}`}>
                                        {req.title}
                                    </div>
                                    <div className="text-[10px] text-slate-500">
                                        يتطلب <span className="text-slate-300 font-bold">{req.minXP} XP</span>
                                    </div>
                                </div>
                            </div>
                            {isReached && <i className="fa-solid fa-check text-green-500"></i>}
                            {isNext && <span className="text-[9px] bg-blue-600 px-2 py-0.5 rounded text-white">التالي</span>}
                        </div>
                    );
                })}
            </div>
        </div>

        {/* STATS OVERVIEW */}
        <div className="grid grid-cols-3 gap-3">
             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-col items-center">
                 <span className="text-slate-500 text-[10px] font-bold">LEVEL</span>
                 <span className="text-white font-bold">{user.resources.castleLevel || 1}</span>
             </div>
             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-col items-center">
                 <span className="text-slate-500 text-[10px] font-bold">COINS</span>
                 <span className="text-amber-400 font-bold">{user.resources.gold}💰</span>
             </div>
             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-col items-center">
                 <span className="text-slate-500 text-[10px] font-bold">TRIBE</span>
                 <span className="text-blue-400 font-bold text-xs">{user.tribe || '---'}</span>
             </div>
        </div>

        {/* EDIT PROFILE CARD */}
        <div className="bg-slate-900/80 border border-slate-700 rounded-[2.5rem] p-6 space-y-8 backdrop-blur-md">
            
            {/* Avatar Selection */}
            <div className="space-y-4">
                <h4 className="text-slate-400 text-sm font-bold text-center">تغيير الصورة الرمزية</h4>
                <div className="grid grid-cols-5 gap-2">
                    {AVATARS.map((src, i) => (
                        <button 
                          key={i} 
                          onClick={() => setSelectedAvatar(src)}
                          className={`w-full aspect-square rounded-xl overflow-hidden border-2 transition-all ${selectedAvatar === src ? 'border-amber-500 scale-105' : 'border-transparent opacity-50 hover:opacity-100'}`}
                        >
                            <img src={src} className="w-full h-full object-cover" />
                        </button>
                    ))}
                </div>
                <div className="text-center">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs bg-slate-800 px-4 py-2 rounded-full text-slate-300 border border-slate-700 hover:bg-slate-700"
                    >
                      رفع صورة خاصة
                    </button>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                </div>
            </div>

            {/* Name Input */}
            <div className="space-y-2">
                <label className="text-slate-400 font-bold text-sm">الاسم الحربي</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl p-4 text-white focus:border-amber-500 outline-none font-bold text-center"
                />
            </div>

            <button 
              onClick={handleSave}
              className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-2xl shadow-lg transition-all active:scale-95"
            >
                حفظ التغييرات
            </button>
        </div>

      </div>
    </div>
  );
};

export default ProfileView;

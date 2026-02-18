
import React, { useState, useEffect } from 'react';
import { User, Tribe } from '../types';
import { db, isConfigured } from '../firebaseConfig';
import { collection, doc, runTransaction, onSnapshot, query, orderBy } from 'firebase/firestore';

interface TribesViewProps {
  user: User;
  setUser: (u: User) => void;
}

const TribesView: React.FC<TribesViewProps> = ({ user, setUser }) => {
  const [tribeName, setTribeName] = useState('');
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');
  const [availableTribes, setAvailableTribes] = useState<Tribe[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch Tribes List (Real Data)
  useEffect(() => {
      if (!db || !isConfigured) return;

      const q = query(collection(db, 'tribes'), orderBy('createdAt', 'desc'));
      const unsub = onSnapshot(q, (snapshot) => {
          const tribes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tribe));
          setAvailableTribes(tribes);
      });
      return () => unsub();
  }, []);

  const handleCreateTribe = async () => {
      if (!tribeName.trim()) return;
      if (user.resources.gold < 1000) {
          alert("لا تملك الذهب الكافي (1000)!");
          return;
      }
      if (!isConfigured) return;

      setLoading(true);

      try {
          await runTransaction(db, async (transaction) => {
              const userRef = doc(db, 'users', user.id);
              const userSnap = await transaction.get(userRef);
              if (!userSnap.exists()) throw "User error";
              
              if (userSnap.data().resources.gold < 1000) throw "Not enough gold";

              // 1. Create Tribe Doc
              const newTribeRef = doc(collection(db, 'tribes'));
              const newTribeData: Tribe = {
                  id: newTribeRef.id,
                  name: tribeName,
                  leaderUid: user.id,
                  createdAt: Date.now(),
                  memberCount: 1,
                  totalScore: 0 // Track tribe score for future wars
              };
              
              transaction.set(newTribeRef, newTribeData);
              
              // 2. Add Member
              const memberRef = doc(db, `tribes/${newTribeRef.id}/members`, user.id);
              transaction.set(memberRef, {
                  uid: user.id,
                  name: user.name,
                  joinedAt: Date.now(),
                  role: 'leader'
              });

              // 3. Update User
              transaction.update(userRef, {
                  tribe: tribeName,
                  tribeId: newTribeRef.id,
                  "resources.gold": user.resources.gold - 1000
              });
              
              // Local update
              setUser({
                  ...user,
                  tribe: tribeName,
                  tribeId: newTribeRef.id,
                  resources: { ...user.resources, gold: user.resources.gold - 1000 }
              });
          });
          alert("تم تأسيس القبيلة بنجاح!");
      } catch (e) {
          console.error("Creation failed", e);
          alert("فشل إنشاء القبيلة. حاول مرة أخرى.");
      }
      setLoading(false);
  };

  const handleJoinTribe = async (tribe: Tribe) => {
      if (!isConfigured) return;
      if (user.tribeId) { alert("يجب مغادرة قبيلتك الحالية أولاً."); return; }
      
      setLoading(true);

      try {
          await runTransaction(db, async (transaction) => {
              const userRef = doc(db, 'users', user.id);
              const tribeRef = doc(db, 'tribes', tribe.id);
              const memberRef = doc(db, `tribes/${tribe.id}/members`, user.id);

              const tribeSnap = await transaction.get(tribeRef);
              if (!tribeSnap.exists()) throw "Tribe missing";

              transaction.set(memberRef, {
                  uid: user.id,
                  name: user.name,
                  joinedAt: Date.now(),
                  role: 'member'
              });

              transaction.update(userRef, {
                  tribe: tribe.name,
                  tribeId: tribe.id
              });
              
              transaction.update(tribeRef, {
                  memberCount: (tribeSnap.data().memberCount || 0) + 1
              });

              setUser({ ...user, tribe: tribe.name, tribeId: tribe.id });
          });
          alert(`انضممت إلى ${tribe.name}!`);
      } catch (e) {
          console.error("Join failed", e);
          alert("فشل الانضمام.");
      }
      setLoading(false);
  };

  const handleLeaveTribe = async () => {
      if (!user.tribeId || !isConfigured) return;
      if (!window.confirm("هل أنت متأكد من مغادرة القبيلة؟")) return;

      setLoading(true);

      try {
          await runTransaction(db, async (transaction) => {
              const userRef = doc(db, 'users', user.id);
              const tribeRef = doc(db, 'tribes', user.tribeId!);
              const memberRef = doc(db, `tribes/${user.tribeId}/members`, user.id);
              
              const tribeSnap = await transaction.get(tribeRef);

              transaction.delete(memberRef);
              transaction.update(userRef, {
                  tribe: '',
                  tribeId: ''
              }); 
              
              if (tribeSnap.exists()) {
                  const count = tribeSnap.data().memberCount || 1;
                  transaction.update(tribeRef, { memberCount: Math.max(0, count - 1) });
              }
              
              setUser({ ...user, tribe: '', tribeId: '' });
          });
          alert("لقد غادرت القبيلة.");
      } catch (e) {
          console.error("Leave failed", e);
      }
      setLoading(false);
  };

  if (user.tribeId) {
      return (
        <div className="p-6 pt-20 h-full flex flex-col items-center animate-in fade-in">
            <div className="w-32 h-32 bg-slate-900 rounded-full flex items-center justify-center text-5xl text-blue-500 mb-6 border-4 border-slate-800 shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                <i className="fa-solid fa-flag"></i>
            </div>
            <h2 className="text-xl text-slate-400 font-arabic mb-1">أنت عضو في قبيلة</h2>
            <h1 className="text-4xl font-black text-white font-arabic mb-8">{user.tribe}</h1>
            
            <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center mb-8">
                <p className="text-slate-500 text-sm mb-4">الدردشة متاحة في الديوان.</p>
                <div className="p-3 bg-slate-950 rounded-xl mb-4 text-xs text-slate-400">
                    ID: {user.tribeId}
                </div>
            </div>

            <button 
                onClick={handleLeaveTribe}
                disabled={loading}
                className="text-red-500 text-sm font-bold border-b border-red-500/30 pb-1 hover:text-red-400 disabled:opacity-50"
            >
                {loading ? 'جاري المغادرة...' : 'مغادرة القبيلة'}
            </button>
        </div>
      );
  }

  return (
    <div className="p-6 pt-10 pb-32 animate-in fade-in slide-in-from-bottom-6">
        <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-white font-arabic">نظام القبائل</h2>
            <p className="text-slate-400 text-sm mt-2">تحالف مع أصدقائك للسيطرة على الإمبراطورية</p>
        </div>

        <div className="flex bg-slate-900 p-1 rounded-2xl mb-8 border border-slate-800">
            <button 
                onClick={() => setActiveTab('create')}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'create' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
            >
                إنشاء قبيلة
            </button>
            <button 
                onClick={() => setActiveTab('join')}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'join' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
            >
                تصفح القبائل
            </button>
        </div>

        {activeTab === 'create' ? (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 backdrop-blur-sm">
                <label className="block text-slate-400 text-sm font-bold mb-3">اسم القبيلة الجديدة</label>
                <input 
                    type="text"
                    value={tribeName}
                    onChange={(e) => setTribeName(e.target.value)}
                    placeholder="مثال: صقور الريان"
                    className="w-full bg-slate-950 border border-slate-700 rounded-2xl p-4 text-white focus:border-amber-500 outline-none font-bold text-center text-lg mb-6"
                />

                <div className="flex items-center justify-between text-xs text-slate-400 mb-6 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span>تكلفة الإنشاء:</span>
                    <span className={user.resources.gold >= 1000 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>1000 عملة</span>
                </div>
                <button 
                    onClick={handleCreateTribe}
                    disabled={!tribeName || user.resources.gold < 1000 || loading}
                    className="w-full py-4 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold rounded-2xl shadow-lg transition-all active:scale-95"
                >
                    {loading ? 'جاري التأسيس...' : 'تأسيس القبيلة'}
                </button>
            </div>
        ) : (
            <div className="space-y-3">
                {availableTribes.length === 0 && (
                    <div className="text-center text-slate-500 py-10">لا توجد قبائل حالياً. كن الأول!</div>
                )}
                {availableTribes.map(tribe => (
                    <div key={tribe.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
                        <div>
                            <h3 className="text-white font-bold">{tribe.name}</h3>
                            <p className="text-[10px] text-slate-500">الأعضاء: {tribe.memberCount || 1}</p>
                        </div>
                        <button 
                            onClick={() => handleJoinTribe(tribe)}
                            disabled={loading}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-500"
                        >
                            انضمام
                        </button>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default TribesView;

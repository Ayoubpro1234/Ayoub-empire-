
import React, { useState, useEffect, useRef } from 'react';
import { User, Task, EmpireGlobalState, ChatMessage, Competitor, EmperorDoc, CastleStatus, Demon, Rank } from './types';
import { DAILY_TASKS, INITIAL_USER_STATE, getRankFromXP } from './constants';
import StatsBar from './components/StatsBar';
import Dashboard from './components/Dashboard';
import Guide from './components/Guide';
import Login from './components/Login';
import BottomNav from './components/BottomNav';
import TasksView from './components/TasksView';
import OathModal from './components/OathModal';
import ShopView from './components/ShopView';
import DiwanView from './components/DiwanView';
import AdminDashboard from './components/AdminDashboard';
import NotificationsDrawer from './components/NotificationsDrawer';
import CastleEvents from './components/CastleEvents';
import CastleView from './components/CastleView';
import TribesView from './components/TribesView';
import ProfileView from './components/ProfileView';
import EmergencyMode from './components/EmergencyMode';
import StreakRewards from './components/StreakRewards';
import LeaderboardView from './components/LeaderboardView';
import { auth, db, isConfigured } from './firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, query, orderBy, limit, onSnapshot, addDoc, runTransaction, getDocs, increment } from 'firebase/firestore';
import { soundManager } from './utils/SoundManager'; 

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'main'>('login');
  const [showGuide, setShowGuide] = useState(false);
  
  // Game Events UI
  const [castleEventMode, setCastleEventMode] = useState<'victory' | 'defeat' | 'attack' | null>(null);
  
  // Navigation
  const [activeTab, setActiveTab] = useState('progress');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  
  // Real Data State
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [currentEmperor, setCurrentEmperor] = useState<EmperorDoc | null>(null);
  const [castleStatus, setCastleStatus] = useState<CastleStatus | null>(null);
  const [demon, setDemon] = useState<Demon | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Refs
  const prevCastleHp = useRef<number>(100);

  const [empire, setEmpire] = useState<EmpireGlobalState>({
        stats: { totalWood: 0, totalIron: 0, castleHp: 100, taxGoalWood: 300, taxGoalIron: 200 },
        rankings: []
  });

  const isAdmin = user?.email === "mshajbalio@gmail.com";

  // --- 1. AUTH & DAILY RESET LOGIC ---
  useEffect(() => {
      if (!isConfigured || !auth) return;

      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
          if (currentUser) {
              const userRef = doc(db, 'users', currentUser.uid);
              const userSnap = await getDoc(userRef);
              const todayStr = new Date().toISOString().split('T')[0];

              if (userSnap.exists()) {
                  const userData = userSnap.data() as User;
                  const safeUser: User = { 
                      ...INITIAL_USER_STATE, 
                      ...userData, 
                      resources: { ...INITIAL_USER_STATE.resources, ...(userData.resources || {}) } 
                  };

                  // --- REAL DAILY RESET CODE ---
                  if (safeUser.lastSaveDate !== todayStr) {
                      console.log("📅 Performing Daily Reset...");
                      let newStreak = safeUser.streak;
                      const lastDate = new Date(safeUser.lastSaveDate || 0);
                      const yesterday = new Date();
                      yesterday.setDate(yesterday.getDate() - 1);
                      
                      if (lastDate.toDateString() === yesterday.toDateString()) {
                          newStreak += 1;
                      } else if (lastDate.toDateString() !== new Date().toDateString()) {
                          newStreak = 1;
                      }

                      const updates = {
                          yesterdayScore: safeUser.dailyScore,
                          dailyScore: 0,
                          lastSaveDate: todayStr,
                          completedTaskIds: [],
                          tributeCollected: false,
                          streak: newStreak
                      };
                      await updateDoc(userRef, updates);
                      setUser({ ...safeUser, ...updates });
                  } else {
                      setUser(safeUser);
                  }
                  
                  setView('main');
                  if (!localStorage.getItem('ayoub_intro_seen')) setShowGuide(true);
                  
                  // Run Serverless Game Loop
                  checkGameLoop(); 

              } else {
                  // New User Registration
                  const newUser: User = {
                      ...INITIAL_USER_STATE,
                      id: currentUser.uid,
                      name: currentUser.displayName || 'محارب جديد',
                      email: currentUser.email || '',
                      avatar: currentUser.photoURL || INITIAL_USER_STATE.avatar,
                      lastSaveDate: todayStr,
                      lastActiveAt: Date.now()
                  };
                  await setDoc(userRef, newUser);
                  setUser(newUser);
                  setView('main');
                  setShowGuide(true);
              }
          } else {
              setUser(null);
              setView('login');
          }
      });
      return () => unsubscribe();
  }, []);

  // --- 2. SERVERLESS GAME LOOP (Demon & Emperor) ---
  const checkGameLoop = async () => {
      if (!db) return;

      try {
          await runTransaction(db, async (t) => {
              const castleRef = doc(db, 'castle', 'status');
              const demonRef = doc(db, 'demon', 'current');
              
              const cSnap = await t.get(castleRef);
              const dSnap = await t.get(demonRef);

              // Initialize if missing
              if (!cSnap.exists()) {
                  t.set(castleRef, { hp: 100, maxHp: 100, guardianActiveUntil: 0, lastAttack: Date.now() });
                  return;
              }
              if (!dSnap.exists()) {
                  t.set(demonRef, { name: 'شيطان الكسل', hp: 1000, maxHp: 1000, level: 1, isDead: false, respawnsAt: 0, rewardGold: 500, rewardXp: 1000 });
                  return;
              }

              const cData = cSnap.data() as CastleStatus;
              const dData = dSnap.data() as Demon;
              const now = Date.now();

              // A. DEMON ATTACK LOGIC (Every 2 hours)
              if (!dData.isDead) {
                  const lastAttack = cData.lastAttack || 0;
                  const attackInterval = 2 * 60 * 60 * 1000; // 2 Hours

                  if (now - lastAttack > attackInterval) {
                      if (cData.guardianActiveUntil > now) {
                          // Defended
                          t.update(castleRef, { lastAttack: now });
                      } else {
                          // Damage
                          const dmg = 10; 
                          const newHp = Math.max(0, cData.hp - dmg);
                          t.update(castleRef, { hp: newHp, lastAttack: now });
                      }
                  }
              } else {
                  // B. DEMON RESPAWN LOGIC
                  if (now > dData.respawnsAt) {
                      t.update(demonRef, {
                          isDead: false,
                          hp: dData.maxHp + 200, 
                          maxHp: dData.maxHp + 200,
                          name: `شيطان المستوى ${(dData.level || 1) + 1}`,
                          level: (dData.level || 1) + 1
                      });
                  }
              }
          });

          // C. EMPEROR ROTATION LOGIC
          const emperorRef = doc(db, 'emperorOfTheDay', 'current');
          const empSnap = await getDoc(emperorRef);
          
          if (!empSnap.exists() || Date.now() > empSnap.data().endsAt) {
              await runElection();
          }

      } catch (e) {
          console.error("Game Loop Error:", e);
      }
  };

  const runElection = async () => {
      try {
          const q = query(collection(db, 'users'), orderBy('dailyScore', 'desc'), limit(1));
          const snap = await getDocs(q);
          
          if (!snap.empty) {
              const winner = snap.docs[0].data() as User;
              const newEmperor: EmperorDoc = {
                  uid: winner.id,
                  name: winner.name,
                  avatar: winner.avatar,
                  xpToday: winner.dailyScore,
                  electedAt: Date.now(),
                  endsAt: Date.now() + (24 * 60 * 60 * 1000) 
              };
              
              await setDoc(doc(db, 'emperorOfTheDay', 'current'), newEmperor);
              await updateDoc(doc(db, 'users', winner.id), { rank: Rank.EMPEROR });
          }
      } catch (e) {
          console.error("Election failed", e);
      }
  };

  // --- 3. LIVE LISTENERS ---
  useEffect(() => {
    if (!user || !isConfigured || !db) return;

    const unsubCastle = onSnapshot(doc(db, 'castle', 'status'), (snap) => {
        if (snap.exists()) {
            const s = snap.data() as CastleStatus;
            setCastleStatus(s);
            if (s.hp < 50 && prevCastleHp.current >= 50) {
                soundManager.play('alert');
                setCastleEventMode('attack');
            }
            if (s.hp <= 0 && prevCastleHp.current > 0) {
                setCastleEventMode('defeat');
            }
            prevCastleHp.current = s.hp;
        }
    });
    
    const unsubDemon = onSnapshot(doc(db, 'demon', 'current'), (snap) => {
        if (snap.exists()) setDemon(snap.data() as Demon);
    });

    // Global Leaderboard (Real)
    const unsubLeaderboard = onSnapshot(query(collection(db, 'users'), orderBy('dailyScore', 'desc'), limit(10)), (snap) => {
        setCompetitors(snap.docs.map(d => ({ ...d.data(), id: d.id } as any)));
    });

    const unsubEmperor = onSnapshot(doc(db, 'emperorOfTheDay', 'current'), (snap) => {
        if(snap.exists()) {
             const emp = snap.data() as EmperorDoc;
             setCurrentEmperor(emp);
             if (emp.uid === user.id && user.rank !== Rank.EMPEROR) {
                 updateDoc(doc(db, 'users', user.id), { rank: Rank.EMPEROR });
                 setUser(prev => prev ? ({...prev, rank: Rank.EMPEROR}) : null);
             }
        }
    });
    
    const qChat = query(collection(db, 'messages'), orderBy('timestamp', 'desc'), limit(50));
    const unsubChat = onSnapshot(qChat, (snap) => {
        const msgs = snap.docs.map(d => ({...d.data(), id: d.id} as ChatMessage)).reverse();
        setChatMessages(msgs);
    });

    return () => { unsubCastle(); unsubDemon(); unsubLeaderboard(); unsubEmperor(); unsubChat(); };
  }, [user?.id]);

  // --- 4. ACTIONS ---

  const saveUser = async (u: User) => {
     if (!isConfigured) return;
     await updateDoc(doc(db, 'users', u.id), { ...u });
     setUser(u);
  };

  const handleTaskComplete = async () => {
    if (!selectedTask || !user || !isConfigured) return;
    soundManager.play('reward');

    const vpReward = selectedTask.vpReward || 10;
    
    try {
        await runTransaction(db, async (transaction) => {
            const userRef = doc(db, 'users', user.id);
            const userSnap = await transaction.get(userRef);
            if (!userSnap.exists()) throw "User missing";
            
            const currentUser = userSnap.data() as User;
            const newRes = { ...currentUser.resources };
            
            if (selectedTask.rewardType === 'iron') newRes.iron += selectedTask.rewardAmount;
            if (selectedTask.rewardType === 'wood') newRes.wood += selectedTask.rewardAmount;
            if (selectedTask.rewardType === 'gold') newRes.gold += selectedTask.rewardAmount;
            newRes.vp += vpReward;
            
            let newRank = getRankFromXP(newRes.vp);
            if (currentUser.rank === Rank.EMPEROR) newRank = Rank.EMPEROR; 

            transaction.update(userRef, {
                resources: newRes,
                rank: newRank,
                completedTaskIds: [...currentUser.completedTaskIds, selectedTask.id],
                dailyScore: (currentUser.dailyScore || 0) + vpReward
            });

            // Update Tribe Score if applicable
            if (currentUser.tribeId) {
                const tribeRef = doc(db, 'tribes', currentUser.tribeId);
                transaction.update(tribeRef, { totalScore: increment(vpReward) });
            }

            // Damage Demon
            if (demon && !demon.isDead) {
                const demonRef = doc(db, 'demon', 'current');
                const damage = 50 + (currentUser.resources.strength || 0);
                const newHp = Math.max(0, demon.hp - damage);
                
                transaction.update(demonRef, { hp: newHp });

                if (newHp === 0) {
                    transaction.update(demonRef, { 
                        isDead: true, 
                        respawnsAt: Date.now() + (60 * 60 * 1000) 
                    });
                    transaction.update(userRef, {
                         "resources.gold": newRes.gold + demon.rewardGold,
                         dailyScore: (currentUser.dailyScore || 0) + vpReward + demon.rewardXp
                    });
                }
            }
        });
        setSelectedTask(null);
        alert("تم إنجاز المهمة! زادت قوتك ومواردك. ⚔️");
    } catch (e) {
        console.error("Task failed", e);
        alert("خطأ في الاتصال.");
    }
  };

  const handleClaimStreakReward = (day: number, rewardLabel: string) => {
      if (!user) return;
      soundManager.play('reward');
      const amount = parseInt(rewardLabel.split(' ')[0]) || 0;
      const newRes = { ...user.resources };
      if (rewardLabel.includes('💰')) newRes.gold += amount;
      else if (rewardLabel.includes('🪵')) newRes.wood += amount;
      
      const newClaimed = [...user.claimedRewards, day];
      saveUser({ ...user, resources: newRes, claimedRewards: newClaimed });
  };

  const sendMessage = async (text: string, channel: 'global' | 'tribe', isShout: boolean = false) => {
      if (!user || !isConfigured) return;
      const msg: ChatMessage = {
          id: Date.now().toString(),
          senderId: user.id,
          senderName: isShout ? 'الديوان الملكي (Admin)' : user.name,
          text, type: 'text', timestamp: Date.now(), isKingsShout: isShout, channel, rank: user.rank
      };
      await addDoc(collection(db, 'messages'), msg);
  };

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden flex flex-col rtl">
      {view === 'login' && <Login onEnter={(u) => { setUser(u); setView('main'); }} />}
      
      {user && view === 'main' && (
        <>
          <StatsBar user={user} global={empire.stats} />
          
          <main className="flex-1 relative z-10 overflow-y-auto scroll-smooth">
            {activeTab === 'progress' && castleStatus && (
              <Dashboard 
                user={user} 
                setUser={saveUser} 
                currentEmperor={currentEmperor} 
                rankings={empire.rankings}
                castleStatus={castleStatus}
                demon={demon}
              />
            )}
            
            {activeTab === 'castle' && castleStatus && (
                <div className="p-6 pt-10 min-h-screen pb-32 animate-in fade-in">
                   <h2 className="text-3xl font-bold text-center text-white mb-8 font-arabic gold-text-glow">حصن الإمبراطورية</h2>
                   <CastleView 
                        user={user} 
                        setUser={saveUser} 
                        castleStatus={castleStatus}
                   />
                </div>
            )}

            {activeTab === 'leaderboard' && <LeaderboardView user={user} competitors={competitors} />}
            {activeTab === 'tasks' && <TasksView tasks={DAILY_TASKS} dailyChallenge={user.dailyChallenge} completed={user.completedTaskIds} onSelect={setSelectedTask} />}
            {activeTab === 'tribes' && <TribesView user={user} setUser={saveUser} />}
            {activeTab === 'chat' && (
                <DiwanView 
                    messages={chatMessages} 
                    onSendMessage={(txt, ch) => sendMessage(txt, ch)} 
                    user={user} 
                />
            )}
            {activeTab === 'shop' && <ShopView user={user} setUser={saveUser} />}
            {activeTab === 'profile' && <ProfileView user={user} setUser={saveUser} />}
            {activeTab === 'admin' && (
              <AdminDashboard 
                user={user}
                setUser={setUser}
                isAdmin={isAdmin}
                empire={empire} 
                setEmpire={setEmpire} 
                onOpenDrawer={() => setIsDrawerOpen(true)}
                onTriggerJudgment={() => {}} 
                onForceElection={runElection}
              />
            )}
            <div className="h-32" />
          </main>
          
          {!user.claimedRewards.includes(user.streak) && activeTab === 'progress' && (
              <StreakRewards 
                currentStreak={user.streak} 
                claimedRewards={user.claimedRewards} 
                onClaim={handleClaimStreakReward} 
              />
          )}

          <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
          
          <button onClick={() => setShowEmergency(true)} className="fixed bottom-32 left-4 z-40 w-14 h-14 bg-red-900/80 hover:bg-red-800 text-red-200 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)] flex items-center justify-center border-2 border-red-500 active:scale-90 transition-all animate-pulse">
              <i className="fa-solid fa-triangle-exclamation text-2xl"></i>
          </button>

          <NotificationsDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} onSendOrder={(txt) => sendMessage(txt, 'global', true)} />

          {showGuide && <Guide onClose={() => { setShowGuide(false); localStorage.setItem('ayoub_intro_seen', 'true'); }} onSwitchTab={setActiveTab} />}

          <CastleEvents mode={castleEventMode} onComplete={() => setCastleEventMode(null)} />
          {showEmergency && <EmergencyMode onClose={() => setShowEmergency(false)} />}
        </>
      )}

      {selectedTask && <OathModal onConfirm={handleTaskComplete} onCancel={() => setSelectedTask(null)} task={selectedTask} />}
    </div>
  );
};

export default App;

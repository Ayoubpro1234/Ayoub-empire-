
import React, { useEffect, useState } from 'react';

interface CastleEventsProps {
  mode: 'victory' | 'defeat' | 'attack' | null;
  onComplete: () => void;
}

const CastleEvents: React.FC<CastleEventsProps> = ({ mode, onComplete }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (mode) {
      setVisible(true);
      // Automatically close after animation
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onComplete, 500); // Wait for fade out
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [mode, onComplete]);

  if (!mode || !visible) return null;

  return (
    <div className={`fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* --- ATTACK SCENE (Demon) --- */}
      {mode === 'attack' && (
        <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center">
            <div className="text-9xl animate-ping mb-8">👹</div>
            <div className="absolute inset-0 bg-red-600/20 animate-pulse"></div>
            <h1 className="text-6xl font-black text-red-600 font-royal mb-4 animate-shake">هجوم شيطاني!</h1>
            <p className="text-xl text-red-200 font-arabic text-center max-w-xs bg-black/80 p-4 rounded-xl border border-red-800">
                لم تقم بإنجاز المهام! الشياطين تضرب القلعة الآن!
            </p>
            <div className="mt-4 text-4xl font-bold text-red-500">-20 HP</div>
        </div>
      )}

      {/* --- DEFEAT SCENE (Collapse) --- */}
      {mode === 'defeat' && (
        <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center animate-shake">
            {/* Falling Rocks Animation */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(20)].map((_, i) => (
                    <div 
                        key={i} 
                        className="absolute text-6xl opacity-80 animate-fall"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDuration: `${1 + Math.random() * 2}s`,
                            animationDelay: `${Math.random()}s`
                        }}
                    >
                        🪨
                    </div>
                ))}
            </div>

            {/* Cracks Overlay */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cracked-ground.png')] opacity-30 mix-blend-multiply"></div>

            <div className="relative z-10 text-center px-4 animate-in zoom-in duration-300">
                <h1 className="text-6xl md:text-8xl font-black text-red-500 font-royal drop-shadow-[0_0_30px_rgba(220,38,38,0.8)] mb-4 shake-constant">
                    انهارت القلعة!
                </h1>
                <p className="text-xl text-red-100 font-arabic font-bold bg-black/50 p-4 rounded-xl border border-red-500/50">
                    لم يتم دفع الضريبة.. عاد الجميع لنقطة الصفر!
                </p>
                <div className="mt-8 text-4xl animate-pulse">💔🏰📉</div>
            </div>
            
            {/* Screen Flash */}
            <div className="absolute inset-0 bg-red-500/20 animate-pulse pointer-events-none"></div>
        </div>
      )}

      {/* --- VICTORY SCENE (Survival) --- */}
      {mode === 'victory' && (
        <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center">
             {/* Confetti/Light Effects */}
             <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-500/20 rounded-full blur-[100px] animate-pulse"></div>
                {[...Array(30)].map((_, i) => (
                    <div 
                        key={i} 
                        className="absolute w-2 h-2 bg-amber-400 rounded-full animate-firework"
                        style={{
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 2}s`
                        }}
                    ></div>
                ))}
            </div>

            <div className="relative z-10 text-center px-4 animate-in slide-in-from-bottom-10 duration-700">
                <div className="text-8xl mb-6 animate-bounce">🏆</div>
                <h1 className="text-5xl md:text-7xl font-bold text-amber-500 font-royal gold-text-glow mb-4">
                    صمدت القلعة!
                </h1>
                <p className="text-xl text-amber-100 font-arabic font-bold bg-slate-800/80 p-6 rounded-2xl border border-amber-500/50 shadow-2xl">
                    تم بناء الجسر وتوزيع الذهب على الأبطال
                </p>
            </div>
        </div>
      )}

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          10%, 30%, 50%, 70%, 90% { transform: translate(-5px, 5px) rotate(-2deg); }
          20%, 40%, 60%, 80% { transform: translate(5px, -5px) rotate(2deg); }
        }
        .animate-shake {
            animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both infinite;
        }
        .shake-constant {
            animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both infinite;
        }
        @keyframes fall {
            0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
        .animate-fall {
            animation-name: fall;
            animation-timing-function: linear;
        }
        @keyframes firework {
            0% { transform: scale(1); opacity: 1; }
            100% { transform: scale(3); opacity: 0; }
        }
        .animate-firework {
            animation: firework 1s ease-out infinite;
        }
      `}</style>
    </div>
  );
};

export default CastleEvents;

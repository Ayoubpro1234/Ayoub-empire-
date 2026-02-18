
import React, { useState, useEffect } from 'react';
import { URGE_QUOTES } from '../constants';

interface EmergencyModeProps {
  onClose: () => void;
}

const EmergencyMode: React.FC<EmergencyModeProps> = ({ onClose }) => {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [quote, setQuote] = useState('');
  const [timeLeft, setTimeLeft] = useState(20); // 20 seconds forced pause

  useEffect(() => {
    // Pick random quote
    setQuote(URGE_QUOTES[Math.floor(Math.random() * URGE_QUOTES.length)]);

    // Breathing cycle
    const cycle = () => {
        setPhase('inhale');
        setTimeout(() => {
            setPhase('hold');
            setTimeout(() => {
                setPhase('exhale');
            }, 4000); // Hold 4s
        }, 4000); // Inhale 4s
    };
    
    cycle();
    const interval = setInterval(cycle, 12000); // Total 12s cycle (4+4+4)

    // Countdown timer
    const timer = setInterval(() => {
        setTimeLeft(prev => {
            if(prev <= 1) return 0;
            return prev - 1;
        });
    }, 1000);

    return () => {
        clearInterval(interval);
        clearInterval(timer);
    };
  }, []);

  const getPhaseText = () => {
      switch(phase) {
          case 'inhale': return 'شهيق...';
          case 'hold': return 'إمساك...';
          case 'exhale': return 'زفير...';
      }
  };

  const getPhaseColor = () => {
      switch(phase) {
          case 'inhale': return 'text-sky-300';
          case 'hold': return 'text-white';
          case 'exhale': return 'text-emerald-300';
      }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
       <div className="absolute inset-0 bg-blue-950/20 pointer-events-none"></div>
       
       {/* Background Ambient Glow */}
       <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] transition-all duration-[4000ms] ${phase === 'inhale' ? 'scale-125 opacity-40' : 'scale-100 opacity-20'}`}></div>

       {/* Breathing Visual */}
       <div className="relative mb-16 z-10">
           {/* Outer Ring */}
           <div className={`absolute inset-0 rounded-full border-2 border-blue-400/10 transition-all duration-[4000ms] ease-in-out ${phase === 'inhale' ? 'scale-150 opacity-0' : 'scale-100 opacity-50'}`}></div>
           
           {/* Main Circle */}
           <div className={`w-64 h-64 rounded-full border-4 flex items-center justify-center transition-all duration-[4000ms] ease-in-out shadow-[0_0_50px_rgba(56,189,248,0.2)] ${
               phase === 'inhale' ? 'scale-110 bg-sky-900/20 border-sky-500/50' : 
               phase === 'hold' ? 'scale-110 bg-sky-900/30 border-white/50' : 
               'scale-90 bg-slate-900/50 border-emerald-500/30'
           }`}>
               <span className={`text-3xl font-bold font-arabic transition-colors duration-1000 ${getPhaseColor()}`}>
                   {getPhaseText()}
               </span>
           </div>
       </div>

       {/* Quote */}
       <div className="text-center max-w-md mb-12 space-y-6 z-10">
           <h2 className="text-2xl md:text-3xl font-bold text-white font-arabic leading-relaxed drop-shadow-lg animate-in slide-in-from-bottom-4 fade-in duration-1000">
               "{quote}"
           </h2>
           <p className="text-slate-400 text-sm font-arabic bg-slate-900/50 py-2 px-4 rounded-full inline-block border border-slate-700">
               استعذ بالله وتنفس بعمق.. أنت في أمان
           </p>
       </div>

       {/* Exit Button */}
       <button 
         onClick={onClose}
         disabled={timeLeft > 0}
         className={`w-full max-w-xs py-4 rounded-2xl font-bold text-lg transition-all z-10 font-arabic ${
             timeLeft > 0 
             ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
             : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:scale-[1.02] active:scale-95 border border-emerald-400/50'
         }`}
       >
         {timeLeft > 0 ? `انتظر ${timeLeft} ثانية` : 'أنا مسيطر الآن (خروج)'}
       </button>

    </div>
  );
};

export default EmergencyMode;


import React, { useState, useEffect, useRef } from 'react';
import { Task } from '../types';

interface OathModalProps {
  onConfirm: () => void;
  onCancel: () => void;
  task: Task;
}

const OathModal: React.FC<OathModalProps> = ({ onConfirm, onCancel, task }) => {
  const [isSlashing, setIsSlashing] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Sword slash sound
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.m4a');
  }, []);

  const handleConfirm = () => {
    audioRef.current?.play().catch(e => console.error("Audio play failed", e));
    setIsSlashing(true);
    setTimeout(onConfirm, 500);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-8">
      <div className={`relative max-w-sm w-full bg-slate-900 border-2 border-amber-500 rounded-[3rem] p-10 text-center shadow-[0_0_100px_rgba(251,191,36,0.2)] transition-all ${isSlashing ? 'scale-110' : 'animate-in zoom-in'}`}>
        
        {isSlashing && (
          <div className="absolute inset-0 flex items-center justify-center z-50 overflow-hidden rounded-[3rem]">
            <div className="w-full h-2 bg-white animate-sword shadow-[0_0_40px_white]"></div>
          </div>
        )}

        <div className="w-24 h-24 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-amber-500/30">
          <span className="text-5xl">⚔️</span>
        </div>

        <h2 className="text-3xl font-royal text-amber-500 mb-6 gold-text-glow">عهد الصادقين</h2>
        
        <p className="text-xl text-amber-50 font-arabic leading-relaxed mb-10 px-4">
          أتقسم بالله يا بطل أنك أديت مهمة <span className="text-amber-400 font-bold">({task.title})</span> على أكمل وجه؟
        </p>

        <div className="space-y-4">
          <button
            onClick={handleConfirm}
            className="w-full py-5 bg-gradient-to-r from-amber-600 to-amber-700 text-white font-royal text-3xl rounded-2xl shadow-2xl active:scale-95 transition-all"
          >
            والله سويتها
          </button>
          
          <button
            onClick={onCancel}
            className="text-slate-500 font-arabic text-lg hover:text-amber-500 transition-colors"
          >
            تراجع.. سأكملها الآن
          </button>
        </div>
      </div>
    </div>
  );
};

export default OathModal;

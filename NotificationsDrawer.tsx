
import React from 'react';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSendOrder: (text: string) => void;
}

const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({ isOpen, onClose, onSendOrder }) => {
  const royalOrders = [
    { text: "يا جنود الإمبراطورية.. حان وقت الصلاة! 🕌", icon: "⚔️" },
    { text: "القلعة تحت هجوم الشياطين! أصلحوا الأسوار فوراً! 🏰", icon: "🚨" },
    { text: "استعدوا لغزوة العلم.. المذاكرة هي سلاحنا! 📖", icon: "✨" },
    { text: "بوركت جهودكم يا حماة العرش، استمروا! 🏆", icon: "🦁" },
    { text: "أين أنتم يا جنود؟ العرش يناديكم! 📣", icon: "🔥" }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-end">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-80 h-full bg-slate-900 border-l border-amber-500/30 shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col animate-in slide-in-from-left duration-300">
        <div className="p-6 border-b border-amber-500/20 bg-slate-950/50 flex items-center justify-between">
          <div className="flex flex-col">
            <h2 className="text-xl font-bold font-arabic text-amber-500">مركز الأوامر</h2>
            <span className="text-[10px] text-slate-400 font-arabic uppercase tracking-widest">Grandmaster Hub</span>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white text-2xl">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <h3 className="text-xs font-bold font-arabic text-slate-500 uppercase px-2">أوامر ملكية جاهزة</h3>
          {royalOrders.map((order, idx) => (
            <button
              key={idx}
              onClick={() => onSendOrder(order.text)}
              className="w-full text-right p-4 rounded-xl bg-slate-800/50 border border-amber-500/10 hover:border-amber-500/40 hover:bg-slate-800 transition-all flex items-start gap-3 group"
            >
              <span className="flex-1 font-arabic text-amber-50 text-sm leading-relaxed group-hover:text-amber-400">
                {order.text}
              </span>
              <span className="text-xl">{order.icon}</span>
            </button>
          ))}
          
          <div className="mt-8 p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10">
            <p className="text-[10px] font-arabic text-amber-500/60 leading-relaxed text-center italic">
              "كلماتك هي الوقود الذي يحرك قلوب الجنود في ساحة المعركة."
            </p>
          </div>
        </div>

        <div className="p-6 bg-slate-950/50 border-t border-amber-500/20">
          <button 
            className="w-full py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-400 font-arabic text-xs hover:bg-slate-700 transition-colors"
            disabled
          >
            إرسال إشعار دفع (قريباً)
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationsDrawer;

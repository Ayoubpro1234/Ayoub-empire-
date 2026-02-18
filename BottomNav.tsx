
import React from 'react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdmin?: boolean; 
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { 
        id: 'progress', 
        label: 'الرئيسية', 
        icon: 'fa-solid fa-house' 
    },
    { 
        id: 'leaderboard', 
        label: 'التصنيف', 
        icon: 'fa-solid fa-trophy' 
    },
    { 
        id: 'tasks', 
        label: 'المهام', 
        icon: 'fa-solid fa-scroll'
    },
    { 
        id: 'castle', 
        label: 'القلعة', 
        icon: 'fa-brands fa-fort-awesome'
    },
    { 
        id: 'chat', 
        label: 'الديوان', 
        icon: 'fa-solid fa-comments'
    },
    { 
        id: 'admin', 
        label: 'القيادة', 
        icon: 'fa-solid fa-chess-king'
    },
    { 
        id: 'profile', 
        label: 'ملفي', 
        icon: 'fa-solid fa-user' 
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900 border-t border-slate-800 px-2 pb-6 pt-3 shadow-lg">
      <div 
        className="flex items-center justify-between max-w-lg mx-auto overflow-x-auto gap-1 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {tabs.map((tab) => {
           const isActive = activeTab === tab.id;
           return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group flex flex-col items-center justify-center p-2 min-w-[50px] transition-all duration-300 flex-shrink-0 relative ${
                  isActive ? '-translate-y-2' : 'hover:-translate-y-1'
                }`}
              >
                <div className={`relative w-8 h-8 mb-1 flex items-center justify-center text-lg transition-all duration-300 ${isActive ? 'text-amber-500 scale-110' : 'text-slate-500 group-hover:text-slate-300'}`}>
                    <i className={tab.icon}></i>
                </div>
                
                <span className={`text-[9px] font-bold font-arabic transition-colors ${
                  isActive ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'
                }`}>
                  {tab.label}
                </span>

                {/* Active Indicator Dot */}
                {isActive && (
                    <div className="absolute -bottom-1 w-1 h-1 bg-amber-500 rounded-full"></div>
                )}
              </button>
           );
        })}
      </div>
    </div>
  );
};

export default BottomNav;

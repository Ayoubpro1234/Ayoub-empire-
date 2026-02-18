
import React from 'react';
import { Task } from '../types';

interface TasksViewProps {
  tasks: Task[];
  dailyChallenge?: Task;
  completed: string[];
  onSelect: (t: Task) => void;
}

const TasksView: React.FC<TasksViewProps> = ({ tasks, dailyChallenge, completed, onSelect }) => {
  return (
    <div className="p-6 pt-8 animate-in fade-in slide-in-from-bottom-6 pb-32">
      <div className="text-center mb-8">
        <h2 className="text-5xl font-black text-[#FFD700] gold-text-glow font-arabic">مهام اليوم</h2>
        <div className="h-1.5 w-24 bg-[#FFD700] mx-auto mt-3 rounded-full opacity-50"></div>
        <p className="text-slate-400 mt-3 text-base">أنجز المهام لترفع رتبتك وتحمي القلعة</p>
      </div>

      <div className="space-y-6">
        {tasks.map(task => {
          const isDone = completed.includes(task.id);
          return (
            <button
              key={task.id}
              onClick={() => onSelect(task)}
              disabled={isDone}
              className={`w-full relative group overflow-hidden transition-all duration-300 ${
                isDone 
                ? 'opacity-60 grayscale cursor-default' 
                : 'hover:scale-[1.02] active:scale-95 cursor-pointer'
              }`}
            >
              <div className={`relative flex items-center p-5 rounded-3xl border-2 shadow-lg backdrop-blur-md ${
                isDone 
                  ? 'bg-slate-900/50 border-slate-700' 
                  : 'bg-[#1E3A8A]/20 border-[#FFD700]/10 hover:border-[#FFD700]/50 hover:bg-[#1E3A8A]/40'
              }`}>
                
                {/* Icon Box */}
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner shrink-0 transition-transform group-hover:rotate-6 ${
                    isDone ? 'bg-slate-800 text-slate-500' : 'bg-gradient-to-br from-slate-800 to-black text-[#FFD700] border border-[#FFD700]/30'
                }`}>
                  {isDone ? '✓' : task.icon}
                </div>

                {/* Content */}
                <div className="flex-1 mr-5 text-right">
                  <h3 className={`text-lg font-bold ${isDone ? 'text-slate-500 decoration-line-through' : 'text-white'}`}>
                    {task.title}
                  </h3>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    {task.rewardAmount > 0 && (
                        <span className={`text-[10px] px-2 py-1 rounded-lg font-bold uppercase tracking-wider ${
                            task.rewardType === 'iron' ? 'bg-slate-700 text-slate-300' : 
                            task.rewardType === 'wood' ? 'bg-amber-900/50 text-amber-200' : 
                            'bg-[#FFD700]/20 text-[#FFD700]'
                        }`}>
                            +{task.rewardAmount} {task.rewardType === 'iron' ? 'حديد' : task.rewardType === 'wood' ? 'خشب' : 'ذهب'}
                        </span>
                    )}
                    {task.vpReward > 0 && (
                        <span className="text-[10px] font-english text-blue-400 font-bold border border-blue-500/20 px-2 py-1 rounded-lg bg-blue-900/20">
                            +{task.vpReward} XP
                        </span>
                    )}
                  </div>
                </div>

                {/* Arrow / Action */}
                {!isDone && (
                    <div className="w-10 h-10 rounded-full bg-[#FFD700]/10 flex items-center justify-center text-[#FFD700] group-hover:bg-[#FFD700] group-hover:text-black transition-colors">
                        ←
                    </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TasksView;


import React, { useState } from 'react';

interface GuideProps {
  onClose: () => void;
  onSwitchTab: (tab: string) => void;
}

const Guide: React.FC<GuideProps> = ({ onClose, onSwitchTab }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "أهلاً بك يا بطل!",
      text: "في إمبراطورية أيوب، أنت تبني مجدك من خلال الانضباط والعمل الجاد.",
      icon: "fa-solid fa-hand-spock",
      action: () => onSwitchTab('home')
    },
    {
      title: "الرتبة والشرف",
      text: "أنت الآن جندي. أكمل المهام اليومية لترتقي وتصبح إمبراطوراً.",
      icon: "fa-solid fa-medal",
      action: () => onSwitchTab('home')
    },
    {
      title: "المهام اليومية",
      text: "الصلاة والعمل والمذاكرة هي مواردك الحقيقية. أنجزها لتجمع الذهب.",
      icon: "fa-solid fa-list-check",
      action: () => onSwitchTab('tasks')
    },
    {
      title: "احمِ القلعة",
      text: "إذا لم تدفع الضريبة اليومية (بإنجاز المهام)، ستنهار القلعة وتخسر تقدمك.",
      icon: "fa-brands fa-fort-awesome",
      action: () => onSwitchTab('home')
    },
    {
      title: "انطلق!",
      text: "العرش ينتظر من يستحقه. بالتوفيق!",
      icon: "fa-solid fa-rocket",
      action: () => {}
    }
  ];

  const currentStep = steps[step];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
      steps[step + 1].action();
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/90 flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-slate-900 border border-amber-500/30 rounded-2xl p-8 text-center shadow-2xl animate-in zoom-in duration-300">
        
        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl text-amber-500">
          <i className={currentStep.icon}></i>
        </div>

        <h2 className="text-xl font-bold text-white font-arabic mb-3">{currentStep.title}</h2>
        <p className="text-slate-400 text-sm leading-relaxed mb-8 font-arabic">
          {currentStep.text}
        </p>

        <div className="flex gap-2">
            <button 
                onClick={handleNext}
                className="flex-1 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl transition-colors"
            >
                {step === steps.length - 1 ? 'بدء اللعب' : 'التالي'}
            </button>
            
            {step < steps.length - 1 && (
                <button 
                    onClick={onClose}
                    className="px-4 py-3 text-slate-500 hover:text-white transition-colors"
                >
                    تخطي
                </button>
            )}
        </div>

        <div className="mt-6 flex justify-center gap-1">
            {steps.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full ${i === step ? 'bg-amber-500' : 'bg-slate-800'}`}></div>
            ))}
        </div>

      </div>
    </div>
  );
};

export default Guide;

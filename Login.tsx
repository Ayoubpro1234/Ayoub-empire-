
import React, { useState, useEffect, useRef } from 'react';
import { EMPIRE_NAME_AR } from '../constants';
import { User } from '../types';
import { auth, isConfigured } from '../firebaseConfig';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

interface LoginProps {
  onEnter: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onEnter }) => {
  const [stage, setStage] = useState<'splash' | 'login'>('splash');
  const [error, setError] = useState('');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const introAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    introAudioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.m4a');

    // Detect iOS
    const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(isIosDevice);

    // Detect Standalone (App Installed)
    const isInStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    setIsStandalone(isInStandaloneMode);

    // Handle PWA Install Prompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleStartGame = () => {
    introAudioRef.current?.play().catch(e => console.log("Audio blocked", e));
    setStage('login');
  };

  const handleInstallApp = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setDeferredPrompt(null);
        }
    } else {
        // Show manual instructions
        setShowInstallGuide(true);
    }
  };

  const handleGoogleLogin = async () => {
    if (!isConfigured || !auth) {
        setError("⚠️ مفاتيح Firebase مفقودة. لا يمكن تسجيل الدخول.");
        return;
    }
    const provider = new GoogleAuthProvider();
    try {
        await signInWithPopup(auth, provider);
        // State change is handled by onAuthStateChanged in App.tsx
    } catch (err: any) {
        console.error("Login failed", err);
        setError("فشل تسجيل الدخول: " + (err.message || "خطأ غير معروف"));
    }
  };

  // --- SPLASH SCREEN ---
  if (stage === 'splash') {
    return (
      <div 
        onClick={handleStartGame}
        className="fixed inset-0 z-[60] bg-slate-950 flex flex-col items-center justify-center cursor-pointer relative"
      >
        <div className="text-6xl mb-6 text-amber-500">
            <i className="fa-brands fa-fort-awesome"></i>
        </div>
        <h1 className="text-4xl font-black text-white font-arabic mb-2 tracking-tighter">
            {EMPIRE_NAME_AR}
        </h1>
        <p className="text-sm text-slate-500 font-english uppercase tracking-widest">Empire of Ayoub</p>
        
        <div className="mt-12 text-sm text-amber-500 animate-pulse">
            اضغط للدخول
        </div>

        {/* INSTALL BUTTON (Only visible if NOT installed) */}
        {!isStandalone && (
            <button 
                onClick={handleInstallApp}
                className="absolute bottom-12 bg-slate-800 border border-amber-500/50 text-amber-500 px-6 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 hover:bg-slate-700 transition-all z-50 animate-bounce"
            >
                <i className="fa-solid fa-download"></i>
                <span>تحميل التطبيق</span>
            </button>
        )}

        {/* INSTALL GUIDE MODAL */}
        {showInstallGuide && (
            <div className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-6" onClick={(e) => { e.stopPropagation(); setShowInstallGuide(false); }}>
                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full text-center relative" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setShowInstallGuide(false)} className="absolute top-2 right-4 text-slate-500 hover:text-white text-2xl">×</button>
                    <h3 className="text-xl font-bold text-white font-arabic mb-4">طريقة تثبيت التطبيق</h3>
                    
                    {isIOS ? (
                        <div className="space-y-4 text-slate-300 text-sm font-arabic">
                            <p>لتثبيت التطبيق على الآيفون:</p>
                            <ol className="list-decimal list-inside space-y-2 text-right dir-rtl px-2">
                                <li>اضغط على زر <strong>المشاركة (Share)</strong> <i className="fa-solid fa-share-from-square mx-1"></i> في أسفل المتصفح.</li>
                                <li>اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> <i className="fa-regular fa-square-plus mx-1"></i>.</li>
                                <li>اضغط <strong>إضافة (Add)</strong>.</li>
                            </ol>
                        </div>
                    ) : (
                        <div className="space-y-4 text-slate-300 text-sm font-arabic">
                             <p>لتثبيت التطبيق:</p>
                             <p>اضغط على قائمة المتصفح (ثلاث نقاط) ثم اختر <br/> <strong>Install App</strong> أو <strong>Add to Home Screen</strong>.</p>
                        </div>
                    )}
                    
                    <button onClick={() => setShowInstallGuide(false)} className="mt-6 w-full py-2 bg-amber-600 rounded-lg text-white font-bold">حسناً</button>
                </div>
            </div>
        )}
      </div>
    );
  }

  // --- LOGIN FORM ---
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 overflow-hidden animate-in fade-in duration-500">
      
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="max-w-md w-full mx-auto flex flex-col items-center pb-10">
          
          <div className="text-center mb-12">
            <h1 className="text-4xl font-black text-amber-500 font-arabic mb-2">
              {EMPIRE_NAME_AR}
            </h1>
            <p className="text-sm text-slate-400 font-arabic">سجل دخولك لتنافس على العرش</p>
          </div>

          <div className="w-full space-y-4">
             {error && (
                 <div className="bg-red-900/20 border border-red-500/50 text-red-400 text-xs p-3 rounded-xl text-center font-arabic">
                     {error}
                 </div>
             )}

             {!isConfigured && (
                 <div className="bg-slate-900 border border-amber-500/30 text-slate-300 text-xs p-4 rounded-xl text-left dir-ltr font-mono mb-4">
                     <p className="mb-2 text-amber-500 font-bold">⚠️ Setup Required:</p>
                     <p className="mb-2">Create a <span className="text-white">.env</span> file in the root folder with:</p>
                     <div className="bg-black p-2 rounded text-[10px] text-green-400 overflow-x-auto whitespace-pre">
                         VITE_FIREBASE_API_KEY=...<br/>
                         VITE_FIREBASE_AUTH_DOMAIN=...<br/>
                         VITE_FIREBASE_PROJECT_ID=...<br/>
                         ...
                     </div>
                 </div>
             )}

             <button 
                onClick={handleGoogleLogin}
                disabled={!isConfigured}
                className={`w-full font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-colors shadow-lg active:scale-95 ${
                    isConfigured 
                    ? 'bg-white text-slate-900 hover:bg-slate-100' 
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
             >
                 <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className={`w-6 h-6 ${!isConfigured && 'grayscale opacity-50'}`} alt="Google" />
                 <span>دخول سريع (Google)</span>
             </button>

             {/* Persistent Install Button for Login Screen */}
             {!isStandalone && (
                 <button 
                    onClick={handleInstallApp}
                    className="w-full mt-2 bg-slate-900 text-slate-400 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:text-white transition-colors border border-slate-800"
                 >
                     <i className="fa-solid fa-download"></i>
                     <span>تثبيت التطبيق على الجهاز</span>
                 </button>
             )}

             <p className="text-[10px] text-slate-600 text-center px-4 leading-relaxed mt-4">
                 يتم حفظ تقدمك سحابياً. لا توجد حسابات وهمية، المنافسة حقيقية.
             </p>
          </div>
        </div>
      </div>
      
        {/* INSTALL GUIDE MODAL (Reused for Login Stage) */}
        {showInstallGuide && (
            <div className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-6" onClick={() => setShowInstallGuide(false)}>
                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full text-center relative" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setShowInstallGuide(false)} className="absolute top-2 right-4 text-slate-500 hover:text-white text-2xl">×</button>
                    <h3 className="text-xl font-bold text-white font-arabic mb-4">طريقة تثبيت التطبيق</h3>
                    
                    {isIOS ? (
                        <div className="space-y-4 text-slate-300 text-sm font-arabic">
                            <p>لتثبيت التطبيق على الآيفون:</p>
                            <ol className="list-decimal list-inside space-y-2 text-right dir-rtl px-2">
                                <li>اضغط على زر <strong>المشاركة (Share)</strong> <i className="fa-solid fa-share-from-square mx-1"></i> في أسفل المتصفح.</li>
                                <li>اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> <i className="fa-regular fa-square-plus mx-1"></i>.</li>
                                <li>اضغط <strong>إضافة (Add)</strong>.</li>
                            </ol>
                        </div>
                    ) : (
                        <div className="space-y-4 text-slate-300 text-sm font-arabic">
                             <p>لتثبيت التطبيق:</p>
                             <p>اضغط على قائمة المتصفح (ثلاث نقاط) ثم اختر <br/> <strong>Install App</strong> أو <strong>Add to Home Screen</strong>.</p>
                        </div>
                    )}
                    
                    <button onClick={() => setShowInstallGuide(false)} className="mt-6 w-full py-2 bg-amber-600 rounded-lg text-white font-bold">حسناً</button>
                </div>
            </div>
        )}
    </div>
  );
};

export default Login;

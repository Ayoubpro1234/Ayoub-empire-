
import React, { useState, useRef, useEffect } from 'react';
import { User, ChatMessage } from '../types';
import { storage, isConfigured, db } from '../firebaseConfig';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { addDoc, collection } from 'firebase/firestore';

interface DiwanViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, channel: 'global' | 'tribe') => void;
  user: User;
}

const DiwanView: React.FC<DiwanViewProps> = ({ messages, onSendMessage, user }) => {
  const [inputText, setInputText] = useState('');
  const [channel, setChannel] = useState<'global' | 'tribe'>('global');
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);

  const displayMessages = messages.filter(m => (m.channel || 'global') === channel);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayMessages.length]);

  // Cleanup timer on unmount
  useEffect(() => {
      return () => {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      };
  }, []);

  const sendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;
    
    onSendMessage(inputText, channel);
    setInputText('');
  };

  // --- AUDIO RECORDING FUNCTIONS ---

  const startRecording = async () => {
      if (!isConfigured) {
          alert("التسجيل الصوتي غير متاح في الوضع التجريبي.");
          return;
      }
      if (channel !== 'tribe') {
          alert("التسجيل الصوتي متاح فقط في دردشة القبيلة!");
          return;
      }

      try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mediaRecorder = new MediaRecorder(stream);
          mediaRecorderRef.current = mediaRecorder;
          audioChunksRef.current = [];

          mediaRecorder.ondataavailable = (event) => {
              if (event.data.size > 0) {
                  audioChunksRef.current.push(event.data);
              }
          };

          mediaRecorder.onstop = handleStopRecording;

          mediaRecorder.start();
          setIsRecording(true);
          setRecordingTime(0);

          timerIntervalRef.current = setInterval(() => {
              setRecordingTime(prev => {
                  if (prev >= 30) {
                      stopRecording(); // Auto stop at 30s
                      return 30;
                  }
                  return prev + 1;
              });
          }, 1000);

      } catch (err) {
          console.error("Error accessing microphone:", err);
          alert("لا يمكن الوصول للميكروفون. تأكد من الصلاحيات.");
      }
  };

  const stopRecording = () => {
      if (mediaRecorderRef.current && isRecording) {
          mediaRecorderRef.current.stop();
          mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop()); // Stop stream
          setIsRecording(false);
          clearInterval(timerIntervalRef.current);
      }
  };

  const handleStopRecording = async () => {
      if (audioChunksRef.current.length === 0) return;

      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      // If recording was too short (under 1s), ignore
      if (audioBlob.size < 1000) {
          console.log("Audio too short, discarded.");
          return;
      }

      await uploadAudio(audioBlob);
  };

  const uploadAudio = async (blob: Blob) => {
      if (!user.tribeId && !user.tribe) {
           alert("يجب أن تكون في قبيلة لإرسال صوتيات.");
           return;
      }
      
      // Use tribe name as ID fallback if tribeId missing in mock data
      const tribeIdentifier = user.tribeId || user.tribe || 'general'; 
      const messageId = `audio_${Date.now()}_${user.id}`;
      const storageRef = ref(storage, `tribes/${tribeIdentifier}/voice/${messageId}.webm`);

      setIsUploading(true);
      try {
          await uploadBytes(storageRef, blob);
          const downloadUrl = await getDownloadURL(storageRef);

          // Create message directly in Firestore
          // Note: In App.tsx we used a helper for text, here we do it directly or need a prop.
          // Since onSendMessage only takes text, we need to adapt.
          // For now, we'll manually push to Firestore using the same collection structure
          
          const msg: ChatMessage = {
            id: Date.now().toString(),
            senderId: user.id,
            senderName: user.name,
            type: 'audio',
            audioUrl: downloadUrl,
            duration: recordingTime,
            timestamp: Date.now(),
            channel: 'tribe',
            rank: user.rank
          };

          await addDoc(collection(db, 'messages'), msg);

      } catch (error) {
          console.error("Error uploading audio:", error);
          alert("فشل رفع الرسالة الصوتية.");
      } finally {
          setIsUploading(false);
      }
  };

  const formatTime = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 pb-20">
      
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 pt-2 pb-0">
         <div className="flex border-b border-slate-800">
             <button 
                onClick={() => setChannel('global')}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-all ${
                    channel === 'global' ? 'border-amber-500 text-amber-500' : 'border-transparent text-slate-500'
                }`}
             >
                العالمي
             </button>
             <button 
                onClick={() => setChannel('tribe')}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-all ${
                    channel === 'tribe' ? 'border-amber-500 text-amber-500' : 'border-transparent text-slate-500'
                }`}
             >
                القبيلة
             </button>
         </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {displayMessages.length === 0 && (
            <div className="text-center text-slate-600 text-xs mt-10">
                لا توجد رسائل هنا.
            </div>
        )}
        
        {displayMessages.map((m) => {
          const isMe = m.senderId === user.id;
          return (
            <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div 
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                  m.isKingsShout 
                    ? 'bg-amber-900/30 border border-amber-500/50 text-amber-100 shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
                    : isMe 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : 'bg-slate-800 text-slate-200 rounded-bl-none'
                }`}
              >
                {!isMe && (
                  <span className={`text-[10px] font-bold block mb-1 ${m.isKingsShout ? 'text-amber-500' : 'text-slate-400'}`}>
                    {m.senderName} {m.isKingsShout && '👑'}
                  </span>
                )}
                
                {/* CONTENT: TEXT or AUDIO */}
                {m.type === 'audio' && m.audioUrl ? (
                    <div className="flex items-center gap-2 min-w-[200px] py-1">
                        <audio controls src={m.audioUrl} className="w-full h-8 max-w-[220px]" />
                        <span className="text-[10px] opacity-70 whitespace-nowrap">{m.duration}s</span>
                    </div>
                ) : (
                    <p>{m.text}</p>
                )}

              </div>
              <span className="text-[9px] text-slate-600 px-1 mt-1">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' })}
              </span>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-slate-900 p-3 border-t border-slate-800">
          
          {/* Recording UI Overlay */}
          {isRecording && (
              <div className="flex items-center justify-between bg-red-900/20 border border-red-500/30 rounded-xl p-3 mb-2 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-red-400 font-bold font-mono">{formatTime(recordingTime)} / 0:30</span>
                  </div>
                  <button onClick={stopRecording} className="text-xs bg-red-600 text-white px-3 py-1 rounded-lg font-bold">
                      إيقاف وإرسال
                  </button>
              </div>
          )}

          {isUploading && (
              <div className="text-center text-xs text-blue-400 mb-2 animate-pulse">
                  جاري رفع الرسالة الصوتية...
              </div>
          )}

          <form onSubmit={sendMessage} className="flex gap-2 items-center">
              
              {/* Mic Button (Only visible if Tribe channel & not recording) */}
              {!isRecording && channel === 'tribe' && (
                  <button 
                    type="button"
                    onClick={startRecording}
                    className="w-10 h-10 bg-slate-800 hover:bg-slate-700 rounded-full flex items-center justify-center text-slate-300 transition-all active:scale-90 border border-slate-700"
                  >
                      <i className="fa-solid fa-microphone"></i>
                  </button>
              )}

              <input 
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isRecording ? "جاري التسجيل..." : "اكتب رسالة..."}
                disabled={isRecording}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-full px-4 py-2 text-white text-sm outline-none focus:border-amber-500 disabled:opacity-50"
              />
              
              <button 
                 type="submit"
                 disabled={isRecording || !inputText.trim()}
                 className="w-10 h-10 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-full flex items-center justify-center text-white transition-all active:scale-90"
               >
                 <i className="fa-solid fa-paper-plane text-xs"></i>
               </button>
          </form>
      </div>
    </div>
  );
};

export default DiwanView;

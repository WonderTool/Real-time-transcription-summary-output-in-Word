
import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';

interface VoiceRecorderProps {
  onRecordingComplete: (file: File) => void;
  disabled: boolean;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onRecordingComplete, disabled }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const file = new File([audioBlob], `錄音檔_${new Date().getTime()}.webm`, { type: 'audio/webm' });
        onRecordingComplete(file);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('錄音啟動失敗:', err);
      alert('無法存取麥克風，請檢查權限設定。');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full">
      <div className={`
        relative border-2 rounded-2xl p-6 transition-all overflow-hidden
        ${isRecording ? 'border-red-400 bg-red-50/30' : 'border-indigo-100 bg-white hover:bg-indigo-50/30'}
      `}>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center">
            <div className={`p-3 rounded-full mr-4 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-indigo-100'}`}>
              <Mic className={`w-6 h-6 ${isRecording ? 'text-white' : 'text-indigo-600'}`} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">
                {isRecording ? '正在錄音中...' : '現場即時錄音'}
              </h3>
              <p className="text-xs text-slate-500">
                {isRecording ? `錄製時長：${formatTime(recordingTime)}` : '點擊按鈕啟動麥克風錄製'}
              </p>
            </div>
          </div>

          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={disabled}
            className={`
              px-6 py-2.5 rounded-xl font-bold flex items-center transition-all
              ${isRecording 
                ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-200' 
                : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {isRecording ? (
              <><Square className="w-4 h-4 mr-2 fill-current" /> 停止錄音</>
            ) : (
              <><Mic className="w-4 h-4 mr-2" /> 開始錄音</>
            )}
          </button>
        </div>
        
        {isRecording && (
          <div className="absolute bottom-0 left-0 h-1 bg-red-500 w-full animate-[loading_2s_linear_infinite]"></div>
        )}
      </div>
    </div>
  );
};

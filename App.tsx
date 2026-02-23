
import React, { useState } from 'react';
import { AudioUploader } from './components/AudioUploader';
import { VoiceRecorder } from './components/VoiceRecorder';
import { TranscriptionDisplay } from './components/TranscriptionDisplay';
import { transcribeAudio } from './services/geminiService';
import { AppStatus, TranscriptionResponse, TranscriptionLanguage } from './types';
import { BrainCircuit, Loader2, Mic2, AlertCircle, Clock, Info, Tag, Languages } from 'lucide-react';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<TranscriptionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [audioContext, setAudioContext] = useState<string>('');
  const [meetingTitle, setMeetingTitle] = useState<string>('');
  const [language, setLanguage] = useState<TranscriptionLanguage>(TranscriptionLanguage.ZH);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setResult(null);
  };

  const handleClear = () => {
    setFile(null);
    setResult(null);
    setStatus(AppStatus.IDLE);
    setError(null);
    setAudioContext('');
    setMeetingTitle('');
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleTranscribe = async () => {
    if (!file) return;

    setStatus(AppStatus.LOADING);
    setError(null);
    setResult(null);

    try {
      const base64 = await fileToBase64(file);
      const contextWithTitle = meetingTitle 
        ? `會議主旨：${meetingTitle}\n${audioContext}` 
        : audioContext;
      const transcription = await transcribeAudio(base64, file.type || 'audio/mpeg', language, contextWithTitle);
      setResult(transcription);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      setError(err.message || '轉錄過程中發生錯誤');
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <header className="text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 mb-4">
          <BrainCircuit className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Gemini Audio Transcriber
        </h1>
        <p className="mt-4 text-lg text-slate-500 font-medium">
          自動辨識語音、區分說話者，並智慧生成會議摘要與待辦清單。
        </p>
      </header>

      <main className="space-y-8">
        <div className="glass border border-white rounded-3xl p-8 shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Mic2 className="w-5 h-5 text-indigo-600 mr-2" />
              <h2 className="text-xl font-bold text-slate-800">音訊輸入與設定</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">方式一：上傳檔案</label>
              <AudioUploader 
                onFileSelect={handleFileSelect}
                selectedFile={file}
                onClear={handleClear}
                disabled={status === AppStatus.LOADING}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">方式二：即時錄音</label>
              <VoiceRecorder 
                onRecordingComplete={handleFileSelect}
                disabled={status === AppStatus.LOADING}
              />
            </div>
          </div>

          <div className="space-y-6 border-t border-slate-100 pt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
                  <Tag className="w-4 h-4 mr-1.5 text-indigo-500" />
                  會議主旨 (將用於檔案命名)
                </label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  placeholder="例如：2024 行銷預算會議"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  disabled={status === AppStatus.LOADING}
                />
              </div>

              <div>
                <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
                  <Languages className="w-4 h-4 mr-1.5 text-indigo-500" />
                  轉錄語言
                </label>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setLanguage(TranscriptionLanguage.ZH)}
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all ${language === TranscriptionLanguage.ZH ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    繁體中文
                  </button>
                  <button
                    onClick={() => setLanguage(TranscriptionLanguage.EN)}
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all ${language === TranscriptionLanguage.EN ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    English
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
                <Info className="w-4 h-4 mr-1.5 text-indigo-500" />
                音訊背景資訊
              </label>
              <textarea
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                rows={3}
                placeholder="例如：參與者有王小明。會議目的是討論..."
                value={audioContext}
                onChange={(e) => setAudioContext(e.target.value)}
                disabled={status === AppStatus.LOADING}
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start text-red-600 animate-in fade-in zoom-in duration-300">
              <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <button
              onClick={handleTranscribe}
              disabled={!file || status === AppStatus.LOADING}
              className={`px-8 py-3.5 rounded-xl font-bold text-lg flex items-center transition-all shadow-md ${(!file || status === AppStatus.LOADING) ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0 shadow-indigo-100'}`}
            >
              {status === AppStatus.LOADING ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  分析並摘要中...
                </>
              ) : (
                '開始生成逐字稿與摘要'
              )}
            </button>
          </div>

          {status === AppStatus.LOADING && (
            <div className="mt-6 text-center space-y-3">
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full w-2/3 animate-[loading_2s_ease-in-out_infinite]"></div>
              </div>
              <p className="text-sm text-slate-500 font-medium flex items-center justify-center">
                <Clock className="w-4 h-4 mr-2 animate-pulse" />
                正在進行轉錄與總結，完成後將自動匯出 Word...
              </p>
            </div>
          )}
        </div>

        {result && (
          <TranscriptionDisplay 
            segments={result.segments} 
            rawText={result.rawText} 
            summary={result.summary}
            meetingTitle={meetingTitle}
            autoExport={true}
          />
        )}
      </main>

      <footer className="mt-16 pt-8 border-t border-slate-200 text-center text-slate-400 text-sm">
        <p>© 2024 Gemini Audio Transcriber Pro. Powered by Gemini 3 Flash.</p>
      </footer>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
}

export default App;


import React, { useRef } from 'react';
import { Upload, Music, X } from 'lucide-react';

interface AudioUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
  disabled: boolean;
}

export const AudioUploader: React.FC<AudioUploaderProps> = ({
  onFileSelect,
  selectedFile,
  onClear,
  disabled
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('audio/') || file.name.endsWith('.mp3') || file.name.endsWith('.wav') || file.name.endsWith('.m4a')) {
        onFileSelect(file);
      } else {
        alert('請選擇有效的音訊檔案 (MP3, WAV, M4A...)');
      }
    }
  };

  const triggerInput = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div 
          onClick={triggerInput}
          className={`
            border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all cursor-pointer
            ${disabled ? 'opacity-50 border-slate-200 bg-slate-50 cursor-not-allowed' : 'border-indigo-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/50'}
          `}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="audio/*" 
            className="hidden" 
          />
          <div className="bg-indigo-100 p-4 rounded-full mb-4">
            <Upload className="w-8 h-8 text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800">點擊或拖放音訊檔案</h3>
          <p className="text-sm text-slate-500 mt-2">支援 MP3, WAV, M4A 等多種格式</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center shadow-sm">
          <div className="bg-indigo-100 p-3 rounded-xl mr-4">
            <Music className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{selectedFile.name}</p>
            <p className="text-xs text-slate-500 mt-0.5">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
          </div>
          <button 
            onClick={onClear}
            disabled={disabled}
            className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

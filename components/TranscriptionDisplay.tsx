
import React, { useEffect, useRef } from 'react';
import { TranscribedSegment } from '../types';
import { Copy, Download, FileText, ListChecks, LayoutDashboard, FileType } from 'lucide-react';

interface TranscriptionDisplayProps {
  segments: TranscribedSegment[];
  rawText: string;
  summary?: string;
  meetingTitle?: string;
  autoExport?: boolean;
}

export const TranscriptionDisplay: React.FC<TranscriptionDisplayProps> = ({ 
  segments, 
  rawText, 
  summary, 
  meetingTitle,
  autoExport = false
}) => {
  const hasAutoExported = useRef(false);

  const formatSummaryForWord = (text: string) => {
    if (!text) return '無內容';
    let cleanText = text.replace(/^[#\s]+/gm, '');
    let formatted = cleanText
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/^\* (.*$)/gim, '• $1')
      .replace(/^- (.*$)/gim, '• $1');

    const lines = formatted.split('\n')
      .map(line => line.trim())
      .map(line => line.length === 0 ? '<br>' : line);

    return lines.join('<br>');
  };

  const downloadAsWord = () => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
    const fileName = `${meetingTitle || ''}會議紀錄_${dateStr}.doc`;

    const formattedSummary = formatSummaryForWord(summary || '');
    const transcriptHtml = segments.map(s => `
      <p style="margin-bottom: 2px; font-size: 11pt; padding: 0;">
        <span style="color: #6366f1; font-weight: bold; font-family: 'Courier New', monospace;">[${s.timestamp}]</span> 
        <span style="font-weight: bold; color: #334155;">${s.speaker}:</span> 
        <span>${s.text}</span>
      </p>
    `).join('');

    const contentHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <style>
          body { font-family: '微軟正黑體', 'Microsoft JhengHei', sans-serif; line-height: 1.3; color: #333; }
          h1 { color: #1e1b4b; text-align: center; margin-bottom: 15px; font-size: 18pt; }
          h2 { color: #4338ca; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 15px; font-size: 14pt; font-weight: bold; }
          .meta-info { margin-bottom: 15px; padding: 10px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; }
          .summary-content { font-size: 11pt; line-height: 1.4; }
          .transcript-box { margin-top: 10px; }
          strong { color: #1e1b4b; }
        </style>
      </head>
      <body>
        <h1>會議紀錄報告</h1>
        <div class="meta-info">
          <p style="margin: 0;"><strong>會議主旨：</strong> ${meetingTitle || '未指定'}</p>
          <p style="margin: 2px 0 0 0;"><strong>會議日期：</strong> ${now.toLocaleDateString()}</p>
        </div>
        <h2>一、 會議總結與待辦事項</h2>
        <div class="summary-content">${formattedSummary}</div>
        <div style="border-top: 1px solid #e2e8f0; margin: 20px 0;"></div>
        <h2>二、 逐字稿內容</h2>
        <div class="transcript-box">${transcriptHtml}</div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', contentHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (autoExport && segments.length > 0 && !hasAutoExported.current) {
      downloadAsWord();
      hasAutoExported.current = true;
    }
  }, [autoExport, segments]);

  const copyToClipboard = () => {
    const transcriptText = segments.map(s => `[${s.timestamp}] ${s.speaker}: ${s.text}`).join('\n');
    const header = meetingTitle ? `會議主旨：${meetingTitle}\n\n` : '';
    const combined = `${header}【會議總結與待辦事項】\n${summary || '無摘要'}\n\n--------------------------------\n\n【逐字稿內容】\n${transcriptText}`;
    navigator.clipboard.writeText(combined);
    alert('已複製內容到剪貼簿！');
  };

  if (segments.length === 0 && !summary) return null;

  return (
    <div className="mt-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 flex items-center">
          <LayoutDashboard className="w-5 h-5 mr-2 text-indigo-600" />
          分析與轉錄結果
        </h2>
        <div className="flex space-x-2">
          <button 
            onClick={copyToClipboard}
            className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 bg-white border border-slate-200 rounded-lg shadow-sm hover:border-indigo-200 transition-all"
          >
            <Copy className="w-4 h-4 mr-1.5" />
            複製內容
          </button>
          <button 
            onClick={downloadAsWord}
            className="flex items-center px-4 py-1.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-100 transition-all"
          >
            <FileType className="w-4 h-4 mr-1.5" />
            手動匯出 Word
          </button>
        </div>
      </div>

      {meetingTitle && (
        <div className="bg-slate-100 px-4 py-2 rounded-lg inline-block text-slate-700 font-semibold text-sm">
          主題：{meetingTitle}
        </div>
      )}

      {summary && (
        <div className="bg-gradient-to-br from-indigo-50/50 to-white border border-indigo-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-indigo-600/5 px-6 py-4 border-b border-indigo-100 flex items-center">
            <ListChecks className="w-5 h-5 mr-2 text-indigo-600" />
            <h3 className="font-bold text-indigo-900">會議總結與待辦事項</h3>
          </div>
          <div className="p-6">
            <div className="prose prose-slate prose-sm max-w-none prose-headings:text-indigo-900 prose-headings:font-bold prose-strong:text-indigo-700">
              <div className="whitespace-pre-wrap text-slate-700 leading-snug text-base">{summary}</div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center text-slate-800 font-bold">
          <FileText className="w-5 h-5 mr-2 text-slate-500" />
          逐字稿內容
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100 overflow-hidden">
          {segments.map((segment, index) => (
            <div key={index} className="p-4 hover:bg-slate-50/50 transition-colors group">
              <div className="flex items-start">
                <span className="text-xs font-mono font-bold text-indigo-500 bg-indigo-50 px-2 py-1 rounded mt-0.5 min-w-[60px] text-center">
                  {segment.timestamp}
                </span>
                <div className="ml-4">
                  <p className="text-sm font-bold text-slate-800 mb-0.5">{segment.speaker}</p>
                  <p className="text-slate-600 leading-snug text-base">{segment.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { TranscribedSegment, TranscriptionResponse, TranscriptionLanguage } from "../types";

export const transcribeAudio = async (
  audioBase64: string,
  mimeType: string,
  language: TranscriptionLanguage = TranscriptionLanguage.ZH,
  audioContext?: string
): Promise<TranscriptionResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const isEn = language === TranscriptionLanguage.EN;
  
  const formatExample = "[00:01] Speaker A: Content...";
  const precisionNote = isEn 
    ? "Please use standard timestamp format [mm:ss]." 
    : "請使用標準時間戳，格式為 [mm:ss]。";

  const contextSection = audioContext 
    ? `${isEn ? '### Background Information:' : '### 音訊背景資訊：'}\n${audioContext}\n\n${isEn ? 'Use this context to improve terminology accuracy.' : '請根據上述背景資訊輔助轉錄與總結。'}` 
    : "";

  const task1Prompt = isEn ? `
    Task 1: Transcription
    1. Identify speakers and label them as "Speaker A", "Speaker B", etc.
    2. Directly output the speaker name. DO NOT use Markdown bolding (e.g., **Speaker A**).
    3. ${precisionNote}
    4. Example: ${formatExample}
    5. Be as accurate as possible, including filler words.
  ` : `
    任務 1：轉錄逐字稿
    1. 辨識錄音中的每位說話者並標記為「說話者 A」、「說話者 B」等。
    2. 請直接輸出說話者名稱，嚴禁在名稱前後加上 Markdown 的加粗符號（如 **說話者 A**）。
    3. ${precisionNote}
    4. 輸出格式範例：${formatExample}
    5. 請儘可能準確地捕捉對話內容，包含語助詞（verbatim）。
  `;

  const task2Prompt = isEn ? `
    Task 2: Summary & Action Items
    After the transcript, add "---SUMMARY_START---" and provide a structured summary in English.
    Requirements:
    - No Markdown header symbols (#).
    - Use bold numbered labels like **1. Action Items**.
    - Starting from the second heading, add ONE newline above it.
    - Use bullet points (•) for all items.
    - Keep it compact with NO extra empty lines between items.
  ` : `
    任務 2：會議總結與待辦事項
    請在逐字稿結束後，加上分隔線「---SUMMARY_START---」，並產出一個結構化的會議總結（繁體中文）。
    總結格式要求：
    - 禁止使用任何 Markdown 標題語法（嚴禁出現 #）。
    - 區塊標題請使用「1.」等序號並加粗顯示（例如：**1. 待辦事項**）。
    - 從第二個小標題開始，請在該標題上方加入一個換行。
    - 所有內容請使用項目符號（•）。
    - 項目與項目之間不准有額外的空行。
  `;

  const prompt = `
    Please process this audio file:
    ${contextSection}
    ${task1Prompt}
    ${task2Prompt}
    Generate the entire response in ${isEn ? 'English' : 'Traditional Chinese'}.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: audioBase64,
            },
          },
          { text: prompt },
        ],
      },
    });

    const fullResponseText = response.text || '';
    const [transcriptPart, summaryPart] = fullResponseText.split('---SUMMARY_START---');
    
    const segments = parseTranscriptionText(transcriptPart.trim());

    return {
      segments,
      rawText: fullResponseText,
      summary: summaryPart?.trim(),
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error(isEn ? "Failed to transcribe audio." : "無法完成語音轉錄。");
  }
};

const parseTranscriptionText = (text: string): TranscribedSegment[] => {
  const lines = text.split('\n');
  const segments: TranscribedSegment[] = [];
  const regex = /\[(\d{1,3}:\d{2}(?:\.\d+)?)\]\s*([^：:]+)[：:]\s*(.*)/;

  lines.forEach(line => {
    const match = line.trim().match(regex);
    if (match) {
      segments.push({
        timestamp: match[1],
        speaker: match[2].trim().replace(/\*\*/g, ''), 
        text: match[3].trim(),
      });
    } else if (line.trim().length > 0 && !line.trim().startsWith('#') && !line.trim().startsWith('-')) {
      segments.push({
        timestamp: '--:--',
        speaker: 'Content',
        text: line.trim(),
      });
    }
  });

  return segments;
};


export interface TranscribedSegment {
  timestamp: string;
  speaker: string;
  text: string;
}

export interface TranscriptionResponse {
  segments: TranscribedSegment[];
  rawText: string;
  summary?: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum TranscriptionLanguage {
  ZH = 'zh-TW',
  EN = 'en-US'
}

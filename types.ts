export interface TextStyle {
  textColor?: string;
  backgroundColor?: string;
  isBold?: boolean;
  alignment?: 'left' | 'center' | 'right';
  fontSize?: number; // 預估的字體大小 (point)
}

export interface TextElement {
  text: string;
  role: 'title' | 'subtitle' | 'body' | 'other';
  // 邊界框: [ymin, xmin, ymax, xmax] 使用 0-100 的百分比表示
  box_2d: [number, number, number, number]; 
  style: TextStyle;
}

export interface SlideContent {
  elements: TextElement[];
  originalImage: string; // Base64 格式的圖片資料
}

export enum AppState {
  IDLE = 'IDLE',
  READING_PDF = 'READING_PDF',
  SELECTING_SLIDES = 'SELECTING_SLIDES',
  ANALYZING_AI = 'ANALYZING_AI',
  GENERATING_PPTX = 'GENERATING_PPTX',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface ProgressStatus {
  current: number;
  total: number;
  message: string;
}

export interface ProcessingError {
  message: string;
}

// 新增 AI 引擎提供者類型
export enum AiProvider {
  GEMINI = 'GEMINI',
  LOCAL = 'LOCAL'
}
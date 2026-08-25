export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface RecognitionResult {
  gesture: string;
  confidence: number;
  timestamp: number;
}

export interface TelemetryMetrics {
  fps: number;
  inferenceTimeMs: number;
  trackingConfidence: number;
  activeBackend: string;
  memoryUsageMb: number;
  handCount: number;
  bufferFillRatio: number;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  category: 'Greeting' | 'Social' | 'Animals' | 'Travel' | 'Activity';
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  keypointsSummary: string;
  iconName: string;
}

export interface TranscriptItem {
  id: string;
  speaker: 'Signer' | 'System' | 'User';
  text: string;
  timestamp: string;
  confidence?: number;
}

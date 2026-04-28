// src/types/Question.ts

interface QuestionRow {
  Language: string;
  Category: string;
  'ID (Question)': string;
  Question: string;
  'First sub-question': string;
  'Second sub-question': string;
  'Option A': string;
  'Option B': string;
  'Option C': string;
  'Option D': string;
  'Correct Answers': string;
  Explanation: string;
  'Have 2 variants': string;
  'Question Image': string;
  'Question Video': string;
}

interface ProcessedQuestion {
  id: string;
  category: string;
  hasTwoVariants: boolean;
  questionText: string;
  explanationText: string;
  formattedQuestionText: string;
  formattedExplanationText: string;
  hasValidData: boolean;
  issues: string[];
}

interface AudioFile {
  questionId: string;
  type: 'question' | 'explanation';
  filename: string;
  downloadUrl?: string;
  status: 'pending' | 'generating' | 'completed' | 'error';
  error?: string;
}

interface TTSResponse {
  error_code: number;
  error_summary: string;
  msg: string;
  audio_download_url?: string;
  audio_download_backup_url?: string;
  tts_task_characters_count?: number;
}

interface GenerationProgress {
  total: number;
  completed: number;
  current: string;
  percentage: number;
}


export type {
  QuestionRow,
  ProcessedQuestion,
  AudioFile,
  TTSResponse,
  GenerationProgress
};


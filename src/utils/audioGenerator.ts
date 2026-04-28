// AudioGenerator.tsx
import type { TTSResponse, AudioFile, ProcessedQuestion } from '../types/Question';

const TTS_API_URL = 'https://api.ttsmaker.com/v2/create-tts-order';
const RATE_LIMIT_DELAY = 1200; // 1.2 seconds between requests

export class AudioGenerator {
  private apiKey: string;
  private voiceId: number;
  private languageCode: string;
  private isPaused: boolean = false;

  constructor(apiKey: string, voiceId: number, languageCode: string = 'fr') {
    this.apiKey = apiKey;
    this.voiceId = voiceId;
    this.languageCode = languageCode;
  }

  async generateAudioFile(text: string, filename: string): Promise<string> {
    const payload = {
      api_key: this.apiKey,
      text: text,
      voice_id: this.voiceId,
      audio_format: 'mp3',
      audio_speed: 1.0,
      audio_volume: 1.0,
      audio_pitch: 1.0,
      audio_high_quality: 1
    };

    const response = await fetch(TTS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data: TTSResponse = await response.json();

    if (data.error_code !== 0) {
      throw new Error(data.error_summary || 'TTS generation failed');
    }

    if (!data.audio_download_url) {
      throw new Error('No download URL received from TTS service');
    }

    return data.audio_download_url;
  }

  async downloadFile(url: string, filename: string): Promise<void> {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to download: ${response.statusText}`);
    }

    const blob = await response.blob();
    
    // Create download link
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = filename;
    a.style.display = 'none';
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    window.URL.revokeObjectURL(downloadUrl);
  }

  async generateSingleAudio(
    questionId: string, 
    text: string, 
    type: 'question' | 'explanation'
  ): Promise<void> {
    const filename = `${questionId}_${type}_${this.languageCode}.mp3`;
    
    // Generate audio
    const downloadUrl = await this.generateAudioFile(text, filename);
    
    // Wait for rate limiting
    await this.sleep(RATE_LIMIT_DELAY);
    
    // Download file
    await this.downloadFile(downloadUrl, filename);
  }

  async generateAllAudio(
    questions: ProcessedQuestion[],
    onProgress: (progress: { completed: number; total: number; current: string }) => void,
    onFileComplete: (audioFile: AudioFile) => void,
    onError: (questionId: string, type: 'question' | 'explanation', error: string) => void
  ): Promise<void> {
    const validQuestions = questions.filter(q => q.hasValidData);
    const totalFiles = validQuestions.length * 2; // question + explanation
    let completed = 0;

    for (const question of validQuestions) {
      if (this.isPaused) {
        break;
      }

      // Generate question audio
      try {
        onProgress({ completed, total: totalFiles, current: `${question.id} - Question` });
        
        await this.generateSingleAudio(question.id, question.formattedQuestionText, 'question');
        
        completed++;
        onFileComplete({
          questionId: question.id,
          type: 'question',
          filename: `${question.id}_question_${this.languageCode}.mp3`,
          status: 'completed'
        });
        
        onProgress({ completed, total: totalFiles, current: `${question.id} - Question completed` });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        onError(question.id, 'question', errorMessage);
        completed++;
      }

      if (this.isPaused) {
        break;
      }

      // Generate explanation audio
      try {
        onProgress({ completed, total: totalFiles, current: `${question.id} - Explanation` });
        
        await this.generateSingleAudio(question.id, question.formattedExplanationText, 'explanation');
        
        completed++;
        onFileComplete({
          questionId: question.id,
          type: 'explanation',
          filename: `${question.id}_explanation_${this.languageCode}.mp3`,
          status: 'completed'
        });
        
        onProgress({ completed, total: totalFiles, current: `${question.id} - Explanation completed` });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        onError(question.id, 'explanation', errorMessage);
        completed++;
      }
    }
  }

  pause(): void {
    this.isPaused = true;
  }

  resume(): void {
    this.isPaused = false;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const testVoices = async (apiKey: string, languageCode: string = 'fr'): Promise<any[]> => {
  const response = await fetch(
    `https://api.ttsmaker.com/v2/get-voice-list?api_key=${apiKey}&language=${languageCode}`
  );

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();

  if (data.error_code !== 0) {
    throw new Error(data.error_summary || 'Failed to fetch voices');
  }

  return data.voices_detailed_list || [];
};
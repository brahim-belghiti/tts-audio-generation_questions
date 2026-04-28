import React, { useState, useRef } from 'react';
import { Play, Pause, Download, Settings, AlertCircle } from 'lucide-react';
import type { ProcessedQuestion, AudioFile } from '../types/Question';
import { AudioGenerator as AudioGeneratorClass, testVoices } from '../utils/audioGenerator';

interface AudioGeneratorProps {
  questions: ProcessedQuestion[];
  onBack: () => void;
}

export const AudioGenerator: React.FC<AudioGeneratorProps> = ({ questions, onBack }) => {
  const [apiKey, setApiKey] = useState('');
  const [voiceId, setVoiceId] = useState(700572);
  const [languageCode, setLanguageCode] = useState('fr');
  const [availableVoices, setAvailableVoices] = useState<any[]>([]);
  const [isLoadingVoices, setIsLoadingVoices] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0, current: '' });
  const [completedFiles, setCompletedFiles] = useState<AudioFile[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  
  const audioGeneratorRef = useRef<AudioGeneratorClass | null>(null);

  const validQuestions = questions.filter(q => q.hasValidData);

  const handleTestVoices = async () => {
    if (!apiKey.trim()) {
      setErrors(['Please enter your API key first']);
      return;
    }

    setIsLoadingVoices(true);
    setErrors([]);

    try {
      const voices = await testVoices(apiKey, languageCode);
      setAvailableVoices(voices);
      setErrors([]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch voices';
      setErrors([errorMessage]);
    } finally {
      setIsLoadingVoices(false);
    }
  };

  const handleStartGeneration = async () => {
    if (!apiKey.trim()) {
      setErrors(['Please enter your API key']);
      return;
    }

    if (validQuestions.length === 0) {
      setErrors(['No valid questions to process']);
      return;
    }

    setIsGenerating(true);
    setIsPaused(false);
    setErrors([]);
    setCompletedFiles([]);
    setProgress({ completed: 0, total: validQuestions.length * 2, current: '' });

    audioGeneratorRef.current = new AudioGeneratorClass(apiKey, voiceId, languageCode);

    try {
      await audioGeneratorRef.current.generateAllAudio(
        validQuestions,
        (progressData) => {
          setProgress(progressData);
        },
        (audioFile) => {
          setCompletedFiles(prev => [...prev, audioFile]);
        },
        (questionId, type, error) => {
          setErrors(prev => [...prev, `${questionId} (${type}): ${error}`]);
        }
      );

      setIsGenerating(false);
      setProgress(prev => ({ ...prev, current: 'Generation completed!' }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Generation failed';
      setErrors(prev => [...prev, errorMessage]);
      setIsGenerating(false);
    }
  };

  const handlePauseResume = () => {
    if (!audioGeneratorRef.current) return;

    if (isPaused) {
      audioGeneratorRef.current.resume();
      setIsPaused(false);
    } else {
      audioGeneratorRef.current.pause();
      setIsPaused(true);
    }
  };

  const progressPercentage = progress.total > 0 ? (progress.completed / progress.total) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Settings className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Audio Generation</h2>
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
        >
          ← Back to Preview
        </button>
      </div>

      {/* Configuration */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-md font-medium text-gray-900 mb-4">API Configuration</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-1">
              TTSMaker API Key
            </label>
            <input
              type="text"
              id="apiKey"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label htmlFor="languageCode" className="block text-sm font-medium text-gray-700 mb-1">
              Language Code
            </label>
            <select
              id="languageCode"
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="fr">French (fr)</option>
              <option value="en">English (en)</option>
              <option value="es">Spanish (es)</option>
              <option value="ar">Arabic (ar)</option>
              <option value="zh">Chinese (zh)</option>
              <option value="ro">Romanian (ro)</option>
              <option value="tr">Turkish (tr)</option>
              <option value="vi">Vietnamese (vi)</option>
              <option value="ta">Tamil (ta)</option>
              <option value="bn">Bengali (bn)</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="voiceId" className="block text-sm font-medium text-gray-700 mb-1">
              Voice ID
            </label>
            <input
              type="number"
              id="voiceId"
              value={voiceId}
              onChange={(e) => setVoiceId(parseInt(e.target.value) || 2599)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={handleTestVoices}
            disabled={isLoadingVoices || !apiKey.trim()}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoadingVoices && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
            <span>Get Voices for {languageCode.toUpperCase()}</span>
          </button>
        </div>

        {/* Available Voices */}
        {availableVoices.length > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Available French Voices:</h4>
            <div className="max-h-32 overflow-y-auto bg-gray-50 rounded-md p-3">
              {availableVoices.map((voice) => (
                <div key={voice.id} className="text-xs mb-1">
                  <button
                    onClick={() => setVoiceId(voice.id)}
                    className={`text-left hover:text-blue-600 ${voiceId === voice.id ? 'font-bold text-blue-600' : ''}`}
                  >
                    ID: {voice.id} - {voice.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Generation Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Generation Summary</h3>
        <div className="text-sm text-blue-700 space-y-1">
          <p>• Valid questions: {validQuestions.length}</p>
          <p>• Total files to generate: {validQuestions.length * 2} (question + explanation for each)</p>
          <p>• Estimated time: ~{Math.ceil(validQuestions.length * 2.5 / 60)} minutes</p>
          <p>• Rate limit: 1.2 seconds between API calls</p>
        </div>
      </div>

      {/* Generation Controls */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-md font-medium text-gray-900">Generation Controls</h3>
          <div className="flex space-x-3">
            <button
              onClick={handleStartGeneration}
              disabled={isGenerating || !apiKey.trim() || validQuestions.length === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Play className="h-4 w-4" />
              <span>Start Generation</span>
            </button>
            
            {isGenerating && (
              <button
                onClick={handlePauseResume}
                className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 flex items-center space-x-2"
              >
                {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {(isGenerating || completedFiles.length > 0) && (
          <div className="space-y-3">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>{progress.completed} of {progress.total} files completed</span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
            {progress.current && (
              <p className="text-sm text-gray-700">Current: {progress.current}</p>
            )}
          </div>
        )}
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <h3 className="text-sm font-medium text-red-800">Errors</h3>
          </div>
          <div className="space-y-1">
            {errors.map((error, index) => (
              <p key={index} className="text-sm text-red-700">• {error}</p>
            ))}
          </div>
        </div>
      )}

      {/* Completed Files */}
      {completedFiles.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Download className="h-5 w-5 text-green-600" />
            <h3 className="text-sm font-medium text-green-800">
              Completed Downloads ({completedFiles.length})
            </h3>
          </div>
          <div className="max-h-40 overflow-y-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {completedFiles.map((file, index) => (
                <div key={index} className="text-xs bg-white rounded px-2 py-1 border">
                  {file.filename}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
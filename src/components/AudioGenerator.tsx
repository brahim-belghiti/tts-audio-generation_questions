import React, { useState, useRef } from 'react';
import { Play, Pause, Download, Settings, AlertCircle, Loader2, ArrowLeft, TestTube } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import type { ProcessedQuestion, AudioFile } from '../types/Question';
import { AudioGenerator as AudioGeneratorClass, testVoices } from '../utils/audioGenerator';

interface AudioGeneratorProps {
  questions: ProcessedQuestion[];
  onBack: () => void;
}

export const AudioGenerator: React.FC<AudioGeneratorProps> = ({ questions, onBack }) => {
  const [apiKey, setApiKey] = useState('');
  const [voiceId, setVoiceId] = useState(147);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [isLoadingVoices, setIsLoadingVoices] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0, current: '' });
  const [completedFiles, setCompletedFiles] = useState<AudioFile[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  
  const audioGeneratorRef = useRef<AudioGeneratorClass | null>(null);

  const validQuestions = questions.filter(q => q.hasValidData);
  const estimatedTime = Math.ceil(validQuestions.length * 2.5 / 60); // 2.5s per file on average

  const handleTestVoices = async () => {
    if (!apiKey.trim()) {
      setErrors(['Please enter your API key first']);
      return;
    }

    setIsLoadingVoices(true);
    setErrors([]);

    try {
      const voices = await testVoices(apiKey);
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

    audioGeneratorRef.current = new AudioGeneratorClass(apiKey, voiceId);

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
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <div>
                <CardTitle>Audio Generation</CardTitle>
                <CardDescription>Configure and generate audio files</CardDescription>
              </div>
            </div>
            <Button variant="outline" onClick={onBack} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Preview
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* API Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">API Configuration</CardTitle>
          <CardDescription>Enter your TTSMaker API credentials</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">TTSMaker API Key</Label>
              <Input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your API key"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="voiceId">French Voice ID</Label>
              <Input
                id="voiceId"
                type="number"
                value={voiceId}
                onChange={(e) => setVoiceId(parseInt(e.target.value) || 147)}
                placeholder="147"
              />
            </div>
          </div>

          <Button
            onClick={handleTestVoices}
            disabled={isLoadingVoices || !apiKey.trim()}
            variant="outline"
            className="flex items-center gap-2"
          >
            {isLoadingVoices ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <TestTube className="h-4 w-4" />
            )}
            Test API & Get Voices
          </Button>

          {/* Available Voices */}
          {availableVoices.length > 0 && (
            <div className="space-y-2">
              <Label>Available French Voices:</Label>
              <Card>
                <CardContent className="max-h-32 overflow-y-auto p-3">
                  <div className="space-y-1">
                    {availableVoices.map((voice) => (
                      <Button
                        key={voice.id}
                        variant={voiceId === voice.id ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setVoiceId(voice.id)}
                        className="w-full justify-start text-xs h-auto p-2"
                      >
                        <div className="text-left">
                          <div className="font-medium">ID: {voice.id}</div>
                          <div className="text-muted-foreground truncate">{voice.name}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Generation Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generation Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="font-medium">Valid Questions</p>
              <p className="text-2xl font-bold text-primary">{validQuestions.length}</p>
            </div>
            <div>
              <p className="font-medium">Total Files</p>
              <p className="text-2xl font-bold text-primary">{validQuestions.length * 2}</p>
            </div>
            <div>
              <p className="font-medium">Estimated Time</p>
              <p className="text-2xl font-bold text-primary">~{estimatedTime}m</p>
            </div>
            <div>
              <p className="font-medium">Rate Limit</p>
              <p className="text-2xl font-bold text-primary">1.2s</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Generation Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generation Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Button
              onClick={handleStartGeneration}
              disabled={isGenerating || !apiKey.trim() || validQuestions.length === 0}
              className="flex items-center gap-2"
            >
              <Play className="h-4 w-4" />
              Start Generation
            </Button>
            
            {isGenerating && (
              <Button
                onClick={handlePauseResume}
                variant="outline"
                className="flex items-center gap-2"
              >
                {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                {isPaused ? 'Resume' : 'Pause'}
              </Button>
            )}
          </div>

          {/* Progress */}
          {(isGenerating || completedFiles.length > 0) && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{progress.completed} of {progress.total} files completed</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </div>
              {progress.current && (
                <p className="text-sm text-muted-foreground">Current: {progress.current}</p>
              )}
              {isPaused && (
                <Badge variant="outline" className="text-yellow-600">
                  Generation Paused
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Errors */}
      {errors.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p className="font-medium">Generation Errors:</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {errors.map((error, index) => (
                  <p key={index} className="text-sm">• {error}</p>
                ))}
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Completed Files */}
      {completedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Download className="h-4 w-4" />
              Completed Downloads ({completedFiles.length})
            </CardTitle>
            <CardDescription>
              Files have been automatically downloaded to your Downloads folder
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-40 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                {completedFiles.map((file, index) => (
                  <Badge key={index} variant="secondary" className="justify-start text-xs p-2">
                    {file.filename}
                  </Badge>
                ))}
              </div>
            </div>
            
            {completedFiles.length === validQuestions.length * 2 && (
              <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                  🎉 Generation Complete! All {completedFiles.length} files have been downloaded successfully.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
              
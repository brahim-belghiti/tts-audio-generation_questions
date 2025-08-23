// src/App.tsx
import { useState } from "react";
import { Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { CSVUploader } from "./components/CSVUploader";
import { DataPreview } from "./components/DataPreview";
import { AudioGenerator } from "./components/AudioGenerator";
import type { QuestionRow, ProcessedQuestion } from "./types/Question";
import { processQuestions } from "./utils/csvParser";
import { applyFormatting } from "./utils/textFormatter";

type AppStep = "upload" | "preview" | "generate";

function App() {
  const [currentStep, setCurrentStep] = useState<AppStep>("upload");
  const [rawData, setRawData] = useState<QuestionRow[]>([]);
  const [processedQuestions, setProcessedQuestions] = useState<ProcessedQuestion[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleDataLoaded = (data: QuestionRow[]) => {
    setError(null);
    setRawData(data);
    
    // Process and format the questions
    const processed = processQuestions(data);
    const formatted = applyFormatting(processed, data);
    
    setProcessedQuestions(formatted);
    setCurrentStep("preview");
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
  };

  const handleProceedToGeneration = () => {
    setCurrentStep("generate");
  };

  const handleBackToPreview = () => {
    setCurrentStep("preview");
  };

  const handleBackToUpload = () => {
    setCurrentStep("upload");
    setRawData([]);
    setProcessedQuestions([]);
    setError(null);
  };

  const getStepBadgeVariant = (step: AppStep, targetStep: AppStep): "default" | "secondary" | "outline" => {
    if (currentStep === targetStep) return 'default';
    if (
      (targetStep === 'upload' && rawData.length > 0) ||
      (targetStep === 'preview' && processedQuestions.length > 0)
    ) return 'secondary';
    return 'outline';
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo and Title */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="bg-primary p-2.5 rounded-xl shadow-lg">
                    <Mic className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full border-2 border-background animate-pulse" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">
                    TTS Audio Generator
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Generate multilingual audio for driving exam questions
                  </p>
                </div>
              </div>
            </div>

            {/* Center - Step Indicators */}
            <div className="hidden md:flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={getStepBadgeVariant(currentStep, 'upload')} 
                  className="h-8 w-8 rounded-full p-0 flex items-center justify-center"
                >
                  1
                </Badge>
                <span className="text-sm font-medium text-foreground">Upload</span>
              </div>
              
              <div className="h-px w-8 bg-border" />
              
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={getStepBadgeVariant(currentStep, 'preview')} 
                  className="h-8 w-8 rounded-full p-0 flex items-center justify-center"
                >
                  2
                </Badge>
                <span className="text-sm font-medium text-foreground">Preview</span>
              </div>
              
              <div className="h-px w-8 bg-border" />
              
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={getStepBadgeVariant(currentStep, 'generate')} 
                  className="h-8 w-8 rounded-full p-0 flex items-center justify-center"
                >
                  3
                </Badge>
                <span className="text-sm font-medium text-foreground">Generate</span>
              </div>
            </div>

            {/* Right side - Empty space for balance */}
            <div className="w-9" />
          </div>

          {/* Mobile Step Indicators */}
          <div className="md:hidden pb-4">
            <div className="flex items-center justify-center space-x-4">
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={getStepBadgeVariant(currentStep, 'upload')} 
                  className="h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  1
                </Badge>
                <span className="text-xs font-medium text-foreground">Upload</span>
              </div>
              
              <div className="h-px w-4 bg-border" />
              
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={getStepBadgeVariant(currentStep, 'preview')} 
                  className="h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  2
                </Badge>
                <span className="text-xs font-medium text-foreground">Preview</span>
              </div>
              
              <div className="h-px w-4 bg-border" />
              
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={getStepBadgeVariant(currentStep, 'generate')} 
                  className="h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  3
                </Badge>
                <span className="text-xs font-medium text-foreground">Generate</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 lg:px-8 py-8">
        <div className="mx-auto max-w-6xl">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <span>{error}</span>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setError(null)}
                    >
                      Dismiss
                    </Button>
                    {currentStep !== "upload" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleBackToUpload}
                      >
                        Start Over
                      </Button>
                    )}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Step Content */}
          <div className="space-y-6">
            {currentStep === "upload" && (
              <CSVUploader onDataLoaded={handleDataLoaded} onError={handleError} />
            )}

            {currentStep === "preview" && (
              <DataPreview
                questions={processedQuestions}
                rawData={rawData}
                onProceed={handleProceedToGeneration}
              />
            )}

            {currentStep === "generate" && (
              <AudioGenerator
                questions={processedQuestions}
                onBack={handleBackToPreview}
              />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 mt-16">
        <div className="container mx-auto px-4 lg:px-8 py-8">
          <div className="text-center space-y-2">
            <p className="text-sm font-medium text-foreground">TTS Audio Generator</p>
            <p className="text-xs text-muted-foreground">
              Powered by TTSMaker API • Generate French audio files with automatic pauses
            </p>
            <div className="flex items-center justify-center space-x-4 pt-2">
              <div className="flex items-center space-x-1">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs text-muted-foreground">Ready to generate</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
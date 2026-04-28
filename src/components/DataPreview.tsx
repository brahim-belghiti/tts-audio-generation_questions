// DataPreview.tsx
import React, { useState } from 'react';
import { Eye, CheckCircle, XCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

// Mock interfaces for demo - replace with your actual types
interface ProcessedQuestion {
  id: string;
  category: string;
  questionText: string;
  explanationText: string;
  hasValidData: boolean;
  hasTwoVariants: boolean;
  issues: string[];
}

interface QuestionRow {
  'First sub-question'?: string;
  'Second sub-question'?: string;
  'Option A'?: string;
  'Option B'?: string;
  'Option C'?: string;
  'Option D'?: string;
}

interface DataPreviewProps {
  questions: ProcessedQuestion[];
  rawData: QuestionRow[];
  onProceed: () => void;
}

// Mock utility function
const previewFormattedText = (data: QuestionRow) => ({
  question: `Formatted question text from: ${JSON.stringify(data, null, 2)}`,
  explanation: `Formatted explanation text...`
});

// Mock data for demo
const mockQuestions: ProcessedQuestion[] = [
  {
    id: 'LEG-1',
    category: 'Législation',
    questionText: 'Dois-je m\'arrêter pour proposer de l\'aide?',
    explanationText: 'Le marquage jaune indique un emplacement réservé aux bus ou aux cars, afin qu\'ils fassent monter ou descendre des voyageurs.',
    hasValidData: true,
    hasTwoVariants: false,
    issues: []
  },
  {
    id: 'LEG-2',
    category: 'Signalisation',
    questionText: 'Que signifie ce panneau?',
    explanationText: 'Les panneaux de danger sont généralement installés à environ 50 mètres de ce qu\'ils signalent.',
    hasValidData: true,
    hasTwoVariants: true,
    issues: []
  },
  {
    id: 'LEG-3',
    category: 'Circulation',
    questionText: '',
    explanationText: '',
    hasValidData: false,
    hasTwoVariants: false,
    issues: ['Missing question text', 'Missing explanation']
  }
];

const mockRawData: QuestionRow[] = [
  {
    'Option A': 'Oui',
    'Option B': 'Non'
  },
  {
    'First sub-question': 'En ville?',
    'Second sub-question': 'Sur autoroute?',
    'Option A': 'Arrêt obligatoire',
    'Option B': 'Ralentir',
    'Option C': 'Continuer',
    'Option D': 'Signaler'
  },
  {}
];

export const DataPreview: React.FC<DataPreviewProps> = ({ 
  questions = mockQuestions, 
  rawData = mockRawData, 
  onProceed = () => console.log('Proceed clicked')
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showFormatted, setShowFormatted] = useState(false);

  const validQuestions = questions.filter(q => q.hasValidData);
  const invalidQuestions = questions.filter(q => !q.hasValidData);
  
  const selectedQuestion = questions[selectedIndex];
  const selectedRawData = rawData[selectedIndex];
  const formattedPreview = selectedRawData ? previewFormattedText(selectedRawData) : null;

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Header Card */}
      <Card className="border-0 shadow-sm bg-card">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Eye className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl font-semibold text-foreground">
                  Data Preview & Validation
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground mt-1">
                  Review your questions before generation
                </CardDescription>
              </div>
            </div>
            <Button 
              onClick={onProceed}
              disabled={validQuestions.length === 0}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-6"
              size="lg"
            >
              Proceed to Generation ({validQuestions.length} valid)
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-xl">
                <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Valid Questions</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">
                  {validQuestions.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-xl">
                <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Invalid Questions</p>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-1">
                  {invalidQuestions.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-xl">
                <AlertTriangle className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Two-Variant Questions</p>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                  {questions.filter(q => q.hasTwoVariants).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Question Navigator */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold">Question Navigator</CardTitle>
          <CardDescription>Click on any question to preview its content</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {questions.map((question, index) => (
              <Button
                key={question.id}
                onClick={() => setSelectedIndex(index)}
                variant={selectedIndex === index ? "default" : "outline"}
                size="sm"
                className={cn(
                  "text-xs font-medium transition-all duration-200",
                  selectedIndex === index 
                    ? "bg-primary text-primary-foreground shadow-sm" 
                    : "hover:bg-accent",
                  !question.hasValidData && "border-destructive/50 text-destructive hover:bg-destructive/10"
                )}
              >
                {question.id}
                {question.hasTwoVariants && (
                  <span className="ml-1" role="img" aria-label="Two variants">📝</span>
                )}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Selected Question Details */}
      {selectedQuestion && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">
                  Question Details: {selectedQuestion.id}
                </CardTitle>
                <CardDescription className="mt-1">
                  {selectedQuestion.category} • Files: {selectedQuestion.id}_question_fr.mp3, {selectedQuestion.id}_explanation_fr.mp3
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="show-formatted"
                  checked={showFormatted}
                  onCheckedChange={setShowFormatted}
                />
                <Label htmlFor="show-formatted" className="text-sm font-medium">
                  Show formatted text
                </Label>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Validation Status */}
            <Alert 
              variant={selectedQuestion.hasValidData ? "default" : "destructive"}
              className="border-l-4"
            >
              <div className="flex items-center gap-2">
                {selectedQuestion.hasValidData ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                <span className="font-semibold">
                  {selectedQuestion.hasValidData ? 'Valid Question' : 'Invalid Question'}
                </span>
              </div>
              {selectedQuestion.issues.length > 0 && (
                <AlertDescription className="mt-3">
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {selectedQuestion.issues.map((issue, index) => (
                      <li key={index}>{issue}</li>
                    ))}
                  </ul>
                </AlertDescription>
              )}
            </Alert>

            {/* Question Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-foreground">Question Text</h4>
                  {selectedQuestion.hasTwoVariants && (
                    <Badge variant="secondary" className="text-xs px-2 py-1">
                      Two Variants
                    </Badge>
                  )}
                </div>
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    {showFormatted && formattedPreview ? (
                      <pre className="whitespace-pre-wrap text-xs font-mono text-muted-foreground overflow-x-auto">
                        {formattedPreview.question}
                      </pre>
                    ) : (
                      <div className="space-y-4 text-sm">
                        <div>
                          <span className="font-semibold text-foreground">Main:</span>
                          <p className="text-muted-foreground mt-1 leading-relaxed">
                            {selectedQuestion.questionText}
                          </p>
                        </div>
                        
                        {selectedQuestion.hasTwoVariants && selectedRawData && (
                          <>
                            <Separator className="my-3" />
                            <div>
                              <span className="font-semibold text-foreground">First sub-question:</span>
                              <p className="text-muted-foreground mt-1 leading-relaxed">
                                {selectedRawData['First sub-question']}
                              </p>
                            </div>
                            <div>
                              <span className="font-semibold text-foreground">Second sub-question:</span>
                              <p className="text-muted-foreground mt-1 leading-relaxed">
                                {selectedRawData['Second sub-question']}
                              </p>
                            </div>
                          </>
                        )}
                        
                        {selectedRawData && (
                          <>
                            <Separator className="my-3" />
                            <div>
                              <span className="font-semibold text-foreground">Options:</span>
                              <div className="mt-2 space-y-2">
                                {selectedRawData['Option A'] && (
                                  <p className="text-muted-foreground">
                                    <span className="font-medium text-foreground">A:</span> {selectedRawData['Option A']}
                                  </p>
                                )}
                                {selectedRawData['Option B'] && (
                                  <p className="text-muted-foreground">
                                    <span className="font-medium text-foreground">B:</span> {selectedRawData['Option B']}
                                  </p>
                                )}
                                {selectedRawData['Option C'] && (
                                  <p className="text-muted-foreground">
                                    <span className="font-medium text-foreground">C:</span> {selectedRawData['Option C']}
                                  </p>
                                )}
                                {selectedRawData['Option D'] && (
                                  <p className="text-muted-foreground">
                                    <span className="font-medium text-foreground">D:</span> {selectedRawData['Option D']}
                                  </p>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-foreground">Explanation</h4>
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    {showFormatted && formattedPreview ? (
                      <pre className="whitespace-pre-wrap text-xs font-mono text-muted-foreground overflow-x-auto">
                        {formattedPreview.explanation}
                      </pre>
                    ) : (
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {selectedQuestion.explanationText}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Invalid Questions Summary */}
      {invalidQuestions.length > 0 && (
        <Alert variant="destructive" className="border-l-4">
          <XCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-3">
              <p className="font-semibold">⚠️ Invalid Questions (will be skipped during generation):</p>
              <div className="space-y-2">
                {invalidQuestions.map((question) => (
                  <div key={question.id} className="text-sm bg-destructive/5 p-3 rounded-lg">
                    <span className="font-semibold">{question.id}:</span>
                    <span className="ml-2">{question.issues.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
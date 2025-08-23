import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import type { QuestionRow } from '../types/Question';
import { parseCSVFile } from '../utils/csvParser';
import { cn } from '@/lib/utils';

interface CSVUploaderProps {
  onDataLoaded: (data: QuestionRow[]) => void;
  onError: (error: string) => void;
}

export const CSVUploader: React.FC<CSVUploaderProps> = ({ onDataLoaded, onError }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.csv')) {
      onError('Please upload a CSV file');
      return;
    }

    setIsLoading(true);
    setFileName(file.name);

    try {
      const data = await parseCSVFile(file);
      
      if (data.length === 0) {
        onError('CSV file is empty');
        return;
      }

      // Validate required columns
      const requiredColumns = ['ID (Question)', 'Question', 'Explanation'];
      const firstRow = data[0];
      const missingColumns = requiredColumns.filter(col => !(col in firstRow));
      
      if (missingColumns.length > 0) {
        onError(`Missing required columns: ${missingColumns.join(', ')}`);
        return;
      }

      onDataLoaded(data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to parse CSV';
      onError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [onDataLoaded, onError]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Upload CSV File
          </CardTitle>
          <CardDescription>
            Upload your driving exam questions in CSV format
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer",
              "hover:border-muted-foreground/50 hover:bg-muted/20",
              isDragging 
                ? "border-primary bg-primary/10 scale-[1.02]" 
                : "border-muted-foreground/25"
            )}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('csv-upload')?.click()}
          >
            {isLoading ? (
              <div className="space-y-3">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                <p className="text-sm text-muted-foreground">Processing {fileName}...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <Upload 
                  className={cn(
                    "h-12 w-12 mx-auto transition-colors",
                    isDragging ? "text-primary" : "text-muted-foreground"
                  )} 
                />
                <div>
                  <p className="text-lg font-medium text-foreground">
                    Drop your CSV file here or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Supports CSV files with question data structure
                  </p>
                </div>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileInput}
                  className="hidden"
                  id="csv-upload"
                />
                <Button variant="outline" className="mt-2">
                  <FileText className="h-4 w-4 mr-2" />
                  Choose File
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-3">
            <p className="font-medium text-foreground">Required CSV Structure:</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="text-xs">
                ID (Question)
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Question
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Option A, B, C, D
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Explanation
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Have 2 variants
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Each question must have a unique ID and at least two answer options.
            </p>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  );
};
// src/utils/csvParser.ts

import Papa from 'papaparse';
import type { QuestionRow, ProcessedQuestion } from '../types/Question';

export const parseCSVFile = (file: File): Promise<QuestionRow[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(`CSV parsing errors: ${results.errors.map(e => e.message).join(', ')}`));
          return;
        }
        resolve(results.data as QuestionRow[]);
      },
      error: (error) => {
        reject(new Error(`Failed to parse CSV: ${error.message}`));
      }
    });
  });
};

export const validateQuestionRow = (row: QuestionRow): { isValid: boolean; issues: string[] } => {
  const issues: string[] = [];

  // Always required: Question ID
  if (!row['ID (Question)']?.trim()) {
    issues.push('Missing question ID');
  }

  // Always required: Explanation
  if (!row.Explanation?.trim()) {
    issues.push('Missing explanation text');
  }

  // Check if at least 2 options are provided
  const options = [row['Option A'], row['Option B'], row['Option C'], row['Option D']]
    .filter(option => option?.trim());
  
  if (options.length < 2) {
    issues.push('Less than 2 options provided');
  }

  // Check question text scenarios
  const hasQuestion = row.Question?.trim();
  const hasFirstSub = row['First sub-question']?.trim();
  const hasSecondSub = row['Second sub-question']?.trim();
  const hasTwoVariants = row['Have 2 variants']?.toLowerCase() === 'yes';

  // Scenario validation
  if (!hasQuestion && !hasFirstSub && !hasSecondSub) {
    // Scenario 4: Options only - this is valid (picture explains everything)
    // No additional validation needed
  } else if (hasTwoVariants) {
    // Scenarios 2 & 3: Two-variant questions
    if (!hasFirstSub && !hasSecondSub) {
      issues.push('Two-variant question must have at least one sub-question');
    }
  } else {
    // Scenario 1: Regular question
    if (!hasQuestion) {
      issues.push('Regular question missing main question text');
    }
  }

  return {
    isValid: issues.length === 0,
    issues
  };
};

export const processQuestions = (rows: QuestionRow[]): ProcessedQuestion[] => {
  return rows.map(row => {
    const validation = validateQuestionRow(row);
    const hasTwoVariants = row['Have 2 variants']?.toLowerCase() === 'yes';

    return {
      id: row['ID (Question)']?.trim() || '',
      category: row.Category?.trim() || '',
      hasTwoVariants,
      questionText: row.Question?.trim() || '',
      explanationText: row.Explanation?.trim() || '',
      formattedQuestionText: '', // Will be filled by textFormatter
      formattedExplanationText: '', // Will be filled by textFormatter
      hasValidData: validation.isValid,
      issues: validation.issues
    };
  });
};
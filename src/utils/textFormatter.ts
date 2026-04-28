// src/utils/textFormatter.ts
import type { QuestionRow, ProcessedQuestion } from '../types/Question';

export const formatQuestionText = (row: QuestionRow): string => {
  // Check if all text fields are empty (Scenario 4: Options only)
  const hasQuestion = row.Question?.trim();
  const hasFirstSub = row['First sub-question']?.trim();
  const hasSecondSub = row['Second sub-question']?.trim();
  
  if (!hasQuestion && !hasFirstSub && !hasSecondSub) {
    return formatOptionsOnly(row);
  }
  
  const hasTwoVariants = row['Have 2 variants']?.toLowerCase() === 'yes';
  
  if (hasTwoVariants) {
    return formatTwoVariantQuestion(row);
  } else {
    return formatRegularQuestion(row);
  }
};

// Scenario 1: Normal Question (Have 2 variants = "no")
const formatRegularQuestion = (row: QuestionRow): string => {
  let text = row.Question?.trim() || '';
  
  // Add pause before options
  text += '[[break=1200]]';
  
  // Add all options with pauses
  const options = [
    { letter: 'A', text: row['Option A'] },
    { letter: 'B', text: row['Option B'] },
    { letter: 'C', text: row['Option C'] },
    { letter: 'D', text: row['Option D'] }
  ];
  
  const validOptions = options.filter(option => option.text?.trim());
  
  const optionTexts = validOptions.map(option => 
    `${option.letter}: ${option.text.trim()}`
  );
  
  text += optionTexts.join('.[[break=500]]') + '.';
  
  return text;
};

// Scenario 2 & 3: Two-Variant Questions (Have 2 variants = "yes")
const formatTwoVariantQuestion = (row: QuestionRow): string => {
  let text = '';
  
  const hasQuestion = row.Question?.trim();
  const hasFirstSub = row['First sub-question']?.trim();
  const hasSecondSub = row['Second sub-question']?.trim();
  
  // Scenario 2: Full Two-Variant (Question + First sub + A&B + Second sub + C&D)
  if (hasQuestion) {
    text += hasQuestion;
    text += '[[break=1500]]';
  }
  
  // First sub-question with its options (A & B)
  if (hasFirstSub) {
    text += hasFirstSub;
    text += '[[break=1200]]';
    
    // Add options A & B
    if (row['Option A']?.trim()) {
      text += `A: ${row['Option A'].trim()}`;
    }
    if (row['Option B']?.trim()) {
      text += `.[[break=500]]B: ${row['Option B'].trim()}`;
    }
    text += '.[[break=1000]]';
  }
  
  // Second sub-question with its options (C & D)
  if (hasSecondSub) {
    text += hasSecondSub;
    text += '[[break=1500]]';
    
    // Add options C & D
    if (row['Option C']?.trim()) {
      text += `C: ${row['Option C'].trim()}`;
    }
    if (row['Option D']?.trim()) {
      text += `.[[break=500]]D: ${row['Option D'].trim()}`;
    }
    text += '.';
  }
  
  return text;
};

// Scenario 4: Options Only (No questions, only options)
const formatOptionsOnly = (row: QuestionRow): string => {
  const options = [
    { letter: 'A', text: row['Option A'] },
    { letter: 'B', text: row['Option B'] },
    { letter: 'C', text: row['Option C'] },
    { letter: 'D', text: row['Option D'] }
  ];
  
  const validOptions = options.filter(option => option.text?.trim());
  
  const optionTexts = validOptions.map(option => 
    `${option.letter}: ${option.text.trim()}`
  );
  
  return optionTexts.join('.[[break=500]]') + '.';
};

export const formatExplanationText = (explanationText: string): string => {
  // Explanation doesn't need special formatting, just clean it up
  return explanationText?.trim() || '';
};

export const applyFormatting = (questions: ProcessedQuestion[], rows: QuestionRow[]): ProcessedQuestion[] => {
  return questions.map((question, index) => {
    const row = rows[index];
    
    return {
      ...question,
      formattedQuestionText: formatQuestionText(row),
      formattedExplanationText: formatExplanationText(question.explanationText)
    };
  });
};

export const previewFormattedText = (row: QuestionRow): { question: string; explanation: string } => {
  return {
    question: formatQuestionText(row),
    explanation: formatExplanationText(row.Explanation)
  };
};
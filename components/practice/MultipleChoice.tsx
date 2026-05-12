'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { Word } from '@/lib/supabase/types';

interface MultipleChoiceProps {
  word: Word;
  options: string[];
  mode: 'word-to-def' | 'def-to-word';
  onAnswer: (correct: boolean) => void;
}

export function MultipleChoice({ word, options, mode, onAnswer }: MultipleChoiceProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);

  const correctAnswer = mode === 'word-to-def' ? word.definition : word.word;
  const question = mode === 'word-to-def' 
    ? `What does "${word.word}" mean?`
    : `Which word means: "${word.definition}"?`;

  const handleSelect = (index: number) => {
    if (hasAnswered) return;
    
    setSelected(index);
    setHasAnswered(true);
    
    // Normalize strings for comparison (trim whitespace, lowercase)
    const selectedAnswer = options[index].trim();
    const correctAnswerNormalized = correctAnswer.trim();
    const isCorrect = selectedAnswer === correctAnswerNormalized;
    setTimeout(() => onAnswer(isCorrect), 1500);
  };

  const getButtonStyle = (index: number) => {
    if (!hasAnswered) {
      return selected === index
        ? 'bg-blue-100 border-blue-500'
        : 'bg-white hover:bg-gray-50';
    }

    const isCorrect = options[index].trim() === correctAnswer.trim();
    if (isCorrect) {
      return 'bg-green-100 border-green-500';
    }
    if (selected === index && !isCorrect) {
      return 'bg-red-100 border-red-500';
    }
    return 'bg-white';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">{question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleSelect(index)}
            disabled={hasAnswered}
            className={`w-full p-4 text-left border-2 rounded-lg transition-all ${getButtonStyle(index)} ${
              hasAnswered ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <div className="flex items-start">
              <span className="font-semibold text-gray-500 mr-3">
                {String.fromCharCode(65 + index)}.
              </span>
              <span className="text-gray-900">{option}</span>
            </div>
          </button>
        ))}
        
        {hasAnswered && selected !== null && (
          <div className={`mt-4 p-4 rounded-lg ${
            options[selected].trim() === correctAnswer.trim()
              ? 'bg-green-50 text-green-800'
              : 'bg-red-50 text-red-800'
          }`}>
            {options[selected].trim() === correctAnswer.trim() ? (
              <p className="font-medium">✓ Correct! Well done!</p>
            ) : (
              <div>
                <p className="font-medium">✗ Not quite right.</p>
                <p className="text-sm mt-1">
                  The correct answer is: <strong>{correctAnswer}</strong>
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

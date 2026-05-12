'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { Word } from '@/lib/supabase/types';

interface FillInBlankProps {
  word: Word;
  sentence: string;
  onAnswer: (correct: boolean) => void;
}

export function FillInBlank({ word, sentence, onAnswer }: FillInBlankProps) {
  const [userAnswer, setUserAnswer] = useState('');
  const [hasAnswered, setHasAnswered] = useState(false);

  // Replace the word with a blank
  const blankSentence = sentence.replace(
    new RegExp(`\\b${word.word}\\b`, 'gi'),
    '______'
  );

  const handleSubmit = () => {
    if (!userAnswer.trim()) return;
    
    setHasAnswered(true);
    const isCorrect = userAnswer.trim().toLowerCase() === word.word.toLowerCase();
    
    setTimeout(() => onAnswer(isCorrect), 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !hasAnswered) {
      handleSubmit();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fill in the Blank</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-6 bg-gray-50 rounded-lg">
          <p className="text-lg text-gray-900 leading-relaxed whitespace-pre-wrap">
            {blankSentence}
          </p>
        </div>

        <div>
          <label htmlFor="answer" className="block text-sm font-medium text-gray-700 mb-2">
            Your Answer:
          </label>
          <input
            id="answer"
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={hasAnswered}
            placeholder="Type the missing word..."
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 disabled:bg-gray-100"
            autoFocus
          />
        </div>

        {!hasAnswered && (
          <Button
            onClick={handleSubmit}
            disabled={!userAnswer.trim()}
            className="w-full"
            size="lg"
          >
            Submit Answer
          </Button>
        )}

        {hasAnswered && (
          <div className={`p-4 rounded-lg ${
            userAnswer.trim().toLowerCase() === word.word.toLowerCase()
              ? 'bg-green-50 text-green-800'
              : 'bg-red-50 text-red-800'
          }`}>
            {userAnswer.trim().toLowerCase() === word.word.toLowerCase() ? (
              <div>
                <p className="font-medium">✓ Correct!</p>
                <p className="text-sm mt-1">The word is "{word.word}"</p>
              </div>
            ) : (
              <div>
                <p className="font-medium">✗ Not quite right.</p>
                <p className="text-sm mt-1">
                  You wrote: "<strong>{userAnswer}</strong>"
                </p>
                <p className="text-sm mt-1">
                  The correct word is: "<strong>{word.word}</strong>"
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

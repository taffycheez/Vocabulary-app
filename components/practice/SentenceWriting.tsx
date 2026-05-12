'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/Loading';
import { evaluateSentence } from '@/lib/ai/google-ai';
import type { Word } from '@/lib/supabase/types';

interface SentenceWritingProps {
  word: Word;
  onAnswer: (correct: boolean, score: number) => void;
}

export function SentenceWriting({ word, onAnswer }: SentenceWritingProps) {
  const [userSentence, setUserSentence] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<{
    correct: boolean;
    feedback: string;
    score: number;
  } | null>(null);

  const handleSubmit = async () => {
    if (!userSentence.trim() || isEvaluating) return;

    setIsEvaluating(true);

    try {
      const result = await evaluateSentence(word, userSentence.trim());
      setEvaluation(result);
      
      setTimeout(() => {
        onAnswer(result.correct, result.score);
      }, 3000);
    } catch (error) {
      console.error('Error evaluating sentence:', error);
      // Fallback evaluation
      const wordInSentence = userSentence.toLowerCase().includes(word.word.toLowerCase());
      setEvaluation({
        correct: wordInSentence,
        feedback: wordInSentence 
          ? 'Good attempt! Your sentence uses the word.'
          : 'Make sure to use the word in your sentence.',
        score: wordInSentence ? 7 : 3,
      });
      setTimeout(() => onAnswer(wordInSentence, wordInSentence ? 7 : 3), 3000);
    } finally {
      setIsEvaluating(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-blue-600';
    if (score >= 4) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Write a Sentence</CardTitle>
        <CardDescription>
          Create an original sentence using the word "<strong>{word.word}</strong>"
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Word info */}
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-900">
            <strong>{word.word}</strong> ({word.part_of_speech}): {word.definition}
          </p>
        </div>

        {/* Textarea for sentence */}
        <div>
          <label htmlFor="sentence" className="block text-sm font-medium text-gray-700 mb-2">
            Your Sentence:
          </label>
          <textarea
            id="sentence"
            value={userSentence}
            onChange={(e) => setUserSentence(e.target.value)}
            disabled={isEvaluating || evaluation !== null}
            placeholder={`Write a sentence using "${word.word}"...`}
            rows={4}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 disabled:bg-gray-100 resize-none"
            autoFocus
          />
          <p className="text-sm text-gray-500 mt-1">
            {userSentence.length} characters
          </p>
        </div>

        {/* Submit button */}
        {!evaluation && (
          <Button
            onClick={handleSubmit}
            disabled={userSentence.trim().length < 10 || isEvaluating}
            className="w-full"
            size="lg"
          >
            {isEvaluating ? (
              <>
                <LoadingSpinner size="sm" />
                <span className="ml-2">AI is evaluating your sentence...</span>
              </>
            ) : (
              '✨ Submit for AI Evaluation'
            )}
          </Button>
        )}

        {/* AI Evaluation Results */}
        {evaluation && (
          <div className={`p-6 rounded-lg border-2 ${
            evaluation.score >= 7
              ? 'bg-green-50 border-green-300'
              : evaluation.score >= 5
              ? 'bg-blue-50 border-blue-300'
              : 'bg-yellow-50 border-yellow-300'
          }`}>
            <div className="space-y-3">
              {/* Score */}
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-gray-900">Score:</span>
                <span className={`text-3xl font-bold ${getScoreColor(evaluation.score)}`}>
                  {evaluation.score}/10
                </span>
              </div>

              {/* Feedback */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">AI Feedback:</p>
                <p className="text-gray-800">{evaluation.feedback}</p>
              </div>

              {/* Your sentence */}
              <div className="pt-3 border-t border-gray-300">
                <p className="text-sm font-medium text-gray-700 mb-1">Your Sentence:</p>
                <p className="text-gray-900 italic">"{userSentence}"</p>
              </div>
            </div>
          </div>
        )}

        {/* Tips */}
        {!evaluation && !isEvaluating && (
          <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
            <p className="font-medium mb-1">💡 Tips for a great sentence:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Use the word correctly in context</li>
              <li>Write a complete, grammatical sentence</li>
              <li>Show you understand the word's meaning</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

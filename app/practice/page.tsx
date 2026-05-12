'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Loading } from '@/components/ui/Loading';
import { MultipleChoice } from '@/components/practice/MultipleChoice';
import { FillInBlank } from '@/components/practice/FillInBlank';
import { SentenceWriting } from '@/components/practice/SentenceWriting';
import { 
  getWords, 
  getDueWords, 
  getNewWords, 
  getWordProgress,
  updateWordProgress,
  savePracticeHistory,
  initializeWordProgress
} from '@/lib/supabase/queries';
import { calculateNextReview, Rating, correctnessToRating } from '@/lib/srs/fsrs';
import { DEFAULT_USER_ID } from '@/lib/supabase/client';
import type { Word, WordWithProgress } from '@/lib/supabase/types';

type PracticeMode = 'multiple-choice-def' | 'multiple-choice-word' | 'fill-blank' | 'sentence-writing';

interface PracticeItem {
  word: Word;
  mode: PracticeMode;
}

interface SessionResult {
  word: string;
  correct: boolean;
  mode: string;
}

export default function PracticePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<PracticeItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<SessionResult[]>([]);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [allWords, setAllWords] = useState<Word[]>([]);

  useEffect(() => {
    async function generateSession() {
      try {
        // Get due words
        const due = await getDueWords(DEFAULT_USER_ID);
        
        // Get new words if needed
        const newWords = due.length < 5 ? await getNewWords(DEFAULT_USER_ID, 5 - due.length) : [];
        
        // If no words to practice
        if (due.length === 0 && newWords.length === 0) {
          setSession([]);
          setLoading(false);
          return;
        }

        // Get all words for generating options
        const words = await getWords();
        setAllWords(words);

        // Combine due and new words
        const wordsToStudy = [...due.map(d => d), ...newWords];
        
        // Generate practice items
        const practiceItems: PracticeItem[] = wordsToStudy.map((wordData) => {
          const word = 'progress' in wordData ? wordData as Word : wordData;
          const progress = 'progress' in wordData ? (wordData as any).progress : null;
          
          // Select mode based on word maturity
          let mode: PracticeMode;
          if (!progress || progress.reps === 0) {
            // New word: start with multiple choice
            mode = Math.random() > 0.5 ? 'multiple-choice-def' : 'multiple-choice-word';
          } else if (progress.reps < 3) {
            // Learning: mix of multiple choice and fill-blank
            const rand = Math.random();
            if (rand < 0.5) mode = 'multiple-choice-def';
            else if (rand < 0.8) mode = 'fill-blank';
            else mode = 'multiple-choice-word';
          } else {
            // Review: harder modes
            const rand = Math.random();
            if (rand < 0.3) mode = 'fill-blank';
            else if (rand < 0.6) mode = 'sentence-writing';
            else mode = 'multiple-choice-def';
          }

          return { word, mode };
        });

        setSession(practiceItems);
      } catch (error) {
        console.error('Error generating session:', error);
      } finally {
        setLoading(false);
      }
    }

    generateSession();
  }, []);

  const handleAnswer = async (correct: boolean, score?: number) => {
    const currentItem = session[currentIndex];
    
    // Record result
    setResults([...results, {
      word: currentItem.word.word,
      correct,
      mode: currentItem.mode,
    }]);

    // Update FSRS progress
    try {
      // Get current progress
      let progress = await getWordProgress(DEFAULT_USER_ID, currentItem.word.id);
      
      // Initialize if new word
      if (!progress) {
        progress = await initializeWordProgress(DEFAULT_USER_ID, currentItem.word.id);
      }

      // Calculate rating (1-4 scale)
      let rating: Rating;
      if (currentItem.mode === 'sentence-writing' && score !== undefined) {
        // Use score for sentence writing
        if (score >= 9) rating = Rating.Easy;
        else if (score >= 7) rating = Rating.Good;
        else if (score >= 5) rating = Rating.Hard;
        else rating = Rating.Again;
      } else {
        // For other modes, use correct/incorrect
        rating = correctnessToRating(correct, 'normal');
      }

      // Calculate next review with FSRS
      const schedule = calculateNextReview(progress, rating);

      // Update progress
      await updateWordProgress(DEFAULT_USER_ID, currentItem.word.id, {
        stability: schedule.stability,
        difficulty: schedule.difficulty,
        scheduled_days: schedule.scheduledDays,
        reps: progress.reps + 1,
        lapses: rating === Rating.Again ? progress.lapses + 1 : progress.lapses,
        state: schedule.state,
        last_review: new Date().toISOString(),
        next_review: schedule.nextReview.toISOString(),
      });

      // Save practice history
      await savePracticeHistory({
        user_id: DEFAULT_USER_ID,
        word_id: currentItem.word.id,
        practice_mode: currentItem.mode,
        correct,
        rating,
        time_taken_ms: null,
        response_data: score !== undefined ? { score } : null,
      });
    } catch (error) {
      console.error('Error updating progress:', error);
    }

    // Move to next question or finish
    if (currentIndex < session.length - 1) {
      setTimeout(() => setCurrentIndex(currentIndex + 1), 100);
    } else {
      setTimeout(() => setSessionComplete(true), 100);
    }
  };

  // Generate multiple choice options
  const generateOptions = (word: Word, mode: 'word' | 'definition'): string[] => {
    const correct = mode === 'definition' ? word.definition : word.word;
    
    // Get random incorrect options
    const others = allWords
      .filter(w => w.id !== word.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(w => mode === 'definition' ? w.definition : w.word);
    
    // Combine and shuffle
    const options = [correct, ...others].sort(() => Math.random() - 0.5);
    return options;
  };

  if (loading) {
    return <Loading text="Generating your practice session..." />;
  }

  if (session.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              All Caught Up!
            </h2>
            <p className="text-gray-600 mb-6">
              You don't have any words due for review right now. Great job!
            </p>
            <div className="space-y-3">
              <Link href="/words">
                <Button size="lg" className="w-full">
                  Browse Vocabulary
                </Button>
              </Link>
              <Link href="/">
                <Button size="lg" variant="outline" className="w-full">
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (sessionComplete) {
    const correctCount = results.filter(r => r.correct).length;
    const accuracy = Math.round((correctCount / results.length) * 100);

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="border-2 border-green-500">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="text-6xl">🎉</div>
              <h2 className="text-3xl font-bold text-gray-900">
                Session Complete!
              </h2>
              <div className="grid grid-cols-3 gap-4 py-6">
                <div>
                  <div className="text-3xl font-bold text-blue-600">{results.length}</div>
                  <div className="text-sm text-gray-600">Words Practiced</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600">{correctCount}</div>
                  <div className="text-sm text-gray-600">Correct</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-purple-600">{accuracy}%</div>
                  <div className="text-sm text-gray-600">Accuracy</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Session Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {results.map((result, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    result.correct ? 'bg-green-50' : 'bg-red-50'
                  }`}
                >
                  <span className="font-medium text-gray-900">{result.word}</span>
                  <Badge variant={result.correct ? 'success' : 'error'}>
                    {result.correct ? '✓ Correct' : '✗ Incorrect'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/practice">
            <Button size="lg" className="w-full" onClick={() => window.location.reload()}>
              Practice Again
            </Button>
          </Link>
          <Link href="/">
            <Button size="lg" variant="outline" className="w-full">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentItem = session[currentIndex];
  const progress = (currentIndex / session.length) * 100; // Completed questions, not current

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Question {currentIndex + 1} of {session.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Practice Component */}
      {currentItem.mode === 'multiple-choice-def' && (
        <MultipleChoice
          key={`mc-def-${currentIndex}`}
          word={currentItem.word}
          options={generateOptions(currentItem.word, 'definition')}
          mode="word-to-def"
          onAnswer={handleAnswer}
        />
      )}

      {currentItem.mode === 'multiple-choice-word' && (
        <MultipleChoice
          key={`mc-word-${currentIndex}`}
          word={currentItem.word}
          options={generateOptions(currentItem.word, 'word')}
          mode="def-to-word"
          onAnswer={handleAnswer}
        />
      )}

      {currentItem.mode === 'fill-blank' && currentItem.word.example_sentences[0] && (
        <FillInBlank
          key={`fill-${currentIndex}`}
          word={currentItem.word}
          sentence={currentItem.word.example_sentences[0]}
          onAnswer={handleAnswer}
        />
      )}

      {currentItem.mode === 'sentence-writing' && (
        <SentenceWriting
          key={`sentence-${currentIndex}`}
          word={currentItem.word}
          onAnswer={(correct, score) => handleAnswer(correct, score)}
        />
      )}
    </div>
  );
}

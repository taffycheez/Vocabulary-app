'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Loading } from '@/components/ui/Loading';
import { 
  getUserProgress, 
  getPracticeHistory, 
  getPracticeStats,
  getWords 
} from '@/lib/supabase/queries';
import { DEFAULT_USER_ID } from '@/lib/supabase/client';
import type { UserWordProgress } from '@/lib/supabase/types';

export default function ProgressPage() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<UserWordProgress[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    correct: 0,
    accuracy: 0,
    streak: 0,
  });
  const [recentHistory, setRecentHistory] = useState<any[]>([]);
  const [totalWords, setTotalWords] = useState(0);

  useEffect(() => {
    async function loadProgress() {
      try {
        const [progressData, practiceStats, history, allWords] = await Promise.all([
          getUserProgress(DEFAULT_USER_ID),
          getPracticeStats(DEFAULT_USER_ID),
          getPracticeHistory(DEFAULT_USER_ID, 10),
          getWords(),
        ]);

        setProgress(progressData);
        setStats(practiceStats);
        setRecentHistory(history);
        setTotalWords(allWords.length);
      } catch (error) {
        console.error('Error loading progress:', error);
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, []);

  if (loading) {
    return <Loading text="Loading your progress..." />;
  }

  // Calculate statistics
  const newWords = progress.filter(p => p.state === 'new').length;
  const learningWords = progress.filter(p => p.state === 'learning' || p.state === 'relearning').length;
  const reviewWords = progress.filter(p => p.state === 'review').length;
  const masteredWords = progress.filter(p => p.state === 'review' && p.reps >= 5).length;
  const wordsStarted = progress.length;
  const wordsNotStarted = totalWords - wordsStarted;

  // Calculate average ease
  const avgEase = progress.length > 0
    ? Math.round((progress.reduce((sum, p) => sum + (10 - p.difficulty), 0) / progress.length) * 10) / 10
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Your Progress</h1>
        <p className="text-gray-600 mt-2">Track your vocabulary learning journey</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardDescription>Total Practice</CardDescription>
            <CardTitle className="text-3xl">{stats.total}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {stats.correct} correct answers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Accuracy</CardDescription>
            <CardTitle className="text-3xl text-blue-600">{stats.accuracy}%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {stats.total > 0 ? 'Keep it up!' : 'Start practicing!'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Current Streak</CardDescription>
            <CardTitle className="text-3xl text-orange-600">{stats.streak} 🔥</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Days in a row
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Mastered Words</CardDescription>
            <CardTitle className="text-3xl text-green-600">{masteredWords}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Out of {totalWords} total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Word Progress Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Learning Progress</CardTitle>
          <CardDescription>Breakdown of your vocabulary by learning stage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Progress Bar */}
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Words Started: {wordsStarted} / {totalWords}</span>
                <span>{Math.round((wordsStarted / totalWords) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-blue-600 h-4 rounded-full transition-all"
                  style={{ width: `${(wordsStarted / totalWords) * 100}%` }}
                />
              </div>
            </div>

            {/* Stage Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-600">{wordsNotStarted}</div>
                <div className="text-sm text-gray-600 mt-1">Not Started</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{learningWords}</div>
                <div className="text-sm text-gray-600 mt-1">Learning</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{reviewWords}</div>
                <div className="text-sm text-gray-600 mt-1">In Review</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{masteredWords}</div>
                <div className="text-sm text-gray-600 mt-1">Mastered</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      {recentHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your last 10 practice sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentHistory.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <span className="font-medium text-gray-900">
                      {item.words?.word || 'Unknown'}
                    </span>
                    <span className="text-sm text-gray-500 ml-2">
                      ({item.practice_mode.replace('-', ' ')})
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-500">
                      {new Date(item.practiced_at).toLocaleDateString()}
                    </span>
                    <Badge variant={item.correct ? 'success' : 'error'}>
                      {item.correct ? '✓' : '✗'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Performance Insights */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-none">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>💡</span>
            <span>Performance Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {stats.total === 0 ? (
            <p className="text-gray-800">
              Start practicing to see your personalized insights and recommendations!
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-lg">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {progress.filter(p => p.reps > 0).length}
                  </div>
                  <p className="text-sm text-gray-600">Words you've practiced</p>
                </div>
                <div className="p-4 bg-white rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {avgEase}/10
                  </div>
                  <p className="text-sm text-gray-600">Average confidence</p>
                </div>
              </div>
              
              {stats.accuracy >= 80 && (
                <p className="text-green-800 font-medium">
                  🎉 Excellent work! Your accuracy is above 80%. You're mastering these words!
                </p>
              )}
              
              {stats.streak >= 3 && (
                <p className="text-orange-800 font-medium">
                  🔥 Amazing! {stats.streak} days streak! Consistency is key to learning.
                </p>
              )}
              
              {learningWords > 5 && (
                <p className="text-blue-800">
                  📚 You have {learningWords} words in learning stage. Keep reviewing them to move to mastered!
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/practice">
          <Button size="lg" className="w-full">
            Continue Practice →
          </Button>
        </Link>
        <Link href="/words">
          <Button size="lg" variant="outline" className="w-full">
            Browse Words
          </Button>
        </Link>
      </div>
    </div>
  );
}

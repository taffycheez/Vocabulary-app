'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Loading } from '@/components/ui/Loading';
import { Badge } from '@/components/ui/Badge';
import { getWords, getUserProgress, getDueWords, getPracticeStats } from '@/lib/supabase/queries';
import { DEFAULT_USER_ID } from '@/lib/supabase/client';

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalWords: 0,
    wordsLearned: 0,
    dueWords: 0,
    streak: 0,
    accuracy: 0,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        // Get all words
        const allWords = await getWords();
        
        // Get user progress
        const progress = await getUserProgress(DEFAULT_USER_ID);
        
        // Get due words
        const due = await getDueWords(DEFAULT_USER_ID);
        
        // Get practice stats
        const practiceStats = await getPracticeStats(DEFAULT_USER_ID);
        
        // Calculate words learned (any word with reps > 0)
        const learned = progress.filter(p => p.reps > 0).length;
        
        setStats({
          totalWords: allWords.length,
          wordsLearned: learned,
          dueWords: due.length,
          streak: practiceStats.streak,
          accuracy: practiceStats.accuracy,
        });
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  if (loading) {
    return <Loading text="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">
          Welcome to VocabMaster! 👋
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Master advanced vocabulary with AI-powered learning and spaced repetition
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardDescription>Total Words</CardDescription>
            <CardTitle className="text-3xl">{stats.totalWords}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Available to learn
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Words Learning</CardDescription>
            <CardTitle className="text-3xl text-blue-600">{stats.wordsLearned}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Currently practicing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Due for Review</CardDescription>
            <CardTitle className="text-3xl text-orange-600">{stats.dueWords}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {stats.dueWords > 0 ? 'Ready to practice!' : 'All caught up!'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Day Streak</CardDescription>
            <CardTitle className="text-3xl text-green-600">
              {stats.streak} 🔥
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Keep it going!
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Practice Section */}
        <Card className="border-2 border-blue-500">
          <CardHeader>
            <CardTitle>Start Practice Session</CardTitle>
            <CardDescription>
              Review due words and learn new vocabulary
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.dueWords > 0 ? (
              <>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>{stats.dueWords} words</strong> are ready for review
                  </p>
                </div>
                <Link href="/practice">
                  <Button size="lg" className="w-full">
                    Start Practice Session →
                  </Button>
                </Link>
              </>
            ) : stats.wordsLearned === 0 ? (
              <>
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-green-800">
                    Start learning your first words!
                  </p>
                </div>
                <Link href="/practice">
                  <Button size="lg" className="w-full">
                    Begin Learning →
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-800">
                    Great job! Check back later for reviews.
                  </p>
                </div>
                <Link href="/practice">
                  <Button size="lg" variant="outline" className="w-full">
                    Practice Anyway →
                  </Button>
                </Link>
              </>
            )}
          </CardContent>
        </Card>

        {/* Browse Words Section */}
        <Card>
          <CardHeader>
            <CardTitle>Browse Vocabulary</CardTitle>
            <CardDescription>
              Explore all words with definitions and examples
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant="default">{stats.totalWords} words</Badge>
                <Badge variant="info">AI-enhanced</Badge>
              </div>
              <p className="text-sm text-gray-600">
                View detailed information, pronunciation, and AI-generated examples
              </p>
            </div>
            <Link href="/words">
              <Button size="lg" variant="outline" className="w-full">
                Browse Words →
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Performance Section */}
      {stats.wordsLearned > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Performance</CardTitle>
            <CardDescription>
              Track your learning progress over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {stats.accuracy}%
                </div>
                <p className="text-sm text-gray-600 mt-1">Accuracy</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">
                  {stats.wordsLearned}
                </div>
                <p className="text-sm text-gray-600 mt-1">Words Learning</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">
                  {stats.streak}
                </div>
                <p className="text-sm text-gray-600 mt-1">Day Streak</p>
              </div>
            </div>
            <div className="mt-6">
              <Link href="/progress">
                <Button variant="ghost" className="w-full">
                  View Detailed Progress →
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-none">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>💡</span>
            <span>Learning Tip</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700">
            For best results, practice for <strong>10-15 minutes daily</strong>. 
            Consistent practice with spaced repetition is more effective than 
            longer, irregular sessions. The app will automatically schedule reviews 
            at optimal intervals to maximize retention!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

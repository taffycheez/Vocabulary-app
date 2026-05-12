'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Loading, LoadingSpinner } from '@/components/ui/Loading';
import { AudioButton } from '@/components/words/AudioButton';
import { getWord } from '@/lib/supabase/queries';
import { getSimplifiedDefinition, generateExampleSentences, generateMnemonic } from '@/lib/ai/google-ai';
import type { Word } from '@/lib/supabase/types';

export default function WordDetailPage() {
  const params = useParams();
  const router = useRouter();
  const wordId = params.id as string;

  const [word, setWord] = useState<Word | null>(null);
  const [loading, setLoading] = useState(true);
  const [simplifyMode, setSimplifyMode] = useState(false);
  const [simplifiedDef, setSimplifiedDef] = useState<string>('');
  const [aiExamples, setAiExamples] = useState<string[]>([]);
  const [mnemonic, setMnemonic] = useState<string>('');
  const [loadingSimplified, setLoadingSimplified] = useState(false);
  const [loadingExamples, setLoadingExamples] = useState(false);
  const [loadingMnemonic, setLoadingMnemonic] = useState(false);

  useEffect(() => {
    async function loadWord() {
      try {
        const wordData = await getWord(wordId);
        if (!wordData) {
          router.push('/words');
          return;
        }
        setWord(wordData);
      } catch (error) {
        console.error('Error loading word:', error);
        router.push('/words');
      } finally {
        setLoading(false);
      }
    }

    loadWord();
  }, [wordId, router]);

  const handleToggleSimplify = async () => {
    if (!word) return;

    if (!simplifyMode && !simplifiedDef) {
      setLoadingSimplified(true);
      try {
        const simplified = await getSimplifiedDefinition(word, 3);
        setSimplifiedDef(simplified);
      } catch (error) {
        console.error('Error getting simplified definition:', error);
      } finally {
        setLoadingSimplified(false);
      }
    }
    setSimplifyMode(!simplifyMode);
  };

  const handleLoadExamples = async () => {
    if (!word || aiExamples.length > 0) return;

    setLoadingExamples(true);
    try {
      const examples = await generateExampleSentences(word, 3);
      setAiExamples(examples);
    } catch (error) {
      console.error('Error generating examples:', error);
    } finally {
      setLoadingExamples(false);
    }
  };

  const handleLoadMnemonic = async () => {
    if (!word || mnemonic) return;

    setLoadingMnemonic(true);
    try {
      const hook = await generateMnemonic(word);
      setMnemonic(hook);
    } catch (error) {
      console.error('Error generating mnemonic:', error);
    } finally {
      setLoadingMnemonic(false);
    }
  };

  if (loading) {
    return <Loading text="Loading word details..." />;
  }

  if (!word) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Word not found</p>
        <Link href="/words">
          <Button className="mt-4">← Back to Words</Button>
        </Link>
      </div>
    );
  }

  const displayedDef = simplifyMode && simplifiedDef ? simplifiedDef : word.definition;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link href="/words">
        <Button variant="ghost">← Back to Words</Button>
      </Link>

      {/* Word Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <h1 className="text-5xl font-bold text-gray-900">{word.word}</h1>
              <Badge variant={word.difficulty_level <= 2 ? 'success' : word.difficulty_level >= 4 ? 'info' : 'default'}>
                {word.difficulty_level <= 2 ? 'Common' : word.difficulty_level >= 4 ? 'Advanced' : 'Intermediate'}
              </Badge>
            </div>
            <p className="text-lg italic text-gray-600">{word.part_of_speech}</p>
          </div>
          <AudioButton word={word.word} />
        </div>
      </div>

      {/* Definition Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Definition</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleSimplify}
              disabled={loadingSimplified}
            >
              {loadingSimplified ? <LoadingSpinner size="sm" /> : simplifyMode ? '📖 Standard' : '🧠 Simplify'}
            </Button>
          </div>
          {simplifyMode && (
            <CardDescription className="text-blue-600">
              AI-simplified for easier understanding
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <p className="text-lg text-gray-800 leading-relaxed">
            {displayedDef}
          </p>
        </CardContent>
      </Card>

      {/* Example Sentences */}
      <Card>
        <CardHeader>
          <CardTitle>Example Sentences</CardTitle>
          <CardDescription>See how the word is used in context</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Database examples */}
          {word.example_sentences && word.example_sentences.length > 0 && (
            <div className="space-y-3">
              {word.example_sentences.map((sentence, idx) => (
                <div key={idx} className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-800">"{sentence}"</p>
                </div>
              ))}
            </div>
          )}

          {/* AI-generated examples */}
          {aiExamples.length > 0 && (
            <div className="space-y-3 mt-4">
              <p className="text-sm font-medium text-blue-600">AI-Generated Examples:</p>
              {aiExamples.map((example, idx) => (
                <div key={idx} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-gray-800">"{example}"</p>
                </div>
              ))}
            </div>
          )}

          {aiExamples.length === 0 && (
            <Button
              onClick={handleLoadExamples}
              disabled={loadingExamples}
              variant="outline"
              className="w-full"
            >
              {loadingExamples ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2">Generating AI examples...</span>
                </>
              ) : (
                '✨ Generate More Examples with AI'
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Synonyms & Antonyms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {word.synonyms && word.synonyms.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Synonyms</CardTitle>
              <CardDescription>Similar words</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {word.synonyms.map((syn, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-medium"
                  >
                    {syn}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {word.antonyms && word.antonyms.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Antonyms</CardTitle>
              <CardDescription>Opposite words</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {word.antonyms.map((ant, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-red-100 text-red-800 rounded-full text-sm font-medium"
                  >
                    {ant}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Etymology */}
      {word.etymology && (
        <Card className="border-purple-200 bg-purple-50/30">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>📚</span>
              <span>Word Origin</span>
            </CardTitle>
            <CardDescription>Etymology and history</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-800">{word.etymology}</p>
          </CardContent>
        </Card>
      )}

      {/* Memory Hook / Mnemonic */}
      <Card className="border-yellow-200 bg-yellow-50/30">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>💡</span>
            <span>Memory Hook</span>
          </CardTitle>
          <CardDescription>A trick to help you remember this word</CardDescription>
        </CardHeader>
        <CardContent>
          {mnemonic ? (
            <p className="text-gray-800 italic">{mnemonic}</p>
          ) : (
            <Button
              onClick={handleLoadMnemonic}
              disabled={loadingMnemonic}
              variant="outline"
              className="w-full"
            >
              {loadingMnemonic ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2">Creating memory hook...</span>
                </>
              ) : (
                '✨ Generate Memory Hook with AI'
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Practice Button */}
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 border-none">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <h3 className="text-2xl font-bold text-white">Ready to practice?</h3>
            <p className="text-white/90">
              Test your knowledge of "{word.word}" with interactive exercises
            </p>
            <Link href="/practice">
              <Button size="lg" className="!bg-white !text-blue-700 hover:!bg-gray-100 font-bold">
                Start Practice Session →
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

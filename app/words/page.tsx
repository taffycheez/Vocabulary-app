'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Loading } from '@/components/ui/Loading';
import { Badge } from '@/components/ui/Badge';
import { getWords } from '@/lib/supabase/queries';
import type { Word } from '@/lib/supabase/types';

export default function WordsPage() {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'common' | 'advanced'>('all');

  useEffect(() => {
    async function loadWords() {
      try {
        const allWords = await getWords();
        setWords(allWords);
      } catch (error) {
        console.error('Error loading words:', error);
      } finally {
        setLoading(false);
      }
    }

    loadWords();
  }, []);

  // Filter words based on search and category
  const filteredWords = words.filter(word => {
    const matchesSearch = word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         word.definition.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesCategory = true;
    if (filterCategory === 'common') {
      matchesCategory = word.difficulty_level <= 2;
    } else if (filterCategory === 'advanced') {
      matchesCategory = word.difficulty_level >= 4;
    }
    
    return matchesSearch && matchesCategory;
  });

  // Group words by category
  const commonWords = words.filter(w => w.difficulty_level <= 2).length;
  const intermediateWords = words.filter(w => w.difficulty_level === 3).length;
  const advancedWords = words.filter(w => w.difficulty_level >= 4).length;

  if (loading) {
    return <Loading text="Loading vocabulary..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Vocabulary Browser</h1>
        <p className="text-gray-600 mt-2">
          Explore {words.length} words with AI-enhanced definitions and examples
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        {/* Search */}
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
            Search Words
          </label>
          <input
            id="search"
            type="text"
            placeholder="Search by word or definition..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
          />
        </div>

        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Word Complexity
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Words ({words.length})
            </button>
            <button
              onClick={() => setFilterCategory('common')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterCategory === 'common'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Common ({commonWords})
            </button>
            <button
              onClick={() => setFilterCategory('advanced')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterCategory === 'advanced'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Advanced ({advancedWords})
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{words.length}</div>
          <div className="text-sm text-gray-600">Total Words</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{filteredWords.length}</div>
          <div className="text-sm text-gray-600">Shown</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{commonWords}</div>
          <div className="text-sm text-gray-600">Common</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">{advancedWords}</div>
          <div className="text-sm text-gray-600">Advanced</div>
        </div>
      </div>

      {/* Words Grid */}
      {filteredWords.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">No words found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWords.map((word) => (
            <Link key={word.id} href={`/words/${word.id}`}>
              <Card hover className="h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-2xl">{word.word}</CardTitle>
                    <Badge
                      variant={word.difficulty_level <= 2 ? 'success' : word.difficulty_level >= 4 ? 'info' : 'default'}
                    >
                      {word.difficulty_level <= 2 ? 'Common' : word.difficulty_level >= 4 ? 'Advanced' : 'Intermediate'}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm italic">
                    {word.part_of_speech}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 line-clamp-3">
                    {word.definition}
                  </p>
                  {word.synonyms && word.synonyms.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs text-gray-500 font-medium mb-1">Synonyms:</p>
                      <div className="flex flex-wrap gap-1">
                        {word.synonyms.slice(0, 3).map((syn, idx) => (
                          <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {syn}
                          </span>
                        ))}
                        {word.synonyms.length > 3 && (
                          <span className="text-xs text-gray-500 px-2 py-1">
                            +{word.synonyms.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="mt-4 text-sm text-blue-600 font-medium">
                    View details →
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

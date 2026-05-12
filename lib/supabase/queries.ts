import { supabase } from './client';
import type {
  Word,
  WordInsert,
  UserWordProgress,
  UserWordProgressInsert,
  UserWordProgressUpdate,
  PracticeHistoryInsert,
  AIContentCacheInsert,
  WordWithProgress,
} from './types';

// ============================================================================
// WORDS QUERIES
// ============================================================================

/**
 * Get all words from the database
 */
export async function getWords(): Promise<Word[]> {
  const { data, error } = await supabase
    .from('words')
    .select('*')
    .order('word');

  if (error) throw error;
  return data || [];
}

/**
 * Get a single word by ID
 */
export async function getWord(id: string): Promise<Word | null> {
  const { data, error } = await supabase
    .from('words')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }
  return data;
}

/**
 * Get a word by its text
 */
export async function getWordByText(word: string): Promise<Word | null> {
  const { data, error } = await supabase
    .from('words')
    .select('*')
    .eq('word', word)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

/**
 * Insert a new word
 */
export async function insertWord(word: WordInsert): Promise<Word> {
  const { data, error } = await supabase
    .from('words')
    .insert(word)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Bulk insert words
 */
export async function insertWords(words: WordInsert[]): Promise<Word[]> {
  const { data, error } = await supabase
    .from('words')
    .insert(words)
    .select();

  if (error) throw error;
  return data || [];
}

// ============================================================================
// USER WORD PROGRESS QUERIES
// ============================================================================

/**
 * Get all word progress for a user
 */
export async function getUserProgress(userId: string): Promise<UserWordProgress[]> {
  const { data, error } = await supabase
    .from('user_word_progress')
    .select('*')
    .eq('user_id', userId);

  if (error) throw error;
  return data || [];
}

/**
 * Get words with progress for a user
 */
export async function getWordsWithProgress(userId: string): Promise<WordWithProgress[]> {
  const { data, error } = await supabase
    .from('words')
    .select(`
      *,
      progress:user_word_progress!word_id(*)
    `)
    .eq('user_word_progress.user_id', userId);

  if (error) throw error;

  // Transform the data to match our type
  return (data || []).map(word => ({
    ...word,
    progress: Array.isArray(word.progress) && word.progress.length > 0 
      ? word.progress[0] 
      : undefined,
  })) as WordWithProgress[];
}

/**
 * Get progress for a specific word
 */
export async function getWordProgress(
  userId: string,
  wordId: string
): Promise<UserWordProgress | null> {
  const { data, error } = await supabase
    .from('user_word_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('word_id', wordId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

/**
 * Get due words (words that need review)
 */
export async function getDueWords(userId: string): Promise<WordWithProgress[]> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('user_word_progress')
    .select('*, words(*)')
    .eq('user_id', userId)
    .lte('next_review', now)
    .order('next_review', { ascending: true });

  if (error) throw error;

  // Transform to WordWithProgress
  return (data || []).map(item => ({
    ...(item.words as Word),
    progress: {
      id: item.id,
      user_id: item.user_id,
      word_id: item.word_id,
      stability: item.stability,
      difficulty: item.difficulty,
      elapsed_days: item.elapsed_days,
      scheduled_days: item.scheduled_days,
      reps: item.reps,
      lapses: item.lapses,
      state: item.state,
      last_review: item.last_review,
      next_review: item.next_review,
      created_at: item.created_at,
      updated_at: item.updated_at,
    },
  }));
}

/**
 * Get new words (not yet started)
 */
export async function getNewWords(userId: string, limit: number = 10): Promise<WordWithProgress[]> {
  // Get all words
  const { data: allWords, error: wordsError } = await supabase
    .from('words')
    .select('*')
    .order('difficulty_level', { ascending: true });

  if (wordsError) throw wordsError;

  // Get existing progress
  const { data: progress, error: progressError } = await supabase
    .from('user_word_progress')
    .select('word_id')
    .eq('user_id', userId);

  if (progressError) throw progressError;

  const startedWordIds = new Set((progress || []).map(p => p.word_id));

  // Filter to words not yet started
  const newWords = (allWords || [])
    .filter(word => !startedWordIds.has(word.id))
    .slice(0, limit);

  return newWords.map(word => ({ ...word, progress: undefined }));
}

/**
 * Update or insert word progress (upsert)
 */
export async function updateWordProgress(
  userId: string,
  wordId: string,
  updates: Partial<UserWordProgressUpdate>
): Promise<UserWordProgress> {
  const { data, error } = await supabase
    .from('user_word_progress')
    .upsert({
      user_id: userId,
      word_id: wordId,
      ...updates,
    }, {
      onConflict: 'user_id,word_id',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Initialize progress for a new word
 */
export async function initializeWordProgress(
  userId: string,
  wordId: string
): Promise<UserWordProgress> {
  const insert: UserWordProgressInsert = {
    user_id: userId,
    word_id: wordId,
    stability: 1.0,
    difficulty: 5.0,
    elapsed_days: 0,
    scheduled_days: 1,
    reps: 0,
    lapses: 0,
    state: 'new',
    next_review: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('user_word_progress')
    .insert(insert)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================================================
// PRACTICE HISTORY QUERIES
// ============================================================================

/**
 * Save a practice session
 */
export async function savePracticeHistory(
  insert: PracticeHistoryInsert
): Promise<void> {
  const { error } = await supabase
    .from('practice_history')
    .insert(insert);

  if (error) throw error;
}

/**
 * Get practice history for a user
 */
export async function getPracticeHistory(
  userId: string,
  limit: number = 50
) {
  const { data, error } = await supabase
    .from('practice_history')
    .select('*, words(*)')
    .eq('user_id', userId)
    .order('practiced_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

/**
 * Get practice stats for a user
 */
export async function getPracticeStats(userId: string) {
  const { data, error } = await supabase
    .from('practice_history')
    .select('*')
    .eq('user_id', userId);

  if (error) throw error;

  const history = data || [];
  const total = history.length;
  const correct = history.filter(h => h.correct).length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  // Calculate streak (consecutive days with practice)
  const today = new Date().toDateString();
  const uniqueDays = new Set(history.map(h => 
    new Date(h.practiced_at).toDateString()
  ));

  let streak = 0;
  let currentDate = new Date();
  while (uniqueDays.has(currentDate.toDateString())) {
    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return {
    total,
    correct,
    accuracy,
    streak,
  };
}

// ============================================================================
// AI CONTENT CACHE QUERIES
// ============================================================================

/**
 * Get AI-generated content from cache
 */
export async function getAIContent(
  wordId: string,
  contentType: string,
  vocabularyLevel?: number
) {
  let query = supabase
    .from('ai_content_cache')
    .select('*')
    .eq('word_id', wordId)
    .eq('content_type', contentType);

  if (vocabularyLevel !== undefined) {
    query = query.eq('vocabulary_level', vocabularyLevel);
  }

  const { data, error } = await query.maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Save AI-generated content to cache
 */
export async function saveAIContent(
  insert: AIContentCacheInsert
): Promise<void> {
  const { error } = await supabase
    .from('ai_content_cache')
    .upsert(insert, {
      onConflict: 'word_id,content_type,vocabulary_level',
    });

  if (error) throw error;
}

// ============================================================================
// USER QUERIES
// ============================================================================

/**
 * Get user by ID
 */
export async function getUser(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update user settings
 */
export async function updateUserSettings(
  userId: string,
  settings: Partial<{ vocabularyLevel: number; simplifyDefinitions: boolean; dailyGoal: number }>
) {
  const { error } = await supabase
    .from('users')
    .update({ settings })
    .eq('id', userId);

  if (error) throw error;
}

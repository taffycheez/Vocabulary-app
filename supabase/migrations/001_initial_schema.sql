-- Vocabulary App Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (ready for future multi-user)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  name TEXT,
  settings JSONB DEFAULT '{"vocabularyLevel": 3, "simplifyDefinitions": true, "dailyGoal": 10}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Words table
CREATE TABLE words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word TEXT UNIQUE NOT NULL,
  part_of_speech TEXT NOT NULL,
  definition TEXT NOT NULL,
  synonyms TEXT[] DEFAULT '{}',
  antonyms TEXT[] DEFAULT '{}',
  etymology TEXT,
  difficulty_level INTEGER CHECK (difficulty_level BETWEEN 1 AND 5),
  example_sentences TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI generated content cache
CREATE TABLE ai_content_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word_id UUID REFERENCES words(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL, -- 'definition', 'examples', 'mnemonic'
  vocabulary_level INTEGER,
  content JSONB NOT NULL,
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(word_id, content_type, vocabulary_level)
);

-- User word progress (FSRS data)
CREATE TABLE user_word_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  word_id UUID REFERENCES words(id) ON DELETE CASCADE,
  -- FSRS parameters
  stability FLOAT DEFAULT 1.0,
  difficulty FLOAT DEFAULT 5.0,
  elapsed_days INTEGER DEFAULT 0,
  scheduled_days INTEGER DEFAULT 1,
  reps INTEGER DEFAULT 0,
  lapses INTEGER DEFAULT 0,
  state TEXT DEFAULT 'new' CHECK (state IN ('new', 'learning', 'review', 'relearning')),
  last_review TIMESTAMPTZ,
  next_review TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, word_id)
);

-- Practice history
CREATE TABLE practice_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  word_id UUID REFERENCES words(id) ON DELETE CASCADE,
  practice_mode TEXT NOT NULL,
  correct BOOLEAN NOT NULL,
  rating INTEGER CHECK (rating BETWEEN 1 AND 4), -- FSRS rating: 1=Again, 2=Hard, 3=Good, 4=Easy
  time_taken_ms INTEGER,
  response_data JSONB, -- Store user's answer, AI feedback, etc.
  practiced_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_words_word ON words(word);
CREATE INDEX idx_words_difficulty ON words(difficulty_level);
CREATE INDEX idx_user_word_progress_user_id ON user_word_progress(user_id);
CREATE INDEX idx_user_word_progress_word_id ON user_word_progress(word_id);
CREATE INDEX idx_user_word_progress_next_review ON user_word_progress(next_review);
CREATE INDEX idx_user_word_progress_state ON user_word_progress(state);
CREATE INDEX idx_practice_history_user_id ON practice_history(user_id);
CREATE INDEX idx_practice_history_word_id ON practice_history(word_id);
CREATE INDEX idx_practice_history_practiced_at ON practice_history(practiced_at);
CREATE INDEX idx_ai_content_cache_word_id ON ai_content_cache(word_id);
CREATE INDEX idx_ai_content_cache_lookup ON ai_content_cache(word_id, content_type, vocabulary_level);

-- Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_word_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_history ENABLE ROW LEVEL SECURITY;

-- For now, allow all operations (single user mode)
-- When adding auth later, these will be replaced with auth.uid() policies
CREATE POLICY "Allow all for MVP" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for MVP" ON user_word_progress FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for MVP" ON practice_history FOR ALL USING (true) WITH CHECK (true);

-- Words and AI cache are publicly readable, admin writable
CREATE POLICY "Words are publicly readable" ON words FOR SELECT USING (true);
CREATE POLICY "Words admin insert" ON words FOR INSERT WITH CHECK (true);
CREATE POLICY "Words admin update" ON words FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "AI cache publicly readable" ON ai_content_cache FOR SELECT USING (true);
CREATE POLICY "AI cache all operations" ON ai_content_cache FOR INSERT WITH CHECK (true);
CREATE POLICY "AI cache update" ON ai_content_cache FOR UPDATE USING (true) WITH CHECK (true);

-- Create default test user for single-user mode
INSERT INTO users (id, email, name, settings) 
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'student@test.com',
  'Test Student',
  '{"vocabularyLevel": 3, "simplifyDefinitions": true, "dailyGoal": 10}'::jsonb
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_word_progress_updated_at BEFORE UPDATE ON user_word_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Success message
DO $$ 
BEGIN 
  RAISE NOTICE 'Database schema created successfully!';
  RAISE NOTICE 'Default user ID: 00000000-0000-0000-0000-000000000001';
END $$;

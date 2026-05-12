// TypeScript types for Supabase database
// These match the schema in supabase/migrations/001_initial_schema.sql

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string | null;
          name: string | null;
          settings: UserSettings;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email?: string | null;
          name?: string | null;
          settings?: UserSettings;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          name?: string | null;
          settings?: UserSettings;
          created_at?: string;
          updated_at?: string;
        };
      };
      words: {
        Row: {
          id: string;
          word: string;
          part_of_speech: string;
          definition: string;
          synonyms: string[];
          antonyms: string[];
          etymology: string | null;
          difficulty_level: number;
          example_sentences: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          word: string;
          part_of_speech: string;
          definition: string;
          synonyms?: string[];
          antonyms?: string[];
          etymology?: string | null;
          difficulty_level: number;
          example_sentences?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          word?: string;
          part_of_speech?: string;
          definition?: string;
          synonyms?: string[];
          antonyms?: string[];
          etymology?: string | null;
          difficulty_level?: number;
          example_sentences?: string[];
          created_at?: string;
        };
      };
      ai_content_cache: {
        Row: {
          id: string;
          word_id: string;
          content_type: string;
          vocabulary_level: number | null;
          content: any;
          generated_at: string;
        };
        Insert: {
          id?: string;
          word_id: string;
          content_type: string;
          vocabulary_level?: number | null;
          content: any;
          generated_at?: string;
        };
        Update: {
          id?: string;
          word_id?: string;
          content_type?: string;
          vocabulary_level?: number | null;
          content?: any;
          generated_at?: string;
        };
      };
      user_word_progress: {
        Row: {
          id: string;
          user_id: string;
          word_id: string;
          stability: number;
          difficulty: number;
          elapsed_days: number;
          scheduled_days: number;
          reps: number;
          lapses: number;
          state: 'new' | 'learning' | 'review' | 'relearning';
          last_review: string | null;
          next_review: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          word_id: string;
          stability?: number;
          difficulty?: number;
          elapsed_days?: number;
          scheduled_days?: number;
          reps?: number;
          lapses?: number;
          state?: 'new' | 'learning' | 'review' | 'relearning';
          last_review?: string | null;
          next_review?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          word_id?: string;
          stability?: number;
          difficulty?: number;
          elapsed_days?: number;
          scheduled_days?: number;
          reps?: number;
          lapses?: number;
          state?: 'new' | 'learning' | 'review' | 'relearning';
          last_review?: string | null;
          next_review?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      practice_history: {
        Row: {
          id: string;
          user_id: string;
          word_id: string;
          practice_mode: string;
          correct: boolean;
          rating: number | null;
          time_taken_ms: number | null;
          response_data: any;
          practiced_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          word_id: string;
          practice_mode: string;
          correct: boolean;
          rating?: number | null;
          time_taken_ms?: number | null;
          response_data?: any;
          practiced_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          word_id?: string;
          practice_mode?: string;
          correct?: boolean;
          rating?: number | null;
          time_taken_ms?: number | null;
          response_data?: any;
          practiced_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

// User settings type
export interface UserSettings {
  vocabularyLevel: 1 | 2 | 3 | 4 | 5;
  simplifyDefinitions: boolean;
  dailyGoal: number;
}

// Helper types for easier usage
export type Word = Database['public']['Tables']['words']['Row'];
export type WordInsert = Database['public']['Tables']['words']['Insert'];
export type WordUpdate = Database['public']['Tables']['words']['Update'];

export type User = Database['public']['Tables']['users']['Row'];
export type UserInsert = Database['public']['Tables']['users']['Insert'];
export type UserUpdate = Database['public']['Tables']['users']['Update'];

export type UserWordProgress = Database['public']['Tables']['user_word_progress']['Row'];
export type UserWordProgressInsert = Database['public']['Tables']['user_word_progress']['Insert'];
export type UserWordProgressUpdate = Database['public']['Tables']['user_word_progress']['Update'];

export type PracticeHistory = Database['public']['Tables']['practice_history']['Row'];
export type PracticeHistoryInsert = Database['public']['Tables']['practice_history']['Insert'];
export type PracticeHistoryUpdate = Database['public']['Tables']['practice_history']['Update'];

export type AIContentCache = Database['public']['Tables']['ai_content_cache']['Row'];
export type AIContentCacheInsert = Database['public']['Tables']['ai_content_cache']['Insert'];
export type AIContentCacheUpdate = Database['public']['Tables']['ai_content_cache']['Update'];

// Combined types for queries that join tables
export type WordWithProgress = Word & {
  progress?: UserWordProgress;
};

export type PracticeHistoryWithWord = PracticeHistory & {
  word: Word;
};

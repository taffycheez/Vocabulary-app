/**
 * FSRS (Free Spaced Repetition Scheduler) Algorithm
 * Based on the open-source FSRS algorithm
 * https://github.com/open-spaced-repetition/fsrs4anki
 */

import type { UserWordProgress } from '../supabase/types';

// FSRS Algorithm parameters (can be tuned based on data)
const FSRS_PARAMS = {
  // Initial stability for new cards
  w0: 0.4,
  w1: 0.6,
  w2: 2.4,
  w3: 5.8,
  w4: 4.93,
  w5: 0.94,
  w6: 0.86,
  w7: 0.01,
  w8: 1.49,
  w9: 0.14,
  w10: 0.94,
  w11: 2.18,
  w12: 0.05,
  w13: 0.34,
  w14: 1.26,
  w15: 0.29,
  w16: 2.61,
};

// Rating definitions
export enum Rating {
  Again = 1, // Complete failure
  Hard = 2,  // Difficult but correct
  Good = 3,  // Correct with some effort
  Easy = 4,  // Immediately correct
}

export interface FSRSSchedule {
  stability: number;
  difficulty: number;
  scheduledDays: number;
  nextReview: Date;
  state: 'new' | 'learning' | 'review' | 'relearning';
}

/**
 * Calculate the initial stability for a new card based on rating
 */
function getInitialStability(rating: Rating): number {
  switch (rating) {
    case Rating.Again:
      return FSRS_PARAMS.w0;
    case Rating.Hard:
      return FSRS_PARAMS.w1;
    case Rating.Good:
      return FSRS_PARAMS.w2;
    case Rating.Easy:
      return FSRS_PARAMS.w3;
  }
}

/**
 * Calculate the initial difficulty for a new card based on rating
 */
function getInitialDifficulty(rating: Rating): number {
  return FSRS_PARAMS.w4 - (rating - 3) * FSRS_PARAMS.w5;
}

/**
 * Calculate the next difficulty
 */
function calculateNextDifficulty(
  currentDifficulty: number,
  rating: Rating
): number {
  const deltaD = -(rating - 3) * FSRS_PARAMS.w6;
  const nextDifficulty = currentDifficulty + deltaD;
  
  // Clamp difficulty between 1 and 10
  return Math.max(1, Math.min(10, nextDifficulty));
}

/**
 * Calculate the next stability for learning/review cards
 */
function calculateNextStability(
  currentStability: number,
  currentDifficulty: number,
  elapsedDays: number,
  rating: Rating,
  state: string
): number {
  const retrievability = Math.exp(
    Math.log(0.9) * elapsedDays / currentStability
  );

  if (state === 'new' || state === 'learning') {
    // For new/learning cards
    switch (rating) {
      case Rating.Again:
        return FSRS_PARAMS.w11 * currentStability;
      case Rating.Hard:
        return FSRS_PARAMS.w12 + currentStability;
      case Rating.Good:
        return currentStability * (1 + Math.exp(FSRS_PARAMS.w8) *
          (11 - currentDifficulty) *
          Math.pow(currentStability, -FSRS_PARAMS.w9) *
          (Math.exp((1 - retrievability) * FSRS_PARAMS.w10) - 1));
      case Rating.Easy:
        return currentStability * (1 + Math.exp(FSRS_PARAMS.w8) *
          (11 - currentDifficulty) *
          Math.pow(currentStability, -FSRS_PARAMS.w9) *
          (Math.exp((1 - retrievability) * FSRS_PARAMS.w10) - 1) *
          FSRS_PARAMS.w15);
    }
  } else {
    // For review/relearning cards
    switch (rating) {
      case Rating.Again:
        return FSRS_PARAMS.w11 * Math.pow(currentDifficulty, -FSRS_PARAMS.w12) *
          (Math.pow(currentStability + 1, FSRS_PARAMS.w13) - 1) *
          Math.exp((1 - retrievability) * FSRS_PARAMS.w14);
      case Rating.Hard:
        return currentStability * (1 + Math.exp(FSRS_PARAMS.w8) *
          (11 - currentDifficulty) *
          Math.pow(currentStability, -FSRS_PARAMS.w9) *
          (Math.exp((1 - retrievability) * FSRS_PARAMS.w10) - 1) *
          FSRS_PARAMS.w16);
      case Rating.Good:
        return currentStability * (1 + Math.exp(FSRS_PARAMS.w8) *
          (11 - currentDifficulty) *
          Math.pow(currentStability, -FSRS_PARAMS.w9) *
          (Math.exp((1 - retrievability) * FSRS_PARAMS.w10) - 1));
      case Rating.Easy:
        return currentStability * (1 + Math.exp(FSRS_PARAMS.w8) *
          (11 - currentDifficulty) *
          Math.pow(currentStability, -FSRS_PARAMS.w9) *
          (Math.exp((1 - retrievability) * FSRS_PARAMS.w10) - 1) *
          FSRS_PARAMS.w15);
    }
  }

  return currentStability;
}

/**
 * Determine the next state based on current state and rating
 */
function calculateNextState(
  currentState: string,
  rating: Rating
): 'new' | 'learning' | 'review' | 'relearning' {
  if (rating === Rating.Again) {
    return currentState === 'new' || currentState === 'learning' 
      ? 'learning' 
      : 'relearning';
  }

  switch (currentState) {
    case 'new':
      return 'learning';
    case 'learning':
      return rating >= Rating.Good ? 'review' : 'learning';
    case 'review':
      return 'review';
    case 'relearning':
      return rating >= Rating.Good ? 'review' : 'relearning';
    default:
      return 'learning';
  }
}

/**
 * Calculate scheduled days based on stability
 * Shorter intervals for new/learning cards
 */
function calculateScheduledDays(
  stability: number,
  state: string
): number {
  // For new/learning cards, use shorter intervals
  if (state === 'learning' || state === 'relearning') {
    return Math.max(1, Math.round(stability * 0.5));
  }

  // For review cards, use full stability
  return Math.max(1, Math.round(stability));
}

/**
 * Main function: Calculate the next review schedule for a word
 */
export function calculateNextReview(
  progress: UserWordProgress,
  rating: Rating,
  currentDate: Date = new Date()
): FSRSSchedule {
  const elapsedDays = progress.last_review
    ? Math.max(0, Math.floor(
        (currentDate.getTime() - new Date(progress.last_review).getTime()) / 
        (1000 * 60 * 60 * 24)
      ))
    : 0;

  let nextStability: number;
  let nextDifficulty: number;
  let nextState: 'new' | 'learning' | 'review' | 'relearning';

  // Handle new cards
  if (progress.state === 'new' && progress.reps === 0) {
    nextStability = getInitialStability(rating);
    nextDifficulty = getInitialDifficulty(rating);
    nextState = rating === Rating.Again ? 'learning' : 'learning';
  } else {
    // Calculate based on current progress
    nextStability = calculateNextStability(
      progress.stability,
      progress.difficulty,
      elapsedDays,
      rating,
      progress.state
    );
    nextDifficulty = calculateNextDifficulty(progress.difficulty, rating);
    nextState = calculateNextState(progress.state, rating);
  }

  // Calculate scheduled days
  const scheduledDays = calculateScheduledDays(nextStability, nextState);

  // Calculate next review date
  const nextReview = new Date(currentDate);
  nextReview.setDate(nextReview.getDate() + scheduledDays);

  return {
    stability: nextStability,
    difficulty: nextDifficulty,
    scheduledDays,
    nextReview,
    state: nextState,
  };
}

/**
 * Get all four possible schedules for a card (for preview)
 * Useful for showing users when the card will be due based on their rating
 */
export function getSchedulePreview(
  progress: UserWordProgress,
  currentDate: Date = new Date()
): Record<Rating, FSRSSchedule> {
  return {
    [Rating.Again]: calculateNextReview(progress, Rating.Again, currentDate),
    [Rating.Hard]: calculateNextReview(progress, Rating.Hard, currentDate),
    [Rating.Good]: calculateNextReview(progress, Rating.Good, currentDate),
    [Rating.Easy]: calculateNextReview(progress, Rating.Easy, currentDate),
  };
}

/**
 * Helper to format the scheduled days into a human-readable string
 */
export function formatScheduledDays(days: number): string {
  if (days === 0) return 'Now';
  if (days === 1) return '1 day';
  if (days < 30) return `${days} days`;
  if (days < 365) {
    const months = Math.round(days / 30);
    return months === 1 ? '1 month' : `${months} months`;
  }
  const years = Math.round(days / 365);
  return years === 1 ? '1 year' : `${years} years`;
}

/**
 * Convert a correctness boolean to a Rating
 * Used for simpler practice modes that don't have 4-point scale
 */
export function correctnessToRating(
  correct: boolean,
  confidence: 'easy' | 'normal' = 'normal'
): Rating {
  if (!correct) return Rating.Again;
  return confidence === 'easy' ? Rating.Easy : Rating.Good;
}

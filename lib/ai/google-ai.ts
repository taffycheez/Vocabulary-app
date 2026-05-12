import { GoogleGenerativeAI } from '@google/generative-ai';
import { getAIContent, saveAIContent } from '../supabase/queries';
import type { Word } from '../supabase/types';

const apiKey = process.env.NEXT_PUBLIC_GOOGLE_AI_KEY;

if (!apiKey) {
  throw new Error('Missing NEXT_PUBLIC_GOOGLE_AI_KEY environment variable');
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'models/gemini-pro' });

// ============================================================================
// SIMPLIFIED DEFINITIONS
// ============================================================================

/**
 * Get a simplified definition for a word, appropriate for the user's vocabulary level
 * Uses caching to avoid repeated API calls
 */
export async function getSimplifiedDefinition(
  word: Word,
  vocabularyLevel: number
): Promise<string> {
  // Check cache first
  const cached = await getAIContent(word.id, 'definition', vocabularyLevel);
  if (cached) {
    return cached.content.text;
  }

  // Generate with AI
  const prompt = `
Word: "${word.word}"
Standard definition: "${word.definition}"

Rewrite this definition for someone with vocabulary level ${vocabularyLevel}/5 (where 1 is elementary and 5 is advanced).
Use simpler words and shorter sentences. Maximum 20 words.
Do not use the word "${word.word}" itself in the definition.
Return only the simplified definition, nothing else.
  `.trim();

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Save to cache
    await saveAIContent({
      word_id: word.id,
      content_type: 'definition',
      vocabulary_level: vocabularyLevel,
      content: { text },
    });

    return text;
  } catch (error) {
    console.error('Error generating simplified definition:', error);
    // Fallback to original definition
    return word.definition;
  }
}

// ============================================================================
// EXAMPLE SENTENCES
// ============================================================================

/**
 * Generate example sentences for a word
 * Uses caching to avoid repeated API calls
 */
export async function generateExampleSentences(
  word: Word,
  count: number = 3
): Promise<string[]> {
  // Check cache first
  const cached = await getAIContent(word.id, 'examples');
  if (cached?.content?.sentences) {
    return cached.content.sentences.slice(0, count);
  }

  // Generate with AI
  const prompt = `
Generate ${count} example sentences using the word "${word.word}" (meaning: ${word.definition}).
Make them appropriate for a 12-year-old student.
Sentences should be diverse in context (school, home, nature, sports, etc.).
Each sentence should be under 20 words and clearly demonstrate the word's meaning.
Return the sentences as a JSON array: ["sentence1", "sentence2", "sentence3"]
  `.trim();

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Parse JSON response (handle markdown code blocks if present)
    const jsonText = text.replace(/```json\n?|\n?```/g, '').trim();
    const sentences = JSON.parse(jsonText);

    if (!Array.isArray(sentences)) {
      throw new Error('Response was not an array');
    }

    // Save to cache
    await saveAIContent({
      word_id: word.id,
      content_type: 'examples',
      content: { sentences },
    });

    return sentences.slice(0, count);
  } catch (error) {
    console.error('Error generating example sentences:', error);
    // Fallback to example sentences from database if available
    return word.example_sentences?.slice(0, count) || [];
  }
}

// ============================================================================
// SENTENCE EVALUATION
// ============================================================================

export interface SentenceEvaluation {
  correct: boolean;
  feedback: string;
  score: number;
  grammaticallyCorrect: boolean;
  wordUsedCorrectly: boolean;
  showsUnderstanding: boolean;
}

/**
 * Evaluate a student's sentence using the target word
 * This is NOT cached - always real-time evaluation
 */
export async function evaluateSentence(
  word: Word,
  userSentence: string
): Promise<SentenceEvaluation> {
  const prompt = `
Word: "${word.word}"
Meaning: "${word.definition}"
Student's sentence: "${userSentence}"

Evaluate if the sentence correctly uses the word. Consider:
1. Is it grammatically correct?
2. Is the word used correctly in context?
3. Does it demonstrate understanding of the word's meaning?

Provide:
- Brief, encouraging feedback (1-2 sentences)
- A score from 0 to 10

Return your evaluation as JSON:
{
  "grammaticallyCorrect": boolean,
  "wordUsedCorrectly": boolean,
  "showsUnderstanding": boolean,
  "feedback": "string",
  "score": number (0-10)
}
  `.trim();

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Parse JSON response
    const jsonText = text.replace(/```json\n?|\n?```/g, '').trim();
    const evaluation = JSON.parse(jsonText);

    return {
      correct: evaluation.wordUsedCorrectly && evaluation.grammaticallyCorrect,
      feedback: evaluation.feedback,
      score: evaluation.score,
      grammaticallyCorrect: evaluation.grammaticallyCorrect,
      wordUsedCorrectly: evaluation.wordUsedCorrectly,
      showsUnderstanding: evaluation.showsUnderstanding,
    };
  } catch (error) {
    console.error('Error evaluating sentence:', error);

    // Fallback: simple check that the word is in the sentence
    const wordInSentence = userSentence.toLowerCase().includes(word.word.toLowerCase());

    return {
      correct: wordInSentence,
      feedback: wordInSentence
        ? 'Good attempt! Your sentence uses the word correctly.'
        : `Make sure to use the word "${word.word}" in your sentence.`,
      score: wordInSentence ? 7 : 3,
      grammaticallyCorrect: true,
      wordUsedCorrectly: wordInSentence,
      showsUnderstanding: wordInSentence,
    };
  }
}

// ============================================================================
// MNEMONICS / MEMORY HOOKS
// ============================================================================

/**
 * Generate a memory hook or mnemonic for a word
 * Uses caching to avoid repeated API calls
 */
export async function generateMnemonic(word: Word): Promise<string> {
  // Check cache first
  const cached = await getAIContent(word.id, 'mnemonic');
  if (cached?.content?.text) {
    return cached.content.text;
  }

  // Generate with AI
  const prompt = `
Word: "${word.word}"
Definition: "${word.definition}"

Create a fun, memorable mnemonic or memory hook to help a 12-year-old remember this word.
DO NOT just explain the etymology or word origin - that's not helpful for a child.
Instead, create something vivid, funny, or use creative associations that relate to things a child knows.
For example: visual imagery, rhymes, silly stories, or connections to familiar things.
Keep it under 30 words and make it casual and friendly.
Return only the mnemonic, nothing else.
  `.trim();

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Save to cache
    await saveAIContent({
      word_id: word.id,
      content_type: 'mnemonic',
      content: { text },
    });

    return text;
  } catch (error) {
    console.error('Error generating mnemonic:', error);

    // Fallback: use etymology if available
    if (word.etymology) {
      return `💡 Word origin: ${word.etymology}`;
    }

    return 'Think about how this word sounds and what it means!';
  }
}

// ============================================================================
// USAGE TRACKING
// ============================================================================

/**
 * Track API usage to help monitor costs
 * In production, this would be stored in the database
 */
let usageCount = 0;

export function trackAIUsage() {
  usageCount++;
  if (usageCount % 10 === 0) {
    console.log(`[AI Usage] Total API calls: ${usageCount}`);
  }
}

export function getAIUsageCount() {
  return usageCount;
}

export function resetAIUsageCount() {
  usageCount = 0;
}

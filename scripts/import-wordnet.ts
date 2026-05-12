/**
 * WordNet Import Script
 *
 * This script imports vocabulary words from WordNet into the Supabase database.
 * Since direct WordNet access requires additional setup, this version uses a
 * curated list of high-quality vocabulary words suitable for advanced learners.
 *
 * Run with: npm run import-words
 */

import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import type { WordInsert } from '../lib/supabase/types';

// Load environment variables
config({ path: '.env.local' });

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Sample high-quality vocabulary words for advanced learners
// In production, this would fetch from WordNet or Wiktionary APIs
const VOCABULARY_WORDS: WordInsert[] = [
  {
    word: 'ephemeral',
    part_of_speech: 'adjective',
    definition: 'Lasting for a very short time; transient',
    synonyms: ['fleeting', 'transient', 'momentary', 'temporary', 'brief'],
    antonyms: ['permanent', 'enduring', 'lasting', 'eternal', 'perpetual'],
    etymology: 'From Greek ephemeros "lasting only a day", from epi "upon" + hemera "day"',
    difficulty_level: 4,
    example_sentences: [
      'The beauty of cherry blossoms is ephemeral, lasting only a few weeks each spring.',
      'Social media posts have an ephemeral quality, quickly buried by newer content.',
      'The artist sought to capture the ephemeral quality of light at dawn.',
    ],
  },
  {
    word: 'eloquent',
    part_of_speech: 'adjective',
    definition: 'Fluent or persuasive in speaking or writing',
    synonyms: ['articulate', 'expressive', 'fluent', 'persuasive', 'silver-tongued'],
    antonyms: ['inarticulate', 'tongue-tied', 'hesitant', 'unclear'],
    etymology: 'From Latin eloquens "speaking out", from e- "out" + loqui "to speak"',
    difficulty_level: 3,
    example_sentences: [
      'The president gave an eloquent speech that moved the entire nation.',
      'Her eloquent defense of the policy convinced many skeptics.',
      'He was known for his eloquent writing style and powerful metaphors.',
    ],
  },
  {
    word: 'benevolent',
    part_of_speech: 'adjective',
    definition: 'Well-meaning and kindly; showing goodwill',
    synonyms: ['kind', 'compassionate', 'charitable', 'generous', 'philanthropic'],
    antonyms: ['malevolent', 'cruel', 'unkind', 'malicious', 'hostile'],
    etymology: 'From Latin benevolens, from bene "well" + volens "wishing"',
    difficulty_level: 3,
    example_sentences: [
      'The benevolent millionaire donated millions to local schools.',
      'She had a benevolent smile that made everyone feel welcome.',
      'The king was remembered as a benevolent ruler who cared for his people.',
    ],
  },
  {
    word: 'meticulous',
    part_of_speech: 'adjective',
    definition: 'Showing great attention to detail; very careful and precise',
    synonyms: ['careful', 'thorough', 'precise', 'scrupulous', 'fastidious'],
    antonyms: ['careless', 'sloppy', 'negligent', 'haphazard'],
    etymology: 'From Latin meticulosus "fearful", from metus "fear"',
    difficulty_level: 4,
    example_sentences: [
      'The detective was meticulous in examining every piece of evidence.',
      'She kept meticulous records of all her expenses.',
      'His meticulous attention to detail made him an excellent surgeon.',
    ],
  },
  {
    word: 'ambiguous',
    part_of_speech: 'adjective',
    definition: 'Open to more than one interpretation; unclear or inexact',
    synonyms: ['unclear', 'vague', 'cryptic', 'enigmatic', 'equivocal'],
    antonyms: ['clear', 'unambiguous', 'explicit', 'definite', 'obvious'],
    etymology: 'From Latin ambiguus "having double meaning", from ambigere "to wander"',
    difficulty_level: 4,
    example_sentences: [
      'The politician gave an ambiguous answer to avoid taking a clear stance.',
      'The ending of the film was deliberately ambiguous, leaving viewers to interpret it.',
      'His ambiguous instructions confused the entire team.',
    ],
  },
  {
    word: 'diligent',
    part_of_speech: 'adjective',
    definition: 'Having or showing care and conscientiousness in work or duties',
    synonyms: ['hardworking', 'industrious', 'assiduous', 'conscientious', 'dedicated'],
    antonyms: ['lazy', 'careless', 'negligent', 'slack'],
    etymology: 'From Latin diligere "to value highly, take delight in"',
    difficulty_level: 2,
    example_sentences: [
      'She was a diligent student who never missed an assignment.',
      'Through diligent practice, he mastered the piano.',
      'The team made diligent efforts to meet the deadline.',
    ],
  },
  {
    word: 'resilient',
    part_of_speech: 'adjective',
    definition: 'Able to withstand or recover quickly from difficult conditions',
    synonyms: ['tough', 'strong', 'hardy', 'adaptable', 'flexible'],
    antonyms: ['fragile', 'weak', 'brittle', 'delicate'],
    etymology: 'From Latin resilire "to rebound, recoil"',
    difficulty_level: 3,
    example_sentences: [
      'Children are remarkably resilient and can adapt to change quickly.',
      'The city proved resilient after the natural disaster.',
      'Her resilient spirit helped her overcome many challenges.',
    ],
  },
  {
    word: 'skeptical',
    part_of_speech: 'adjective',
    definition: 'Not easily convinced; having doubts or reservations',
    synonyms: ['doubtful', 'dubious', 'questioning', 'cynical', 'suspicious'],
    antonyms: ['trusting', 'credulous', 'believing', 'convinced'],
    etymology: 'From Greek skeptikos "thoughtful, inquiring"',
    difficulty_level: 3,
    example_sentences: [
      'Many scientists were skeptical of the new theory.',
      'She remained skeptical despite his assurances.',
      'It\'s healthy to be skeptical of too-good-to-be-true offers.',
    ],
  },
  {
    word: 'profound',
    part_of_speech: 'adjective',
    definition: 'Very great or intense; showing deep insight or understanding',
    synonyms: ['deep', 'intense', 'extreme', 'philosophical', 'thoughtful'],
    antonyms: ['shallow', 'superficial', 'trivial', 'minor'],
    etymology: 'From Latin profundus "deep, vast"',
    difficulty_level: 3,
    example_sentences: [
      'The book had a profound effect on my thinking.',
      'She made several profound observations about human nature.',
      'The loss left a profound sadness in his heart.',
    ],
  },
  {
    word: 'arbitrary',
    part_of_speech: 'adjective',
    definition: 'Based on random choice or personal whim, rather than reason or system',
    synonyms: ['random', 'capricious', 'whimsical', 'unreasonable', 'subjective'],
    antonyms: ['systematic', 'reasoned', 'rational', 'logical'],
    etymology: 'From Latin arbitrarius "uncertain, depending on the will of an arbiter"',
    difficulty_level: 4,
    example_sentences: [
      'The rule seemed arbitrary and unfair to many students.',
      'They made an arbitrary decision without consulting the data.',
      'The judge warned against arbitrary enforcement of the law.',
    ],
  },
  {
    word: 'pragmatic',
    part_of_speech: 'adjective',
    definition: 'Dealing with things sensibly and realistically in a practical way',
    synonyms: ['practical', 'realistic', 'sensible', 'down-to-earth', 'matter-of-fact'],
    antonyms: ['impractical', 'idealistic', 'unrealistic', 'theoretical'],
    etymology: 'From Greek pragmatikos "practical, active"',
    difficulty_level: 4,
    example_sentences: [
      'She took a pragmatic approach to solving the problem.',
      'The manager was pragmatic about the budget constraints.',
      'His pragmatic advice helped us make a realistic plan.',
    ],
  },
  {
    word: 'tenacious',
    part_of_speech: 'adjective',
    definition: 'Tending to keep a firm hold; persistent and determined',
    synonyms: ['persistent', 'determined', 'stubborn', 'resolute', 'dogged'],
    antonyms: ['yielding', 'weak', 'irresolute', 'uncommitted'],
    etymology: 'From Latin tenax "holding fast"',
    difficulty_level: 4,
    example_sentences: [
      'Her tenacious pursuit of justice never wavered.',
      'The tenacious journalist refused to drop the story.',
      'His tenacious grip on the rope saved his life.',
    ],
  },
  {
    word: 'subtle',
    part_of_speech: 'adjective',
    definition: 'So delicate or precise as to be difficult to analyze or describe',
    synonyms: ['delicate', 'fine', 'understated', 'indirect', 'elusive'],
    antonyms: ['obvious', 'blatant', 'conspicuous', 'crude'],
    etymology: 'From Latin subtilis "fine, thin, delicate"',
    difficulty_level: 3,
    example_sentences: [
      'There was a subtle difference between the two paintings.',
      'She gave him a subtle hint about the surprise party.',
      'The perfume had a subtle floral scent.',
    ],
  },
  {
    word: 'candid',
    part_of_speech: 'adjective',
    definition: 'Truthful and straightforward; frank and sincere',
    synonyms: ['frank', 'honest', 'direct', 'forthright', 'plain-spoken'],
    antonyms: ['dishonest', 'evasive', 'indirect', 'deceptive'],
    etymology: 'From Latin candidus "white, pure, sincere"',
    difficulty_level: 3,
    example_sentences: [
      'She appreciated his candid feedback about her performance.',
      'In a candid interview, the actor discussed his struggles.',
      'Let me be candid: this plan won\'t work.',
    ],
  },
  {
    word: 'contemplate',
    part_of_speech: 'verb',
    definition: 'Look thoughtfully for a long time at; think about',
    synonyms: ['ponder', 'consider', 'reflect', 'meditate', 'muse'],
    antonyms: ['ignore', 'disregard', 'overlook'],
    etymology: 'From Latin contemplari "to gaze attentively"',
    difficulty_level: 3,
    example_sentences: [
      'He sat by the lake to contemplate his future.',
      'The committee will contemplate the proposal before voting.',
      'She contemplated the meaning of the poem.',
    ],
  },
  {
    word: 'ubiquitous',
    part_of_speech: 'adjective',
    definition: 'Present, appearing, or found everywhere',
    synonyms: ['omnipresent', 'everywhere', 'pervasive', 'universal', 'widespread'],
    antonyms: ['rare', 'scarce', 'absent', 'uncommon'],
    etymology: 'From Latin ubique "everywhere"',
    difficulty_level: 5,
    example_sentences: [
      'Cell phones have become ubiquitous in modern society.',
      'The ubiquitous coffee shops can be found on every corner.',
      'Social media is now ubiquitous among teenagers.',
    ],
  },
  {
    word: 'articulate',
    part_of_speech: 'adjective',
    definition: 'Having or showing the ability to speak fluently and coherently',
    synonyms: ['eloquent', 'fluent', 'expressive', 'well-spoken', 'coherent'],
    antonyms: ['inarticulate', 'unclear', 'incoherent', 'tongue-tied'],
    etymology: 'From Latin articulatus "jointed, distinct"',
    difficulty_level: 3,
    example_sentences: [
      'She was an articulate speaker who could explain complex ideas clearly.',
      'The student gave an articulate presentation on climate change.',
      'He struggled to articulate his feelings.',
    ],
  },
  {
    word: 'zealous',
    part_of_speech: 'adjective',
    definition: 'Having or showing great energy or enthusiasm in pursuit of a cause',
    synonyms: ['enthusiastic', 'passionate', 'fervent', 'ardent', 'eager'],
    antonyms: ['apathetic', 'indifferent', 'unenthusiastic', 'lukewarm'],
    etymology: 'From Greek zelos "zeal, ardor, jealousy"',
    difficulty_level: 4,
    example_sentences: [
      'She was a zealous advocate for environmental protection.',
      'His zealous dedication to the project impressed everyone.',
      'The coach was zealous about fitness and discipline.',
    ],
  },
  {
    word: 'mundane',
    part_of_speech: 'adjective',
    definition: 'Lacking interest or excitement; dull and ordinary',
    synonyms: ['ordinary', 'routine', 'everyday', 'commonplace', 'humdrum'],
    antonyms: ['extraordinary', 'exciting', 'unusual', 'remarkable'],
    etymology: 'From Latin mundanus "worldly"',
    difficulty_level: 3,
    example_sentences: [
      'She dreamed of escaping her mundane office job.',
      'Even mundane tasks can be enjoyable with the right attitude.',
      'The book transformed mundane activities into magical adventures.',
    ],
  },
  {
    word: 'exemplary',
    part_of_speech: 'adjective',
    definition: 'Serving as a desirable model; very good',
    synonyms: ['outstanding', 'excellent', 'ideal', 'model', 'admirable'],
    antonyms: ['poor', 'unacceptable', 'deficient', 'inferior'],
    etymology: 'From Latin exemplaris "serving as a pattern"',
    difficulty_level: 4,
    example_sentences: [
      'Her exemplary behavior earned her a scholarship.',
      'The soldier received a medal for exemplary service.',
      'His exemplary work ethic inspired his colleagues.',
    ],
  },
];

async function importWords() {
  console.log('🚀 Starting WordNet vocabulary import...\n');

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const word of VOCABULARY_WORDS) {
    try {
      // Check if word already exists
      const { data: existing } = await supabase
        .from('words')
        .select('id')
        .eq('word', word.word)
        .single();

      if (existing) {
        console.log(`⏭️  Skipping "${word.word}" (already exists)`);
        skipCount++;
        continue;
      }

      // Insert the word
      const { error } = await supabase
        .from('words')
        .insert(word);

      if (error) {
        console.error(`❌ Error importing "${word.word}":`, error.message);
        errorCount++;
      } else {
        console.log(`✅ Imported: ${word.word} (difficulty: ${word.difficulty_level})`);
        successCount++;
      }
    } catch (error) {
      console.error(`❌ Unexpected error with "${word.word}":`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Import Summary:');
  console.log(`   ✅ Successfully imported: ${successCount}`);
  console.log(`   ⏭️  Skipped (already exist): ${skipCount}`);
  console.log(`   ❌ Errors: ${errorCount}`);
  console.log(`   📚 Total processed: ${VOCABULARY_WORDS.length}`);

  if (successCount > 0) {
    console.log('\n🎉 Import complete! You can now start using the vocabulary app.');
  }
}

// Run the import
importWords()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });

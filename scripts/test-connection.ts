/**
 * Test Supabase connection and check database state
 */

import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  console.log('🔍 Testing Supabase connection...\n');

  // Test 1: Check connection
  console.log('1️⃣ Checking connection...');
  console.log(`   URL: ${supabaseUrl}`);
  console.log(`   Key: ${supabaseAnonKey.substring(0, 20)}...`);

  // Test 2: Check if tables exist
  console.log('\n2️⃣ Checking tables...');
  
  try {
    const tables = ['users', 'words', 'ai_content_cache', 'user_word_progress', 'practice_history'];
    
    for (const table of tables) {
      const { data, error } = await supabase.from(table).select('*').limit(1);
      
      if (error) {
        console.log(`   ❌ ${table}: Error - ${error.message}`);
      } else {
        console.log(`   ✅ ${table}: Accessible`);
      }
    }
  } catch (error) {
    console.error('   ❌ Error checking tables:', error);
  }

  // Test 3: Check words table specifically
  console.log('\n3️⃣ Checking words table...');
  
  try {
    const { data, error, count } = await supabase
      .from('words')
      .select('*', { count: 'exact' });

    if (error) {
      console.error('   ❌ Error querying words:', error);
      console.error('   Details:', JSON.stringify(error, null, 2));
    } else {
      console.log(`   ✅ Query successful`);
      console.log(`   📊 Total words: ${count || data?.length || 0}`);
      
      if (data && data.length > 0) {
        console.log(`   📖 Sample words:`);
        data.slice(0, 3).forEach((word: any) => {
          console.log(`      - ${word.word} (${word.part_of_speech})`);
        });
      } else {
        console.log(`   ⚠️  Words table is empty`);
      }
    }
  } catch (error) {
    console.error('   ❌ Unexpected error:', error);
  }

  // Test 4: Check users table
  console.log('\n4️⃣ Checking users table...');
  
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*');

    if (error) {
      console.error('   ❌ Error querying users:', error.message);
    } else {
      console.log(`   ✅ Query successful`);
      console.log(`   👤 Total users: ${data?.length || 0}`);
      
      if (data && data.length > 0) {
        data.forEach((user: any) => {
          console.log(`      - ${user.email || 'No email'} (ID: ${user.id.substring(0, 8)}...)`);
        });
      }
    }
  } catch (error) {
    console.error('   ❌ Unexpected error:', error);
  }

  console.log('\n✨ Connection test complete');
}

testConnection()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });

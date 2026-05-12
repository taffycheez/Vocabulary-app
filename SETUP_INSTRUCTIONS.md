# 🚀 Setup Instructions

## Prerequisites

- ✅ Supabase account created
- ✅ Google AI Studio API key obtained
- ✅ Environment variables configured in `.env.local`
- ✅ Dependencies installed (`npm install`)

## Step 1: Create Database Schema

1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/xzuuwbehpbugtelawifm
2. Click on **"SQL Editor"** in the left sidebar
3. Click **"New Query"**
4. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
5. Paste into the SQL Editor
6. Click **"Run"** (or press Ctrl+Enter)

**Expected output:**
```
NOTICE: Database schema created successfully!
NOTICE: Default user ID: 00000000-0000-0000-0000-000000000001
```

## Step 2: Verify Tables Created

1. Click on **"Table Editor"** in the left sidebar
2. You should see these 5 tables:
   - ✅ **users** - User accounts and settings
   - ✅ **words** - Vocabulary word database
   - ✅ **ai_content_cache** - AI-generated content cache
   - ✅ **user_word_progress** - FSRS spaced repetition data
   - ✅ **practice_history** - Practice session history

3. Click on the **"users"** table
4. You should see 1 row with email "student@test.com"

## Step 3: Import Vocabulary Words

Run the import script to add 20 curated vocabulary words to your database:

```bash
npm run import-words
```

**Expected output:**
```
🚀 Starting WordNet vocabulary import...

✅ Imported: ephemeral (difficulty: 4)
✅ Imported: eloquent (difficulty: 3)
✅ Imported: benevolent (difficulty: 3)
...

📊 Import Summary:
   ✅ Successfully imported: 20
   ⏭️  Skipped (already exist): 0
   ❌ Errors: 0
   📚 Total processed: 20

🎉 Import complete! You can now start using the vocabulary app.
```

## Step 4: Start Development Server

```bash
npm run dev
```

Open http://localhost:3000 to see the app.

---

## Quick Reference Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run import-words` | Import vocabulary words |
| `npm run lint` | Run ESLint |

---

## Troubleshooting

### ❌ "Missing Supabase environment variables"

**Solution:** Make sure `.env.local` exists with correct credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xzuuwbehpbugtelawifm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
NEXT_PUBLIC_GOOGLE_AI_KEY=AIzaSyC...
```

### ❌ "Cannot find module '@supabase/supabase-js'"

**Solution:** Run `npm install` again

### ❌ SQL Error: "relation already exists"

**Solution:** Tables already created. You can either:
1. Skip this step and proceed
2. Drop all tables first:
```sql
DROP TABLE IF EXISTS practice_history CASCADE;
DROP TABLE IF EXISTS user_word_progress CASCADE;
DROP TABLE IF EXISTS ai_content_cache CASCADE;
DROP TABLE IF EXISTS words CASCADE;
DROP TABLE IF EXISTS users CASCADE;
```

### ❌ Import script error: "duplicate key value"

**Solution:** Words already imported. This is safe to ignore, or run with different words.

### ⚠️ Words table is empty after import

**Solution:** Check Supabase logs:
1. Go to Supabase Dashboard → Logs → Database
2. Look for error messages
3. Verify your anon key has INSERT permission

---

## Next Steps

After completing setup:
1. ✅ Database schema created
2. ✅ Words imported
3. ➡️ Build UI components (continue with development)
4. ➡️ Test practice modes
5. ➡️ Deploy to Vercel

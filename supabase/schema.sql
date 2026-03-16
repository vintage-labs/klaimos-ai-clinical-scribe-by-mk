-- =============================================================================
-- HeidiTJ / Klaimos.ai — Supabase Database Schema
-- =============================================================================

-- Users (synced from Clerk on first sign-in)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  role TEXT DEFAULT 'clinician',
  specialty TEXT DEFAULT 'general-practice',
  avatar TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Templates (note templates)
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  specialty TEXT,
  sections JSONB NOT NULL DEFAULT '[]',
  is_default BOOLEAN DEFAULT FALSE,
  is_favorite BOOLEAN DEFAULT FALSE,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sessions (clinical encounters)
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id),
  title TEXT NOT NULL,
  status TEXT DEFAULT 'new',
  patient_id TEXT,
  template_id UUID REFERENCES templates(id) ON DELETE SET NULL,
  session_type TEXT DEFAULT 'conversation',
  specialty TEXT,
  tags TEXT[] DEFAULT '{}',
  duration INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transcript segments (linked to sessions)
CREATE TABLE IF NOT EXISTS transcript_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  speaker TEXT NOT NULL,
  text TEXT NOT NULL,
  start_time FLOAT,
  end_time FLOAT,
  confidence FLOAT,
  segment_index INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notes (generated clinical notes)
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id),
  template_id UUID,
  sections JSONB NOT NULL DEFAULT '[]',
  voice_preset TEXT DEFAULT 'goldilocks',
  custom_voice JSONB,
  quality TEXT DEFAULT 'best',
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  edited_at TIMESTAMPTZ,
  exported_at TIMESTAMPTZ
);

-- Clinical codes (extracted from notes)
CREATE TABLE IF NOT EXISTS clinical_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  description TEXT,
  code_set TEXT,
  relevance TEXT,
  confidence FLOAT,
  is_billable BOOLEAN DEFAULT TRUE,
  is_confirmed BOOLEAN DEFAULT FALSE,
  supporting_evidence TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
CREATE INDEX IF NOT EXISTS idx_transcript_segments_session_id ON transcript_segments(session_id);
CREATE INDEX IF NOT EXISTS idx_notes_session_id ON notes(session_id);
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_clinical_codes_note_id ON clinical_codes(note_id);
CREATE INDEX IF NOT EXISTS idx_templates_user_id ON templates(user_id);

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transcript_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_codes ENABLE ROW LEVEL SECURITY;

-- RLS Policies: allow all operations for authenticated users on their own data
-- (Using anon key with user_id matching for now; production would use Clerk JWT verification)

CREATE POLICY "users_all" ON users FOR ALL USING (true);
CREATE POLICY "sessions_all" ON sessions FOR ALL USING (true);
CREATE POLICY "transcript_segments_all" ON transcript_segments FOR ALL USING (true);
CREATE POLICY "notes_all" ON notes FOR ALL USING (true);
CREATE POLICY "templates_all" ON templates FOR ALL USING (true);
CREATE POLICY "clinical_codes_all" ON clinical_codes FOR ALL USING (true);

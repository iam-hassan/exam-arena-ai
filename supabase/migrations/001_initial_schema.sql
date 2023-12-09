-- ============================================================
-- EXAM ARENA AI - Complete Database Schema
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── ENUMS ────────────────────────────────────────────────────

CREATE TYPE role AS ENUM ('STUDENT', 'TEACHER', 'ADMIN');
CREATE TYPE user_rank AS ENUM ('BEGINNER', 'SCHOLAR', 'EXPERT', 'MASTER', 'LEGEND', 'GRANDMASTER');
CREATE TYPE file_type AS ENUM ('PDF', 'DOCX', 'PPTX', 'TXT');
CREATE TYPE upload_status AS ENUM ('PENDING', 'EXTRACTING', 'PROCESSING', 'GENERATING', 'COMPLETED', 'FAILED');
CREATE TYPE material_type AS ENUM ('SUMMARY', 'KEY_CONCEPTS', 'FORMULA_SHEET', 'MEMORY_TRICKS', 'MIND_MAP', 'FLASHCARDS', 'MCQS', 'SHORT_QUESTIONS', 'LONG_QUESTIONS');
CREATE TYPE difficulty AS ENUM ('EASY', 'MEDIUM', 'HARD', 'EXPERT');
CREATE TYPE viva_status AS ENUM ('ACTIVE', 'COMPLETED', 'ABANDONED');
CREATE TYPE message_role AS ENUM ('ASSISTANT', 'USER');
CREATE TYPE achievement_category AS ENUM ('UPLOAD', 'EXAM', 'STREAK', 'VIVA', 'MULTIPLAYER', 'SPECIAL');
CREATE TYPE leaderboard_period AS ENUM ('WEEKLY', 'MONTHLY', 'ALL_TIME');
CREATE TYPE match_type AS ENUM ('MCQ_DUEL', 'VIVA_DUEL', 'RAPID_FIRE');
CREATE TYPE match_status AS ENUM ('WAITING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
CREATE TYPE memory_type AS ENUM ('WEAK_TOPIC', 'STRONG_TOPIC', 'STUDY_HISTORY', 'EXAM_RESULT', 'GOAL', 'PREFERENCE', 'INTERACTION');
CREATE TYPE notification_type AS ENUM ('ACHIEVEMENT', 'XP_GAIN', 'LEVEL_UP', 'MATCH_RESULT', 'STREAK', 'REMINDER', 'SYSTEM');

-- ─── TABLES ───────────────────────────────────────────────────

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  avatar_url TEXT,
  role role NOT NULL DEFAULT 'STUDENT',
  bio TEXT,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  user_rank user_rank NOT NULL DEFAULT 'BEGINNER',
  streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_study_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Subjects
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT NOT NULL DEFAULT '#6366f1',
  icon TEXT NOT NULL DEFAULT '📚',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Uploads
CREATE TABLE uploads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  file_name TEXT NOT NULL,
  file_type file_type NOT NULL,
  file_size INTEGER NOT NULL,
  file_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  extracted_text TEXT,
  status upload_status NOT NULL DEFAULT 'PENDING',
  progress INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Study Materials
CREATE TABLE study_materials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  upload_id UUID NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
  type material_type NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Flashcards
CREATE TABLE flashcards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  difficulty difficulty NOT NULL DEFAULT 'MEDIUM',
  tags TEXT[] DEFAULT '{}',
  mastery INTEGER NOT NULL DEFAULT 0,
  next_review TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- MCQs
CREATE TABLE mcqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  difficulty difficulty NOT NULL DEFAULT 'MEDIUM',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Short Questions
CREATE TABLE short_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  model_answer TEXT NOT NULL,
  marks INTEGER NOT NULL DEFAULT 5,
  difficulty difficulty NOT NULL DEFAULT 'MEDIUM',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Long Questions
CREATE TABLE long_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  model_answer TEXT NOT NULL,
  marking_scheme JSONB NOT NULL DEFAULT '{}',
  marks INTEGER NOT NULL DEFAULT 10,
  difficulty difficulty NOT NULL DEFAULT 'MEDIUM',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Viva Sessions
CREATE TABLE viva_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  status viva_status NOT NULL DEFAULT 'ACTIVE',
  score INTEGER,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- Viva Messages
CREATE TABLE viva_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES viva_sessions(id) ON DELETE CASCADE,
  role message_role NOT NULL,
  content TEXT NOT NULL,
  audio_url TEXT,
  score INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Viva Reports
CREATE TABLE viva_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL UNIQUE REFERENCES viva_sessions(id) ON DELETE CASCADE,
  accuracy FLOAT NOT NULL DEFAULT 0,
  confidence FLOAT NOT NULL DEFAULT 0,
  technical_correct FLOAT NOT NULL DEFAULT 0,
  completeness FLOAT NOT NULL DEFAULT 0,
  overall_score FLOAT NOT NULL DEFAULT 0,
  strengths TEXT[] DEFAULT '{}',
  weaknesses TEXT[] DEFAULT '{}',
  suggestions TEXT[] DEFAULT '{}',
  summary TEXT NOT NULL
);

-- Mock Exams
CREATE TABLE mock_exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  difficulty difficulty NOT NULL DEFAULT 'MEDIUM',
  total_marks INTEGER NOT NULL DEFAULT 100,
  duration INTEGER NOT NULL DEFAULT 120,
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Exam Attempts
CREATE TABLE exam_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mcq_id UUID REFERENCES mcqs(id) ON DELETE SET NULL,
  mock_exam_id UUID REFERENCES mock_exams(id) ON DELETE SET NULL,
  answers JSONB NOT NULL DEFAULT '{}',
  score INTEGER NOT NULL DEFAULT 0,
  total_marks INTEGER NOT NULL DEFAULT 0,
  percentage FLOAT NOT NULL DEFAULT 0,
  time_taken INTEGER,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Achievements
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 0,
  requirement JSONB NOT NULL DEFAULT '{}',
  category achievement_category NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User Achievements
CREATE TABLE user_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- XP History
CREATE TABLE xp_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL,
  source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Study Streaks
CREATE TABLE study_streaks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  UNIQUE(user_id, date)
);

-- Weak Topics
CREATE TABLE weak_topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  score FLOAT NOT NULL DEFAULT 0,
  priority INTEGER NOT NULL DEFAULT 1,
  analyzed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, subject_id, topic)
);

-- Leaderboards
CREATE TABLE leaderboards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  user_rank user_rank NOT NULL DEFAULT 'BEGINNER',
  period leaderboard_period NOT NULL DEFAULT 'ALL_TIME',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Multiplayer Matches
CREATE TABLE multiplayer_matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type match_type NOT NULL,
  status match_status NOT NULL DEFAULT 'WAITING',
  player1_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  player2_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  player1_score INTEGER NOT NULL DEFAULT 0,
  player2_score INTEGER NOT NULL DEFAULT 0,
  questions JSONB NOT NULL DEFAULT '[]',
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Multiplayer Results
CREATE TABLE multiplayer_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id UUID NOT NULL REFERENCES multiplayer_matches(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  won BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(match_id, user_id)
);

-- AI Companion Memory
CREATE TABLE ai_companion_memory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  type memory_type NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  importance FLOAT NOT NULL DEFAULT 0.5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type notification_type NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── INDEXES ──────────────────────────────────────────────────

CREATE INDEX idx_subjects_user_id ON subjects(user_id);
CREATE INDEX idx_uploads_user_id ON uploads(user_id);
CREATE INDEX idx_uploads_subject_id ON uploads(subject_id);
CREATE INDEX idx_study_materials_upload_id ON study_materials(upload_id);
CREATE INDEX idx_flashcards_user_subject ON flashcards(user_id, subject_id);
CREATE INDEX idx_flashcards_next_review ON flashcards(next_review);
CREATE INDEX idx_mcqs_user_subject ON mcqs(user_id, subject_id);
CREATE INDEX idx_mcqs_difficulty ON mcqs(difficulty);
CREATE INDEX idx_short_questions_user_subject ON short_questions(user_id, subject_id);
CREATE INDEX idx_long_questions_user_subject ON long_questions(user_id, subject_id);
CREATE INDEX idx_viva_sessions_user_id ON viva_sessions(user_id);
CREATE INDEX idx_viva_messages_session_id ON viva_messages(session_id);
CREATE INDEX idx_mock_exams_user_id ON mock_exams(user_id);
CREATE INDEX idx_exam_attempts_user_id ON exam_attempts(user_id);
CREATE INDEX idx_exam_attempts_completed_at ON exam_attempts(completed_at);
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_xp_history_user_id ON xp_history(user_id);
CREATE INDEX idx_xp_history_created_at ON xp_history(created_at);
CREATE INDEX idx_weak_topics_user_id ON weak_topics(user_id);
CREATE INDEX idx_leaderboards_xp ON leaderboards(xp DESC);
CREATE INDEX idx_leaderboards_period_xp ON leaderboards(period, xp DESC);
CREATE INDEX idx_multiplayer_results_match_id ON multiplayer_results(match_id);
CREATE INDEX idx_ai_companion_memory_user_type ON ai_companion_memory(user_id, type);
CREATE INDEX idx_ai_companion_memory_user_importance ON ai_companion_memory(user_id, importance DESC);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read);

-- ─── TRIGGERS ─────────────────────────────────────────────────

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_subjects_updated_at BEFORE UPDATE ON subjects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_uploads_updated_at BEFORE UPDATE ON uploads FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_study_materials_updated_at BEFORE UPDATE ON study_materials FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_flashcards_updated_at BEFORE UPDATE ON flashcards FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_mcqs_updated_at BEFORE UPDATE ON mcqs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_short_questions_updated_at BEFORE UPDATE ON short_questions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_long_questions_updated_at BEFORE UPDATE ON long_questions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_weak_topics_updated_at BEFORE UPDATE ON weak_topics FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_leaderboards_updated_at BEFORE UPDATE ON leaderboards FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_ai_companion_memory_updated_at BEFORE UPDATE ON ai_companion_memory FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL)
  );

  INSERT INTO leaderboards (user_id, xp, level, user_rank)
  VALUES (NEW.id, 0, 1, 'BEGINNER');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── STORAGE BUCKETS ──────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'uploads',
  'uploads',
  false,
  20971520,
  ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain']
);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif']
);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'generated',
  'generated',
  false,
  52428800,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'audio/mpeg', 'audio/wav']
);

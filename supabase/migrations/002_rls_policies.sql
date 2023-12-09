-- ============================================================
-- EXAM ARENA AI - Row Level Security Policies
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE mcqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE short_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE long_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE viva_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE viva_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE viva_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE weak_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE multiplayer_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE multiplayer_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_companion_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- ─── PROFILES ─────────────────────────────────────────────────

-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Users can view other profiles (for leaderboards, multiplayer)
CREATE POLICY "Users can view public profile data"
  ON profiles FOR SELECT
  USING (true);

-- Admin can do anything with profiles
CREATE POLICY "Admins can manage all profiles"
  ON profiles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- ─── SUBJECTS ─────────────────────────────────────────────────

CREATE POLICY "Users can manage own subjects"
  ON subjects FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own subjects"
  ON subjects FOR SELECT
  USING (auth.uid() = user_id);

-- ─── UPLOADS ──────────────────────────────────────────────────

CREATE POLICY "Users can manage own uploads"
  ON uploads FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own uploads"
  ON uploads FOR SELECT
  USING (auth.uid() = user_id);

-- ─── STUDY MATERIALS ──────────────────────────────────────────

CREATE POLICY "Users can view materials for own uploads"
  ON study_materials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM uploads
      WHERE uploads.id = study_materials.upload_id
      AND uploads.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can insert materials"
  ON study_materials FOR INSERT
  WITH CHECK (true);

-- ─── FLASHCARDS ───────────────────────────────────────────────

CREATE POLICY "Users can manage own flashcards"
  ON flashcards FOR ALL
  USING (auth.uid() = user_id);

-- ─── MCQS ─────────────────────────────────────────────────────

CREATE POLICY "Users can manage own mcqs"
  ON mcqs FOR ALL
  USING (auth.uid() = user_id);

-- ─── SHORT QUESTIONS ──────────────────────────────────────────

CREATE POLICY "Users can manage own short questions"
  ON short_questions FOR ALL
  USING (auth.uid() = user_id);

-- ─── LONG QUESTIONS ───────────────────────────────────────────

CREATE POLICY "Users can manage own long questions"
  ON long_questions FOR ALL
  USING (auth.uid() = user_id);

-- ─── VIVA SESSIONS ────────────────────────────────────────────

CREATE POLICY "Users can manage own viva sessions"
  ON viva_sessions FOR ALL
  USING (auth.uid() = user_id);

-- ─── VIVA MESSAGES ────────────────────────────────────────────

CREATE POLICY "Users can view messages for own sessions"
  ON viva_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM viva_sessions
      WHERE viva_sessions.id = viva_messages.session_id
      AND viva_sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages for own sessions"
  ON viva_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM viva_sessions
      WHERE viva_sessions.id = session_id
      AND viva_sessions.user_id = auth.uid()
    )
  );

-- ─── VIVA REPORTS ─────────────────────────────────────────────

CREATE POLICY "Users can view reports for own sessions"
  ON viva_reports FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM viva_sessions
      WHERE viva_sessions.id = viva_reports.session_id
      AND viva_sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert reports for own sessions"
  ON viva_reports FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM viva_sessions
      WHERE viva_sessions.id = session_id
      AND viva_sessions.user_id = auth.uid()
    )
  );

-- ─── MOCK EXAMS ───────────────────────────────────────────────

CREATE POLICY "Users can manage own mock exams"
  ON mock_exams FOR ALL
  USING (auth.uid() = user_id);

-- ─── EXAM ATTEMPTS ────────────────────────────────────────────

CREATE POLICY "Users can manage own exam attempts"
  ON exam_attempts FOR ALL
  USING (auth.uid() = user_id);

-- ─── ACHIEVEMENTS ─────────────────────────────────────────────

-- Everyone can read achievements (they're global)
CREATE POLICY "Anyone can view achievements"
  ON achievements FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage achievements"
  ON achievements FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- ─── USER ACHIEVEMENTS ────────────────────────────────────────

CREATE POLICY "Users can view own achievements"
  ON user_achievements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON user_achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ─── XP HISTORY ───────────────────────────────────────────────

CREATE POLICY "Users can view own XP history"
  ON xp_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert XP history"
  ON xp_history FOR INSERT
  WITH CHECK (true);

-- ─── STUDY STREAKS ────────────────────────────────────────────

CREATE POLICY "Users can manage own streaks"
  ON study_streaks FOR ALL
  USING (auth.uid() = user_id);

-- ─── WEAK TOPICS ──────────────────────────────────────────────

CREATE POLICY "Users can manage own weak topics"
  ON weak_topics FOR ALL
  USING (auth.uid() = user_id);

-- ─── LEADERBOARDS ─────────────────────────────────────────────

-- Everyone can see leaderboard data
CREATE POLICY "Anyone can view leaderboards"
  ON leaderboards FOR SELECT
  USING (true);

CREATE POLICY "Users can update own leaderboard"
  ON leaderboards FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert leaderboard entries"
  ON leaderboards FOR INSERT
  WITH CHECK (true);

-- ─── MULTIPLAYER MATCHES ──────────────────────────────────────

CREATE POLICY "Users can view matches they're in"
  ON multiplayer_matches FOR SELECT
  USING (
    auth.uid() = player1_id
    OR auth.uid() = player2_id
    OR status = 'WAITING'
  );

CREATE POLICY "Users can create matches"
  ON multiplayer_matches FOR INSERT
  WITH CHECK (auth.uid() = player1_id);

CREATE POLICY "Players can update their matches"
  ON multiplayer_matches FOR UPDATE
  USING (
    auth.uid() = player1_id
    OR auth.uid() = player2_id
  );

-- ─── MULTIPLAYER RESULTS ──────────────────────────────────────

CREATE POLICY "Users can view results for their matches"
  ON multiplayer_results FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM multiplayer_matches
      WHERE multiplayer_matches.id = match_id
      AND (multiplayer_matches.player1_id = auth.uid() OR multiplayer_matches.player2_id = auth.uid())
    )
  );

CREATE POLICY "Users can insert their own results"
  ON multiplayer_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ─── AI COMPANION MEMORY ──────────────────────────────────────

CREATE POLICY "Users can manage own companion memory"
  ON ai_companion_memory FOR ALL
  USING (auth.uid() = user_id);

-- ─── NOTIFICATIONS ────────────────────────────────────────────

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  WITH CHECK (true);

-- ─── STORAGE POLICIES ─────────────────────────────────────────

-- Uploads bucket: users can read/write their own files
CREATE POLICY "Users can upload their own files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can view their own uploads"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own uploads"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Avatars bucket: public read, users write their own
CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload avatars"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own avatars"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Generated bucket: users can read their own generated files
CREATE POLICY "Users can view their own generated files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'generated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "System can insert generated files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'generated');

-- ─── REALTIME ─────────────────────────────────────────────────

-- Enable realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE leaderboards;
ALTER PUBLICATION supabase_realtime ADD TABLE multiplayer_matches;
ALTER PUBLICATION supabase_realtime ADD TABLE multiplayer_results;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;

-- NUCLEAR FIX: Drop ALL broken policies on profiles and recreate clean ones
-- Run this in Supabase SQL Editor

-- ═══ STEP 1: Drop ALL existing policies on profiles ═══
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view public profile data" ON profiles;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile data" ON profiles;
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON profiles;

-- ═══ STEP 2: Create CLEAN, non-conflicting policies ═══

-- 1. Users can read their own profile
CREATE POLICY "profiles_select_own"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- 2. Users can update their own profile
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 3. Service role / server can do anything (for server actions)
CREATE POLICY "profiles_service_all"
  ON profiles FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ═══ STEP 3: Fix study_materials (also had issues) ═══
DROP POLICY IF EXISTS "Users can view materials for own uploads" ON study_materials;
DROP POLICY IF EXISTS "Service role can insert materials" ON study_materials;

CREATE POLICY "study_materials_select_own"
  ON study_materials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM uploads
      WHERE uploads.id = study_materials.upload_id
      AND uploads.user_id = auth.uid()
    )
  );

CREATE POLICY "study_materials_insert_any"
  ON study_materials FOR INSERT
  WITH CHECK (true);

-- ═══ STEP 4: Fix xp_history ═══
DROP POLICY IF EXISTS "Users can view own XP history" ON xp_history;
DROP POLICY IF EXISTS "System can insert XP history" ON xp_history;

CREATE POLICY "xp_history_select_own"
  ON xp_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "xp_history_insert_any"
  ON xp_history FOR INSERT
  WITH CHECK (true);

-- ═══ STEP 5: Fix notifications ═══
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
DROP POLICY IF EXISTS "System can insert notifications" ON notifications;

CREATE POLICY "notifications_select_own"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "notifications_update_own"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "notifications_insert_any"
  ON notifications FOR INSERT
  WITH CHECK (true);

-- ═══ STEP 6: Fix leaderboards ═══
DROP POLICY IF EXISTS "Anyone can view leaderboards" ON leaderboards;
DROP POLICY IF EXISTS "Users can update own leaderboard" ON leaderboards;
DROP POLICY IF EXISTS "System can insert leaderboard entries" ON leaderboards;

CREATE POLICY "leaderboards_select_any"
  ON leaderboards FOR SELECT
  USING (true);

CREATE POLICY "leaderboards_update_own"
  ON leaderboards FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "leaderboards_insert_any"
  ON leaderboards FOR INSERT
  WITH CHECK (true);

-- ═══ STEP 7: Fix user_achievements ═══
DROP POLICY IF EXISTS "Users can view own achievements" ON user_achievements;
DROP POLICY IF EXISTS "Users can insert own achievements" ON user_achievements;

CREATE POLICY "user_achievements_select_own"
  ON user_achievements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "user_achievements_insert_own"
  ON user_achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ═══ STEP 8: Fix achievements ═══
DROP POLICY IF EXISTS "Anyone can view achievements" ON achievements;
DROP POLICY IF EXISTS "Admins can manage achievements" ON achievements;

CREATE POLICY "achievements_select_any"
  ON achievements FOR SELECT
  USING (true);

CREATE POLICY "achievements_insert_any"
  ON achievements FOR INSERT
  WITH CHECK (true);

-- ═══ STEP 9: Fix storage policies ═══
-- Drop and recreate storage policies cleanly
DROP POLICY IF EXISTS "Users can upload their own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own uploads" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own uploads" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own generated files" ON storage.objects;
DROP POLICY IF EXISTS "System can insert generated files" ON storage.objects;

-- Uploads bucket
CREATE POLICY "storage_uploads_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'uploads');

CREATE POLICY "storage_uploads_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'uploads');

CREATE POLICY "storage_uploads_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'uploads');

-- Avatars bucket
CREATE POLICY "storage_avatars_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "storage_avatars_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "storage_avatars_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'avatars');

-- Generated bucket
CREATE POLICY "storage_generated_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'generated');

CREATE POLICY "storage_generated_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'generated');

-- ═══ DONE ═══
SELECT 'RLS policies fixed! Profiles should work now.' as result;

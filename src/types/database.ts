export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      subjects: {
        Row: SubjectRow;
        Insert: SubjectInsert;
        Update: SubjectUpdate;
      };
      uploads: {
        Row: UploadRow;
        Insert: UploadInsert;
        Update: UploadUpdate;
      };
      study_materials: {
        Row: StudyMaterialRow;
        Insert: StudyMaterialInsert;
        Update: StudyMaterialUpdate;
      };
      flashcards: {
        Row: FlashcardRow;
        Insert: FlashcardInsert;
        Update: FlashcardUpdate;
      };
      mcqs: {
        Row: MCQRow;
        Insert: MCQInsert;
        Update: MCQUpdate;
      };
      short_questions: {
        Row: ShortQuestionRow;
        Insert: ShortQuestionInsert;
        Update: ShortQuestionUpdate;
      };
      long_questions: {
        Row: LongQuestionRow;
        Insert: LongQuestionInsert;
        Update: LongQuestionUpdate;
      };
      viva_sessions: {
        Row: VivaSessionRow;
        Insert: VivaSessionInsert;
        Update: VivaSessionUpdate;
      };
      viva_messages: {
        Row: VivaMessageRow;
        Insert: VivaMessageInsert;
        Update: VivaMessageUpdate;
      };
      viva_reports: {
        Row: VivaReportRow;
        Insert: VivaReportInsert;
        Update: VivaReportUpdate;
      };
      mock_exams: {
        Row: MockExamRow;
        Insert: MockExamInsert;
        Update: MockExamUpdate;
      };
      exam_attempts: {
        Row: ExamAttemptRow;
        Insert: ExamAttemptInsert;
        Update: ExamAttemptUpdate;
      };
      achievements: {
        Row: AchievementRow;
        Insert: AchievementInsert;
        Update: AchievementUpdate;
      };
      user_achievements: {
        Row: UserAchievementRow;
        Insert: UserAchievementInsert;
        Update: UserAchievementUpdate;
      };
      xp_history: {
        Row: XPHistoryRow;
        Insert: XPHistoryInsert;
        Update: XPHistoryUpdate;
      };
      study_streaks: {
        Row: StudyStreakRow;
        Insert: StudyStreakInsert;
        Update: StudyStreakUpdate;
      };
      weak_topics: {
        Row: WeakTopicRow;
        Insert: WeakTopicInsert;
        Update: WeakTopicUpdate;
      };
      leaderboards: {
        Row: LeaderboardRow;
        Insert: LeaderboardInsert;
        Update: LeaderboardUpdate;
      };
      multiplayer_matches: {
        Row: MultiplayerMatchRow;
        Insert: MultiplayerMatchInsert;
        Update: MultiplayerMatchUpdate;
      };
      multiplayer_results: {
        Row: MultiplayerResultRow;
        Insert: MultiplayerResultInsert;
        Update: MultiplayerResultUpdate;
      };
      ai_companion_memory: {
        Row: AiCompanionMemoryRow;
        Insert: AiCompanionMemoryInsert;
        Update: AiCompanionMemoryUpdate;
      };
      notifications: {
        Row: NotificationRow;
        Insert: NotificationInsert;
        Update: NotificationUpdate;
      };
    };
    Enums: {
      role: "STUDENT" | "TEACHER" | "ADMIN";
      user_rank: "BEGINNER" | "SCHOLAR" | "EXPERT" | "MASTER" | "LEGEND" | "GRANDMASTER";
      file_type: "PDF" | "DOCX" | "PPTX" | "TXT";
      upload_status: "PENDING" | "EXTRACTING" | "PROCESSING" | "GENERATING" | "COMPLETED" | "FAILED";
      material_type: "SUMMARY" | "KEY_CONCEPTS" | "FORMULA_SHEET" | "MEMORY_TRICKS" | "MIND_MAP" | "FLASHCARDS" | "MCQS" | "SHORT_QUESTIONS" | "LONG_QUESTIONS";
      difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
      viva_status: "ACTIVE" | "COMPLETED" | "ABANDONED";
      message_role: "ASSISTANT" | "USER";
      achievement_category: "UPLOAD" | "EXAM" | "STREAK" | "VIVA" | "MULTIPLAYER" | "SPECIAL";
      leaderboard_period: "WEEKLY" | "MONTHLY" | "ALL_TIME";
      match_type: "MCQ_DUEL" | "VIVA_DUEL" | "RAPID_FIRE";
      match_status: "WAITING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
      memory_type: "WEAK_TOPIC" | "STRONG_TOPIC" | "STUDY_HISTORY" | "EXAM_RESULT" | "GOAL" | "PREFERENCE" | "INTERACTION";
      notification_type: "ACHIEVEMENT" | "XP_GAIN" | "LEVEL_UP" | "MATCH_RESULT" | "STREAK" | "REMINDER" | "SYSTEM";
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

// ─── Row Types ─────────────────────────────────────────────────

export interface ProfileRow {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  role: Database["public"]["Enums"]["role"];
  bio: string | null;
  xp: number;
  level: number;
  user_rank: Database["public"]["Enums"]["user_rank"];
  streak: number;
  longest_streak: number;
  last_study_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubjectRow {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface UploadRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  file_name: string;
  file_type: Database["public"]["Enums"]["file_type"];
  file_size: number;
  file_url: string;
  storage_path: string;
  extracted_text: string | null;
  status: Database["public"]["Enums"]["upload_status"];
  progress: number;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudyMaterialRow {
  id: string;
  upload_id: string;
  type: Database["public"]["Enums"]["material_type"];
  content: Json;
  created_at: string;
  updated_at: string;
}

export interface FlashcardRow {
  id: string;
  user_id: string;
  subject_id: string;
  question: string;
  answer: string;
  difficulty: Database["public"]["Enums"]["difficulty"];
  tags: string[];
  mastery: number;
  next_review: string | null;
  created_at: string;
  updated_at: string;
}

export interface MCQRow {
  id: string;
  user_id: string;
  subject_id: string;
  question: string;
  options: Json;
  answer: string;
  explanation: string;
  difficulty: Database["public"]["Enums"]["difficulty"];
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface ShortQuestionRow {
  id: string;
  user_id: string;
  subject_id: string;
  question: string;
  model_answer: string;
  marks: number;
  difficulty: Database["public"]["Enums"]["difficulty"];
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface LongQuestionRow {
  id: string;
  user_id: string;
  subject_id: string;
  question: string;
  model_answer: string;
  marking_scheme: Json;
  marks: number;
  difficulty: Database["public"]["Enums"]["difficulty"];
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface VivaSessionRow {
  id: string;
  user_id: string;
  subject_id: string;
  status: Database["public"]["Enums"]["viva_status"];
  score: number | null;
  started_at: string;
  ended_at: string | null;
}

export interface VivaMessageRow {
  id: string;
  session_id: string;
  role: Database["public"]["Enums"]["message_role"];
  content: string;
  audio_url: string | null;
  score: number | null;
  created_at: string;
}

export interface VivaReportRow {
  id: string;
  session_id: string;
  accuracy: number;
  confidence: number;
  technical_correct: number;
  completeness: number;
  overall_score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  summary: string;
}

export interface MockExamRow {
  id: string;
  user_id: string;
  subject_id: string;
  title: string;
  difficulty: Database["public"]["Enums"]["difficulty"];
  total_marks: number;
  duration: number;
  content: Json;
  created_at: string;
}

export interface ExamAttemptRow {
  id: string;
  user_id: string;
  mcq_id: string | null;
  mock_exam_id: string | null;
  answers: Json;
  score: number;
  total_marks: number;
  percentage: number;
  time_taken: number | null;
  xp_earned: number;
  completed_at: string;
}

export interface AchievementRow {
  id: string;
  name: string;
  description: string;
  icon: string;
  xp_reward: number;
  requirement: Json;
  category: Database["public"]["Enums"]["achievement_category"];
  created_at: string;
}

export interface UserAchievementRow {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
}

export interface XPHistoryRow {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  source: string | null;
  created_at: string;
}

export interface StudyStreakRow {
  id: string;
  user_id: string;
  date: string;
  xp_earned: number;
}

export interface WeakTopicRow {
  id: string;
  user_id: string;
  subject_id: string;
  topic: string;
  score: number;
  priority: number;
  analyzed: boolean;
  created_at: string;
  updated_at: string;
}

export interface LeaderboardRow {
  id: string;
  user_id: string;
  xp: number;
  level: number;
  user_rank: Database["public"]["Enums"]["user_rank"];
  period: Database["public"]["Enums"]["leaderboard_period"];
  updated_at: string;
}

export interface MultiplayerMatchRow {
  id: string;
  type: Database["public"]["Enums"]["match_type"];
  status: Database["public"]["Enums"]["match_status"];
  player1_id: string;
  player2_id: string | null;
  player1_score: number;
  player2_score: number;
  questions: Json;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
}

export interface MultiplayerResultRow {
  id: string;
  match_id: string;
  user_id: string;
  score: number;
  xp_earned: number;
  won: boolean;
}

export interface AiCompanionMemoryRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  type: Database["public"]["Enums"]["memory_type"];
  content: Json;
  importance: number;
  created_at: string;
  updated_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: Database["public"]["Enums"]["notification_type"];
  read: boolean;
  data: Json | null;
  created_at: string;
}

// ─── Insert Types (omit auto-generated fields) ─────────────────

export type ProfileInsert = Omit<ProfileRow, "created_at" | "updated_at">;
export type ProfileUpdate = Partial<Omit<ProfileRow, "id" | "created_at" | "updated_at">>;
export type SubjectInsert = Omit<SubjectRow, "created_at" | "updated_at">;
export type SubjectUpdate = Partial<Omit<SubjectRow, "id" | "created_at" | "updated_at">>;
export type UploadInsert = Omit<UploadRow, "created_at" | "updated_at">;
export type UploadUpdate = Partial<Omit<UploadRow, "id" | "created_at" | "updated_at">>;
export type StudyMaterialInsert = Omit<StudyMaterialRow, "created_at" | "updated_at">;
export type StudyMaterialUpdate = Partial<Omit<StudyMaterialRow, "id" | "created_at" | "updated_at">>;
export type FlashcardInsert = Omit<FlashcardRow, "created_at" | "updated_at">;
export type FlashcardUpdate = Partial<Omit<FlashcardRow, "id" | "created_at" | "updated_at">>;
export type MCQInsert = Omit<MCQRow, "created_at" | "updated_at">;
export type MCQUpdate = Partial<Omit<MCQRow, "id" | "created_at" | "updated_at">>;
export type ShortQuestionInsert = Omit<ShortQuestionRow, "created_at" | "updated_at">;
export type ShortQuestionUpdate = Partial<Omit<ShortQuestionRow, "id" | "created_at" | "updated_at">>;
export type LongQuestionInsert = Omit<LongQuestionRow, "created_at" | "updated_at">;
export type LongQuestionUpdate = Partial<Omit<LongQuestionRow, "id" | "created_at" | "updated_at">>;
export type VivaSessionInsert = Omit<VivaSessionRow, "started_at">;
export type VivaSessionUpdate = Partial<Omit<VivaSessionRow, "id" | "started_at">>;
export type VivaMessageInsert = Omit<VivaMessageRow, "created_at">;
export type VivaMessageUpdate = Partial<Omit<VivaMessageRow, "id" | "created_at">>;
export type VivaReportInsert = Omit<VivaReportRow, "id">;
export type VivaReportUpdate = Partial<Omit<VivaReportRow, "id">>;
export type MockExamInsert = Omit<MockExamRow, "created_at">;
export type MockExamUpdate = Partial<Omit<MockExamRow, "id" | "created_at">>;
export type ExamAttemptInsert = Omit<ExamAttemptRow, "id" | "completed_at">;
export type ExamAttemptUpdate = Partial<Omit<ExamAttemptRow, "id" | "completed_at">>;
export type AchievementInsert = Omit<AchievementRow, "created_at">;
export type AchievementUpdate = Partial<Omit<AchievementRow, "id" | "created_at">>;
export type UserAchievementInsert = Omit<UserAchievementRow, "unlocked_at">;
export type UserAchievementUpdate = Partial<Omit<UserAchievementRow, "id" | "unlocked_at">>;
export type XPHistoryInsert = Omit<XPHistoryRow, "created_at">;
export type XPHistoryUpdate = Partial<Omit<XPHistoryRow, "id" | "created_at">>;
export type StudyStreakInsert = Omit<StudyStreakRow, "id">;
export type StudyStreakUpdate = Partial<Omit<StudyStreakRow, "id">>;
export type WeakTopicInsert = Omit<WeakTopicRow, "created_at" | "updated_at">;
export type WeakTopicUpdate = Partial<Omit<WeakTopicRow, "id" | "created_at" | "updated_at">>;
export type LeaderboardInsert = Omit<LeaderboardRow, "updated_at">;
export type LeaderboardUpdate = Partial<Omit<LeaderboardRow, "id" | "updated_at">>;
export type MultiplayerMatchInsert = Omit<MultiplayerMatchRow, "created_at">;
export type MultiplayerMatchUpdate = Partial<Omit<MultiplayerMatchRow, "id" | "created_at">>;
export type MultiplayerResultInsert = Omit<MultiplayerResultRow, "id">;
export type MultiplayerResultUpdate = Partial<Omit<MultiplayerResultRow, "id">>;
export type AiCompanionMemoryInsert = Omit<AiCompanionMemoryRow, "created_at" | "updated_at">;
export type AiCompanionMemoryUpdate = Partial<Omit<AiCompanionMemoryRow, "id" | "created_at" | "updated_at">>;
export type NotificationInsert = Omit<NotificationRow, "created_at">;
export type NotificationUpdate = Partial<Omit<NotificationRow, "id" | "created_at">>;

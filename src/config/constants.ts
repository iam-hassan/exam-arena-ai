export const RANKS = {
  BEGINNER: { min: 0, label: "Beginner", emoji: "🌱" },
  SCHOLAR: { min: 2000, label: "Scholar", emoji: "📚" },
  EXPERT: { min: 8000, label: "Expert", emoji: "🧠" },
  MASTER: { min: 20000, label: "Master", emoji: "🏅" },
  LEGEND: { min: 50000, label: "Legend", emoji: "⭐" },
  GRANDMASTER: { min: 100000, label: "Grandmaster", emoji: "👑" },
} as const;

export const XP_REWARDS = {
  MCQ_CORRECT: 10,
  MCQ_STREAK_BONUS: 5,
  SHORT_ANSWER: 20,
  LONG_ANSWER: 50,
  VIVA_COMPLETE: 75,
  MOCK_EXAM: 100,
  EXAM_BOSS_WIN: 200,
  DAILY_LOGIN: 15,
  STREAK_BONUS: 25,
  UPLOAD_FILE: 10,
  FLASHCARD_REVIEW: 5,
  MULTIPLAYER_WIN: 150,
  FIRST_UPLOAD: 50,
  FIRST_EXAM: 50,
} as const;

export const ACHIEVEMENTS = [
  { name: "First Upload", description: "Upload your first study material", icon: "📤", category: "UPLOAD" as const, xp_reward: 50, requirement: { type: "uploads", count: 1 } },
  { name: "Bookworm", description: "Upload 10 study materials", icon: "🐛", category: "UPLOAD" as const, xp_reward: 100, requirement: { type: "uploads", count: 10 } },
  { name: "First Exam", description: "Complete your first exam", icon: "📝", category: "EXAM" as const, xp_reward: 50, requirement: { type: "exams", count: 1 } },
  { name: "Exam Warrior", description: "Complete 10 exams", icon: "⚔️", category: "EXAM" as const, xp_reward: 200, requirement: { type: "exams", count: 10 } },
  { name: "7 Day Streak", description: "Study for 7 days in a row", icon: "🔥", category: "STREAK" as const, xp_reward: 150, requirement: { type: "streak", count: 7 } },
  { name: "30 Day Streak", description: "Study for 30 days in a row", icon: "💎", category: "STREAK" as const, xp_reward: 500, requirement: { type: "streak", count: 30 } },
  { name: "100 MCQs Solved", description: "Solve 100 MCQs", icon: "🎯", category: "EXAM" as const, xp_reward: 200, requirement: { type: "mcqs", count: 100 } },
  { name: "Viva Champion", description: "Score above 80% in 5 viva sessions", icon: "🎤", category: "VIVA" as const, xp_reward: 300, requirement: { type: "viva_high_scores", count: 5 } },
  { name: "Exam Master", description: "Score above 90% in any exam", icon: "🏆", category: "EXAM" as const, xp_reward: 250, requirement: { type: "high_score", threshold: 90 } },
  { name: "Boss Slayer", description: "Defeat 3 exam bosses", icon: "🐉", category: "SPECIAL" as const, xp_reward: 400, requirement: { type: "bosses_defeated", count: 3 } },
  { name: "Duel Champion", description: "Win 5 multiplayer matches", icon: "⚡", category: "MULTIPLAYER" as const, xp_reward: 300, requirement: { type: "duel_wins", count: 5 } },
  { name: "Scholar Rank", description: "Reach Scholar rank", icon: "🎓", category: "SPECIAL" as const, xp_reward: 100, requirement: { type: "rank", value: "SCHOLAR" } },
  { name: "Master Rank", description: "Reach Master rank", icon: "🏅", category: "SPECIAL" as const, xp_reward: 250, requirement: { type: "rank", value: "MASTER" } },
  { name: "Legend Rank", description: "Reach Legend rank", icon: "⭐", category: "SPECIAL" as const, xp_reward: 500, requirement: { type: "rank", value: "LEGEND" } },
  { name: "Perfectionist", description: "Score 100% on any exam", icon: "💯", category: "EXAM" as const, xp_reward: 500, requirement: { type: "perfect_score", count: 1 } },
] as const;

export const VALID_FILE_TYPES = {
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
  "text/plain": "TXT",
} as const;

export const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

export const SUBJECT_COLORS = [
  "#6366f1", "#8b5cf6", "#a855f7", "#d946ef",
  "#ec4899", "#f43f5e", "#ef4444", "#f97316",
  "#eab308", "#22c55e", "#14b8a6", "#06b6d4",
  "#3b82f6", "#0ea5e9",
] as const;

export const SUBJECT_ICONS = [
  "📚", "🧮", "🔬", "💻", "🎨", "🌍", "⚖️", "🏥",
  "⚙️", "📈", "🎵", "🧪", "📐", "🏛️",
] as const;

export const MATCH_QUESTION_COUNT = 10;
export const RAPID_FIRE_QUESTION_COUNT = 20;
export const RAPID_FIRE_TIME_PER_QUESTION = 15; // seconds

export const BOSS_XP_REWARD = 200;
export const BOSS_UNLOCK_LEVEL = 5;

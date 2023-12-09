"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function awardXP(userId: string, amount: number, reason: string, source?: string) {
  try {
    const supabase = await getSupabaseServerClient();

    const { data: profile } = await supabase.from("profiles").select("xp, level, user_rank").eq("id", userId).single();
    if (!profile) throw new Error("Profile not found");

    const newXp = profile.xp + amount;
    const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;

    let newRank = "BEGINNER";
    if (newXp >= 100000) newRank = "GRANDMASTER";
    else if (newXp >= 50000) newRank = "LEGEND";
    else if (newXp >= 20000) newRank = "MASTER";
    else if (newXp >= 8000) newRank = "EXPERT";
    else if (newXp >= 2000) newRank = "SCHOLAR";

    await supabase.from("profiles").update({ xp: newXp, level: newLevel, user_rank: newRank }).eq("id", userId);
    await supabase.from("xp_history").insert({ user_id: userId, amount, reason, source });
    await supabase.from("leaderboards").update({ xp: newXp, level: newLevel, user_rank: newRank }).eq("user_id", userId);

    return { success: true, data: { xp: newXp, level: newLevel, rank: newRank, leveledUp: newLevel > profile.level } };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getAchievements() {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.from("achievements").select("*").order("category");
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getUserAchievements(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("user_achievements")
      .select("*, achievements(*)")
      .eq("user_id", userId)
      .order("unlocked_at", { ascending: false });
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function checkAndAwardAchievements(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: existing } = await supabase.from("user_achievements").select("achievement_id").eq("user_id", userId);
    const earned = new Set(existing?.map((e) => e.achievement_id) || []);
    const { data: allAchievements } = await supabase.from("achievements").select("*");

    const newAchievements: string[] = [];

    for (const achievement of allAchievements || []) {
      if (earned.has(achievement.id)) continue;
      const req = achievement.requirement as any;
      let met = false;

      if (req.type === "uploads") {
        const { count } = await supabase.from("uploads").select("id", { count: "exact", head: true }).eq("user_id", userId);
        met = (count || 0) >= req.count;
      } else if (req.type === "exams") {
        const { count } = await supabase.from("exam_attempts").select("id", { count: "exact", head: true }).eq("user_id", userId);
        met = (count || 0) >= req.count;
      } else if (req.type === "mcqs") {
        const { count } = await supabase.from("exam_attempts").select("id", { count: "exact", head: true }).eq("user_id", userId).not("mcq_id", "is", null);
        met = (count || 0) >= req.count;
      } else if (req.type === "streak") {
        const { data: profile } = await supabase.from("profiles").select("streak").eq("id", userId).single();
        met = (profile?.streak || 0) >= req.count;
      } else if (req.type === "rank") {
        const { data: profile } = await supabase.from("profiles").select("user_rank").eq("id", userId).single() as { data: any };
        met = profile?.user_rank === req.value;
      }

      if (met) {
        await supabase.from("user_achievements").insert({ user_id: userId, achievement_id: achievement.id });
        await awardXP(userId, achievement.xp_reward, `Achievement: ${achievement.name}`, "achievement");
        newAchievements.push(achievement.name);
      }
    }

    return { success: true, data: { newAchievements } };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateStreak(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const today = new Date().toISOString().split("T")[0];
    const { data: existing } = await supabase.from("study_streaks").select("*").eq("user_id", userId).eq("date", today).single();

    if (!existing) {
      const { data: profile } = await supabase.from("profiles").select("streak, longest_streak, last_study_date").eq("id", userId).single();
      const lastDate = profile?.last_study_date ? new Date(profile.last_study_date).toISOString().split("T")[0] : null;
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      const newStreak = lastDate === yesterday ? (profile?.streak || 0) + 1 : 1;
      const longest = Math.max(newStreak, profile?.longest_streak || 0);

      await supabase.from("study_streaks").insert({ user_id: userId, date: today, xp_earned: 0 });
      await supabase.from("profiles").update({
        streak: newStreak,
        longest_streak: longest,
        last_study_date: new Date().toISOString(),
      }).eq("id", userId);

      if (newStreak >= 7) {
        await awardXP(userId, 25, "7-day streak bonus", "streak");
      }

      return { success: true, data: { streak: newStreak } };
    }

    return { success: true, data: { streak: existing.xp_earned } };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getXPHistory(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.from("xp_history").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getLeaderboard(period: string = "ALL_TIME", limit: number = 50) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("leaderboards")
      .select("*, profiles!inner(id, name, avatar_url, user_rank, level)")
      .eq("period", period)
      .order("xp", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

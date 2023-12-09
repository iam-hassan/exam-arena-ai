"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function findOrCreateMatch(userId: string, matchType: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: waiting } = await supabase
      .from("multiplayer_matches")
      .select("*")
      .eq("type", matchType)
      .eq("status", "WAITING")
      .is("player2_id", null)
      .neq("player1_id", userId)
      .order("created_at")
      .limit(1)
      .single();

    if (waiting) {
      const { data, error } = await supabase
        .from("multiplayer_matches")
        .update({ player2_id: userId, status: "IN_PROGRESS", started_at: new Date().toISOString() })
        .eq("id", waiting.id)
        .select()
        .single();
      if (error) throw error;
      return { success: true, data, isNew: false };
    }

    const { data: match, error } = await supabase
      .from("multiplayer_matches")
      .insert({ type: matchType, player1_id: userId, status: "WAITING", questions: [] })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data: match, isNew: true };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function joinMatch(matchId: string, userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("multiplayer_matches")
      .update({ player2_id: userId, status: "IN_PROGRESS", started_at: new Date().toISOString() })
      .eq("id", matchId)
      .eq("status", "WAITING")
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function updateMatchScore(matchId: string, player1Score: number, player2Score: number) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("multiplayer_matches")
      .update({ player1_score: player1Score, player2_score: player2Score })
      .eq("id", matchId)
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function completeMatch(matchId: string, winnerId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: match, error: matchErr } = await supabase
      .from("multiplayer_matches")
      .update({ status: "COMPLETED", ended_at: new Date().toISOString() })
      .eq("id", matchId)
      .select()
      .single();
    if (matchErr) throw matchErr;

    const loserId = match.player1_id === winnerId ? match.player2_id : match.player1_id;
    await supabase.from("multiplayer_results").insert([
      { match_id: matchId, user_id: winnerId, score: match.player1_id === winnerId ? match.player1_score : match.player2_score, xp_earned: 150, won: true },
      { match_id: matchId, user_id: loserId!, score: match.player1_id === winnerId ? match.player2_score : match.player1_score, xp_earned: 50, won: false },
    ]);

    return { success: true, data: match };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getMatchHistory(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("multiplayer_results")
      .select("*, multiplayer_matches(*, profiles!multiplayer_matches_player1_id_fkey(name), profiles!multiplayer_matches_player2_id_fkey(name))")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

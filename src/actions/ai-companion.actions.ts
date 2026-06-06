"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function getCompanionMemory(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("ai_companion_memory")
      .select("*, subjects(name)")
      .eq("user_id", userId)
      .order("importance", { ascending: false })
      .limit(50);
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function storeCompanionMemory(userId: string, subjectId: string | null, type: string, content: any, importance: number = 0.5) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("ai_companion_memory")
      .insert({ user_id: userId, subject_id: subjectId, type: type as any, content, importance })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getWeakTopics(userId: string, subjectId?: string) {
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase
      .from("weak_topics")
      .select("*, subjects(name, icon)")
      .eq("user_id", userId)
      .order("priority", { ascending: true });
    if (subjectId) query = query.eq("subject_id", subjectId);
    const { data, error } = await query;
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function createWeakTopic(userId: string, subjectId: string, topic: string, score: number, priority: number) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("weak_topics")
      .upsert(
        { user_id: userId, subject_id: subjectId, topic, score, priority },
        { onConflict: "user_id,subject_id,topic" }
      )
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function updateWeakTopic(id: string, updates: { score?: number; priority?: number; analyzed?: boolean }) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("weak_topics")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

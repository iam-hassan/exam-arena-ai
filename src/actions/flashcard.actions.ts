"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function createFlashcards(userId: string, subjectId: string, flashcards: Array<{
  question: string;
  answer: string;
  difficulty: string;
  tags?: string[];
}>) {
  try {
    const supabase = await getSupabaseServerClient();
    const rows = flashcards.map((f) => ({
      user_id: userId, subject_id: subjectId, question: f.question, answer: f.answer,
      difficulty: f.difficulty as any, tags: f.tags || [], mastery: 0,
    }));
    const { data, error } = await supabase.from("flashcards").insert(rows).select();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getFlashcards(userId: string, subjectId?: string) {
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase.from("flashcards").select("*").eq("user_id", userId).order("created_at", { ascending: false });
    if (subjectId) query = query.eq("subject_id", subjectId);
    const { data, error } = await query;
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function updateFlashcardMastery(id: string, mastery: number) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.from("flashcards").update({ mastery }).eq("id", id).select().single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function createLongQuestions(userId: string, subjectId: string, questions: Array<{
  question: string;
  model_answer: string;
  marking_scheme?: any;
  marks?: number;
  difficulty?: string;
  tags?: string[];
}>) {
  try {
    const supabase = await getSupabaseServerClient();
    const rows = questions.map((q) => ({
      user_id: userId, subject_id: subjectId, question: q.question,
      model_answer: q.model_answer, marking_scheme: q.marking_scheme || {},
      marks: q.marks || 10, difficulty: (q.difficulty || "MEDIUM") as any, tags: q.tags || [],
    }));
    const { data, error } = await supabase.from("long_questions").insert(rows).select();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getLongQuestions(userId: string, subjectId?: string) {
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase.from("long_questions").select("*").eq("user_id", userId).order("created_at", { ascending: false });
    if (subjectId) query = query.eq("subject_id", subjectId);
    const { data, error } = await query;
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

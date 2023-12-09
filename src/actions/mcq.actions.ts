"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function createMCQs(userId: string, subjectId: string, mcqs: Array<{
  question: string;
  options: any;
  answer: string;
  explanation: string;
  difficulty: string;
  tags?: string[];
}>) {
  try {
    const supabase = await getSupabaseServerClient();
    const rows = mcqs.map((mcq) => ({
      user_id: userId,
      subject_id: subjectId,
      question: mcq.question,
      options: mcq.options,
      answer: mcq.answer,
      explanation: mcq.explanation,
      difficulty: mcq.difficulty as any,
      tags: mcq.tags || [],
    }));
    const { data, error } = await supabase.from("mcqs").insert(rows).select();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getMCQs(userId: string, subjectId?: string, difficulty?: string, limit: number = 50) {
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase.from("mcqs").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(limit);
    if (subjectId) query = query.eq("subject_id", subjectId);
    if (difficulty) query = query.eq("difficulty", difficulty);
    const { data, error } = await query;
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createExamAttempt(userId: string, data: {
  mcq_id?: string;
  mock_exam_id?: string;
  answers: any;
  score: number;
  total_marks: number;
  percentage: number;
  time_taken?: number;
  xp_earned: number;
}) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: attempt, error } = await supabase
      .from("exam_attempts")
      .insert({
        user_id: userId,
        mcq_id: data.mcq_id || null,
        mock_exam_id: data.mock_exam_id || null,
        answers: data.answers,
        score: data.score,
        total_marks: data.total_marks,
        percentage: data.percentage,
        time_taken: data.time_taken || null,
        xp_earned: data.xp_earned,
      })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data: attempt };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

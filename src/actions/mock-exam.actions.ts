"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function createMockExam(userId: string, subjectId: string, data: {
  title: string; difficulty: string; total_marks: number; duration: number; content: any;
}) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: exam, error } = await supabase
      .from("mock_exams")
      .insert({ user_id: userId, subject_id: subjectId, title: data.title, difficulty: data.difficulty as any, total_marks: data.total_marks, duration: data.duration, content: data.content })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data: exam };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getMockExams(userId: string, subjectId?: string) {
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase.from("mock_exams").select("*, subjects(name, icon)").eq("user_id", userId).order("created_at", { ascending: false });
    if (subjectId) query = query.eq("subject_id", subjectId);
    const { data, error } = await query;
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getMockExam(id: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.from("mock_exams").select("*, subjects(name, icon)").eq("id", id).single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function createVivaSession(userId: string, subjectId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("viva_sessions")
      .insert({ user_id: userId, subject_id: subjectId, status: "ACTIVE" })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function addVivaMessage(sessionId: string, role: string, content: string, audioUrl?: string, score?: number) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("viva_messages")
      .insert({ session_id: sessionId, role: role as any, content, audio_url: audioUrl || null, score: score || null })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getVivaMessages(sessionId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("viva_messages")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at");
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function completeVivaSession(sessionId: string, score: number) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("viva_sessions")
      .update({ status: "COMPLETED", score, ended_at: new Date().toISOString() })
      .eq("id", sessionId)
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function createVivaReport(sessionId: string, report: {
  accuracy: number; confidence: number; technical_correct: number;
  completeness: number; overall_score: number; strengths: string[];
  weaknesses: string[]; suggestions: string[]; summary: string;
}) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("viva_reports")
      .insert({ session_id: sessionId, ...report })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getVivaSessions(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("viva_sessions")
      .select("*, subjects(name, icon)")
      .eq("user_id", userId)
      .order("started_at", { ascending: false });
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

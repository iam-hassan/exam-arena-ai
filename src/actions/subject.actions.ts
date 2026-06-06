"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function getSubjects(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createSubject(userId: string, name: string, description?: string, color?: string, icon?: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("subjects")
      .insert({ user_id: userId, name, description, color: color || "#6366f1", icon: icon || "📚" })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateSubject(id: string, updates: { name?: string; description?: string; color?: string; icon?: string }) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("subjects")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteSubject(id: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("subjects").delete().eq("id", id);
    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

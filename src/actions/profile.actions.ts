"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function getProfile(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function updateProfile(userId: string, updates: { name?: string; bio?: string; avatar_url?: string }) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.from("profiles").update(updates).eq("id", userId).select().single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

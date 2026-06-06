"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function getNotifications(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function markAsRead(id: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("notifications").update({ read: true }).eq("id", id);
    if (error) throw error;
    return { success: true };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function markAllAsRead(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("notifications").update({ read: true }).eq("user_id", userId).eq("read", false);
    if (error) throw error;
    return { success: true };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function createNotification(userId: string, title: string, message: string, type: string, data?: any) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: notif, error } = await supabase
      .from("notifications")
      .insert({ user_id: userId, title, message, type: type as any, data: data || null })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data: notif };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getUnreadCount(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("read", false);
    if (error) throw error;
    return { success: true, data: count || 0 };
  } catch (error: any) { return { success: false, error: error.message }; }
}

"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function createUpload(userId: string, data: {
  subject_id?: string;
  file_name: string;
  file_type: string;
  file_size: number;
  file_url: string;
  storage_path: string;
}) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: upload, error } = await supabase
      .from("uploads")
      .insert({
        user_id: userId,
        subject_id: data.subject_id || null,
        file_name: data.file_name,
        file_type: data.file_type as any,
        file_size: data.file_size,
        file_url: data.file_url,
        storage_path: data.storage_path,
        status: "PENDING",
        progress: 0,
      })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data: upload };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUploadStatus(id: string, status: string, progress?: number, error_message?: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const updates: any = { status };
    if (progress !== undefined) updates.progress = progress;
    if (error_message) updates.error_message = error_message;
    const { data, error } = await supabase
      .from("uploads")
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

export async function getUploads(userId: string, subjectId?: string) {
  try {
    const supabase = await getSupabaseServerClient();
    let query = supabase
      .from("uploads")
      .select("*, subjects(name, icon)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (subjectId) query = query.eq("subject_id", subjectId);
    const { data, error } = await query;
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteUpload(id: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.from("uploads").delete().eq("id", id);
    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

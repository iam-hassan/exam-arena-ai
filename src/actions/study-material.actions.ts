"use server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function createStudyMaterial(uploadId: string, type: string, content: any) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("study_materials")
      .insert({ upload_id: uploadId, type: type as any, content })
      .select()
      .single();
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getStudyMaterials(uploadId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase
      .from("study_materials")
      .select("*")
      .eq("upload_id", uploadId)
      .order("created_at");
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function getStudyMaterialsBySubject(subjectId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: uploads } = await supabase.from("uploads").select("id").eq("subject_id", subjectId);
    if (!uploads?.length) return { success: true, data: [] };
    const uploadIds = uploads.map((u: any) => u.id);
    const { data, error } = await supabase
      .from("study_materials")
      .select("*, uploads!inner(id, file_name)")
      .in("upload_id", uploadIds)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return { success: true, data };
  } catch (error: any) { return { success: false, error: error.message }; }
}

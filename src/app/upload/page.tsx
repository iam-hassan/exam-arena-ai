"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2, Plus, Sparkles, RefreshCw } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";
import { VALID_FILE_TYPES, MAX_FILE_SIZE } from "@/config/constants";
import { createSubject } from "@/actions/subject.actions";
import { createUpload } from "@/actions/upload.actions";
import { generateStudyContent } from "@/actions/pollinations.actions";

interface UploadItem {
  id: string;
  file: File | null;
  fileName: string;
  progress: number;
  status: "pending" | "uploading" | "processing" | "done" | "error";
  error?: string;
  uploadId?: string;
}

let uploadCounter = 0;

export default function UploadPage() {
  const { profile } = useProfile();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [showNewSubject, setShowNewSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const processingRef = useRef<Set<string>>(new Set());

  // Load existing uploads from DB on mount
  useEffect(() => {
    if (!profile) return;
    const supabase = getSupabaseClient();
    async function load() {
      const { data: subj } = await supabase.from("subjects").select("*").eq("user_id", profile!.id).order("name");
      setSubjects(subj || []);

      // Load existing uploads so they persist on reload
      const { data: existingUploads } = await supabase
        .from("uploads")
        .select("id, file_name, file_type, file_size, status, progress, error_message, created_at")
        .eq("user_id", profile!.id)
        .order("created_at", { ascending: false })
        .limit(20);

      if (existingUploads?.length) {
        setUploads(
          existingUploads.map((u: any) => ({
            id: u.id,
            file: null,
            fileName: u.file_name,
            progress: u.progress || (u.status === "COMPLETED" ? 100 : u.status === "FAILED" ? 0 : 50),
            status: u.status === "COMPLETED" ? "done" : u.status === "FAILED" ? "error" : u.status === "PENDING" || u.status === "EXTRACTING" || u.status === "PROCESSING" || u.status === "GENERATING" ? "processing" : "pending",
            error: u.error_message || undefined,
            uploadId: u.id,
          }))
        );
      }
    }
    load();
  }, [profile]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const items = acceptedFiles.map((file) => ({
      id: `new-${++uploadCounter}`,
      file,
      fileName: file.name,
      progress: 0,
      status: "pending" as const,
    }));
    setUploads((prev) => [...prev, ...items]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [],
      "application/vnd.openxmlformats-officedocument.presentationml.presentation": [],
      "text/plain": [],
    },
    maxSize: MAX_FILE_SIZE,
  });

  async function handleAddSubject() {
    if (!profile || !newSubjectName.trim()) return;
    const result = await createSubject(profile.id, newSubjectName.trim());
    if (result.success && result.data) {
      setSubjects((prev) => [result.data, ...prev]);
      setSelectedSubject(result.data.id);
      setNewSubjectName("");
      setShowNewSubject(false);
    }
  }

  function updateUpload(id: string, updates: Partial<UploadItem>) {
    setUploads((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
  }

  async function processUpload(item: UploadItem) {
    if (!profile || !item.file) return;
    if (processingRef.current.has(item.id)) return;
    processingRef.current.add(item.id);

    const supabase = getSupabaseClient();

    try {
      updateUpload(item.id, { status: "uploading", progress: 10 });

      const fileExt = item.file.name.split(".").pop();
      const storagePath = `${profile.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("uploads")
        .upload(storagePath, item.file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("uploads").getPublicUrl(storagePath);

      updateUpload(item.id, { progress: 30 });

      const fileType = VALID_FILE_TYPES[item.file.type as keyof typeof VALID_FILE_TYPES] || "TXT";
      const result = await createUpload(profile.id, {
        subject_id: selectedSubject || undefined,
        file_name: item.file.name,
        file_type: fileType,
        file_size: item.file.size,
        file_url: urlData.publicUrl,
        storage_path: storagePath,
      });

      if (!result.success) throw new Error(result.error);

      updateUpload(item.id, { status: "processing", progress: 40, uploadId: result.data.id });

      // Extract text client-side (simplified)
      let text = "";
      if (item.file.type === "text/plain") {
        text = await item.file.text();
      } else {
        text = `[Content extracted from ${item.file.name} - ${fileType} document]`;
      }

      const subjectId = selectedSubject || subjects[0]?.id;
      const genResult = await generateStudyContent(result.data.id, subjectId, fileType, text);

      if (!genResult.success) throw new Error(genResult.error);

      updateUpload(item.id, { status: "done", progress: 100 });
    } catch (err: any) {
      updateUpload(item.id, { status: "error", error: err.message });
    } finally {
      processingRef.current.delete(item.id);
    }
  }

  function processAll() {
    const pending = uploads.filter((u) => u.status === "pending" && u.file);
    pending.forEach((item) => processUpload(item));
  }

  function removeUpload(id: string) {
    processingRef.current.delete(id);
    setUploads((prev) => prev.filter((u) => u.id !== id));
  }

  const pendingCount = uploads.filter((u) => u.status === "pending").length;
  const doneCount = uploads.filter((u) => u.status === "done").length;
  const errorCount = uploads.filter((u) => u.status === "error").length;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Upload Center</h1>
          <p className="text-muted-foreground mt-1">Upload study materials and let AI transform them into study assets.</p>
        </div>

        {/* Subject Selector */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Select Subject</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-3">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSubject(s.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all",
                    selectedSubject === s.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/30"
                  )}
                >
                  <span>{s.icon}</span>
                  <span>{s.name}</span>
                </button>
              ))}
            </div>
            {showNewSubject ? (
              <div className="flex items-center gap-2 mt-2">
                <Input placeholder="Subject name" value={newSubjectName} onChange={(e) => setNewSubjectName(e.target.value)} className="max-w-xs" onKeyDown={(e) => { if (e.key === "Enter") handleAddSubject(); }} />
                <Button size="sm" onClick={handleAddSubject}>Add</Button>
                <Button size="sm" variant="ghost" onClick={() => setShowNewSubject(false)}>Cancel</Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setShowNewSubject(true)}>
                <Plus className="w-4 h-4 mr-1" /> New Subject
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={cn(
            "border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all",
            isDragActive
              ? "border-primary bg-primary/5 scale-[1.02]"
              : "border-border hover:border-primary/50 hover:bg-secondary/30"
          )}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-1">
              {isDragActive ? "Drop files here" : "Drag & drop files here"}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              or click to browse • PDF, DOCX, PPTX, TXT • Max 20MB
            </p>
            <Badge variant="secondary">AI will automatically generate study materials</Badge>
          </div>
        </div>

        {/* Upload Queue */}
        <AnimatePresence>
          {uploads.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold">Upload Queue ({uploads.length} files)</h3>
                  {doneCount > 0 && <Badge variant="success">{doneCount} done</Badge>}
                  {errorCount > 0 && <Badge variant="destructive">{errorCount} failed</Badge>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setUploads([])}>
                    Clear All
                  </Button>
                  {pendingCount > 0 && (
                    <Button variant="glow" size="sm" onClick={processAll}>
                      <Sparkles className="w-4 h-4 mr-1" />Process All ({pendingCount})
                    </Button>
                  )}
                </div>
              </div>

              {uploads.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "flex items-center justify-center w-10 h-10 rounded-xl shrink-0",
                          item.status === "done" ? "bg-green-500/10" :
                          item.status === "error" ? "bg-red-500/10" :
                          item.status === "processing" || item.status === "uploading" ? "bg-primary/10" :
                          "bg-secondary"
                        )}>
                          {item.status === "done" ? <CheckCircle2 className="w-5 h-5 text-green-400" /> :
                           item.status === "error" ? <AlertCircle className="w-5 h-5 text-red-400" /> :
                           item.status === "processing" || item.status === "uploading" ? <Loader2 className="w-5 h-5 text-primary animate-spin" /> :
                           <FileText className="w-5 h-5 text-muted-foreground" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{item.fileName}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {item.status === "done" ? "Study materials generated!" :
                             item.status === "error" ? (item.error || "Failed") :
                             item.status === "processing" ? "AI is generating study materials..." :
                             item.status === "uploading" ? "Uploading to storage..." :
                             "Waiting to process"}
                          </div>
                        </div>
                        {(item.status === "pending" || item.status === "error") && item.file && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => processUpload(item)}
                            disabled={false}
                          >
                            {item.status === "error" ? <RefreshCw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                          </Button>
                        )}
                        {(item.status === "pending" || item.status === "error") && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 shrink-0"
                            onClick={() => removeUpload(item.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      {(item.status === "uploading" || item.status === "processing") && (
                        <div className="mt-3">
                          <Progress value={item.progress} className="h-1.5" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}

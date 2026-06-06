"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen, Brain, Lightbulb, Calculator, Image, Zap,
  Plus, ChevronRight, FileText, Layers,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";

const materialIcons: Record<string, any> = {
  SUMMARY: Brain,
  KEY_CONCEPTS: Lightbulb,
  FORMULA_SHEET: Calculator,
  MEMORY_TRICKS: Zap,
  MIND_MAP: Image,
  FLASHCARDS: BookOpen,
  MCQS: Target,
  SHORT_QUESTIONS: FileText,
  LONG_QUESTIONS: Layers,
};

function Target(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>;
}

export default function StudyHubPage() {
  const { profile } = useProfile();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);

  useEffect(() => {
    if (!profile) return;
    const supabase = getSupabaseClient();
    async function load() {
      const { data: subj } = await supabase.from("subjects").select("*").eq("user_id", profile!.id).order("name");
      setSubjects(subj || []);

      if (subj?.length) {
        const { data: uploads } = await supabase.from("uploads").select("id").in("subject_id", subj.map((s: any) => s.id)).eq("status", "COMPLETED");
        if (uploads?.length) {
          const { data: mats } = await supabase.from("study_materials").select("*, uploads!inner(id, file_name, subject_id)").in("upload_id", uploads.map((u: any) => u.id)).order("created_at", { ascending: false });
          setMaterials(mats || []);
        }
      }
    }
    load();
  }, [profile]);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Study Hub</h1>
            <p className="text-muted-foreground mt-1">All your AI-generated study materials in one place.</p>
          </div>
          <Link href="/upload">
            <Button variant="gradient"><Plus className="w-4 h-4 mr-2" />Upload Material</Button>
          </Link>
        </div>

        {subjects.length === 0 ? (
          <Card className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No subjects yet</h3>
            <p className="text-muted-foreground mb-4">Upload your first study material to get started.</p>
            <Link href="/upload"><Button variant="glow">Upload Now</Button></Link>
          </Card>
        ) : (
          <div className="space-y-8">
            {subjects.map((subject) => {
              const subjectMaterials = materials.filter((m) => m.uploads?.subject_id === subject.id);
              return (
                <motion.div
                  key={subject.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-2xl">{subject.icon}</div>
                    <div>
                      <h2 className="text-xl font-bold">{subject.name}</h2>
                      {subject.description && (
                        <p className="text-sm text-muted-foreground">{subject.description}</p>
                      )}
                    </div>
                    <div className="w-4 h-4 rounded-full ml-auto" style={{ backgroundColor: subject.color }} />
                  </div>

                  {subjectMaterials.length === 0 ? (
                    <Card className="p-8 text-center">
                      <p className="text-muted-foreground text-sm mb-3">No study materials generated yet for this subject.</p>
                      <Link href={`/upload`}>
                        <Button variant="outline" size="sm"><Plus className="w-4 h-4 mr-1" />Upload Materials</Button>
                      </Link>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {subjectMaterials.map((mat) => {
                        const Icon = materialIcons[mat.type] || BookOpen;
                        return (
                          <Link key={mat.id} href={`/study-hub/${mat.id}`}>
                            <Card className="group hover:border-primary/30 transition-all cursor-pointer h-full">
                              <CardContent className="p-5">
                                <div className="flex items-start gap-3">
                                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 shrink-0">
                                    <Icon className="w-5 h-5 text-primary" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="font-medium">{mat.type.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l: string) => l.toUpperCase())}</div>
                                    <div className="text-xs text-muted-foreground mt-1 truncate">{mat.uploads?.file_name}</div>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                </div>
                              </CardContent>
                            </Card>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

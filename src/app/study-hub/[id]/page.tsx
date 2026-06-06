"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain, BookOpen, Lightbulb, Calculator, Zap, Image,
  FileText, Layers, ArrowLeft, ChevronRight,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSupabaseClient } from "@/lib/supabase/client";
import { cn } from "@/utils/cn";

const materialIcons: Record<string, any> = {
  SUMMARY: Brain,
  KEY_CONCEPTS: Lightbulb,
  FORMULA_SHEET: Calculator,
  MEMORY_TRICKS: Zap,
  MIND_MAP: Image,
  FLASHCARDS: BookOpen,
  SHORT_QUESTIONS: FileText,
  LONG_QUESTIONS: Layers,
};

export default function StudyMaterialDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [material, setMaterial] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseClient();
    async function load() {
      const { data } = await supabase
        .from("study_materials")
        .select("*, uploads!inner(id, file_name, subject_id)")
        .eq("id", id)
        .single();
      setMaterial(data);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  if (!material) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto text-center py-20">
          <p className="text-muted-foreground">Material not found.</p>
          <Link href="/study-hub"><Button variant="outline" className="mt-4">Back to Study Hub</Button></Link>
        </div>
      </DashboardLayout>
    );
  }

  const Icon = materialIcons[material.type] || BookOpen;
  const content = material.content || {};
  const typeName = material.type?.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l: string) => l.toUpperCase());

  function renderContent() {
    if (material.type === "SUMMARY") {
      return (
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-lg mb-2">Overview</h3>
            <p className="text-muted-foreground leading-relaxed">{content.overview}</p>
          </div>
          {content.keyPoints && (
            <div>
              <h3 className="font-semibold text-lg mb-2">Key Points</h3>
              <ul className="space-y-2">
                {content.keyPoints.map((p: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <ChevronRight className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {content.examTips && (
            <div>
              <h3 className="font-semibold text-lg mb-2">Exam Tips</h3>
              <ul className="space-y-2">
                {content.examTips.map((t: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-amber-400">💡</span> {t}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }

    if (material.type === "FLASHCARDS" && Array.isArray(content)) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {content.map((card: any, i: number) => (
            <Card key={i} className="border-primary/20">
              <CardContent className="p-4 space-y-2">
                <div className="font-medium text-sm">{card.question}</div>
                <div className="text-sm text-green-400 bg-green-500/5 p-2 rounded-lg">{card.answer}</div>
                {card.tags && card.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {card.tags.map((t: string, j: number) => (
                      <Badge key={j} variant="secondary" className="text-[10px]">{t}</Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    if (material.type === "MCQS" && Array.isArray(content)) {
      return (
        <div className="space-y-3">
          {content.map((mcq: any, i: number) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-2">
                <div className="font-medium text-sm">{i + 1}. {mcq.question}</div>
                {mcq.options?.map((opt: string, j: number) => (
                  <div key={j} className={cn("text-sm px-3 py-1.5 rounded-lg", opt === mcq.answer ? "bg-green-500/10 text-green-400 font-medium" : "text-muted-foreground")}>
                    {opt}
                  </div>
                ))}
                {mcq.explanation && <div className="text-xs text-muted-foreground mt-1 italic">💡 {mcq.explanation}</div>}
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    if (material.type === "SHORT_QUESTIONS" && Array.isArray(content)) {
      return (
        <div className="space-y-3">
          {content.map((q: any, i: number) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-2">
                <div className="font-medium text-sm">{i + 1}. {q.question}</div>
                {q.modelAnswer && <div className="text-sm text-green-400 bg-green-500/5 p-2 rounded-lg">{q.modelAnswer}</div>}
                {q.marks && <Badge variant="secondary" className="text-[10px]">{q.marks} marks</Badge>}
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    if (material.type === "LONG_QUESTIONS" && Array.isArray(content)) {
      return (
        <div className="space-y-3">
          {content.map((q: any, i: number) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-2">
                <div className="font-medium text-sm">{i + 1}. {q.question}</div>
                {q.modelAnswer && <div className="text-sm text-green-400 bg-green-500/5 p-2 rounded-lg">{q.modelAnswer}</div>}
                {q.markingScheme && Object.keys(q.markingScheme).length > 0 && (
                  <div className="text-sm bg-primary/5 p-2 rounded-lg">
                    <span className="font-medium text-primary">Marking Scheme:</span>
                    <ul className="mt-1 space-y-1">
                      {Object.entries(q.markingScheme).map(([k, v]) => (
                        <li key={k} className="text-xs">• {k}: {v as string}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {q.marks && <Badge variant="secondary" className="text-[10px]">{q.marks} marks</Badge>}
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    // Generic fallback — show raw JSON
    return (
      <pre className="text-sm text-muted-foreground bg-secondary/50 p-4 rounded-xl overflow-x-auto whitespace-pre-wrap">
        {JSON.stringify(content, null, 2)}
      </pre>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/study-hub">
            <Button variant="ghost" size="icon"><ArrowLeft className="w-5 h-5" /></Button>
          </Link>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 shrink-0">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{typeName}</h1>
            <p className="text-sm text-muted-foreground">{material.uploads?.file_name}</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">{renderContent()}</CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

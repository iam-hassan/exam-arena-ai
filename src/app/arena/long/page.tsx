"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Layers, Send, ArrowRight, RotateCcw } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { generateLongQuestionsAction } from "@/actions/pollinations.actions";
import { awardXP } from "@/actions/gamification.actions";
import { cn } from "@/utils/cn";

type Phase = "select" | "playing" | "review";
interface LQ { question: string; modelAnswer: string; markingScheme: Record<string, string>; marks: number; userAnswer?: string; }

export default function LongQuestionPage() {
  const { profile } = useProfile();
  const [phase, setPhase] = useState<Phase>("select");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [marks, setMarks] = useState("10");
  const [questions, setQuestions] = useState<LQ[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profile) return;
    getSupabaseClient().from("subjects").select("*").eq("user_id", profile.id).order("name").then(({ data }: { data: any }) => setSubjects(data || []));
  }, [profile]);

  async function start() {
    if (!selectedSubject || !profile) return;
    setLoading(true);
    const sub = subjects.find((s) => s.id === selectedSubject);
    const res = await generateLongQuestionsAction(selectedSubject, sub?.description || sub?.name || "general", 3, Number(marks));
    if (res.success && res.data) {
      setQuestions(res.data.map((q: any) => ({
        question: q.question, modelAnswer: q.modelAnswer || q.model_answer,
        markingScheme: q.markingScheme || q.marking_scheme || {}, marks: q.marks || Number(marks),
      })));
      setCurrentIndex(0); setUserAnswer(""); setPhase("playing");
    }
    setLoading(false);
  }

  async function submitAnswer() {
    if (profile) await awardXP(profile.id, Number(marks), `Long Q attempt`);
    if (currentIndex < questions.length - 1) {
      setQuestions((prev) => prev.map((q, i) => i === currentIndex ? { ...q, userAnswer } : q));
      setCurrentIndex((i) => i + 1);
      setUserAnswer("");
    } else {
      setQuestions((prev) => prev.map((q, i) => i === currentIndex ? { ...q, userAnswer } : q));
      setPhase("review");
    }
  }

  if (phase === "select") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div><h1 className="text-2xl font-bold">Long Questions</h1><p className="text-muted-foreground mt-1">Practice long-form essay questions with marking schemes.</p></div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {subjects.map((s) => (
                  <button key={s.id} onClick={() => setSelectedSubject(s.id)} className={cn("flex items-center gap-2 p-3 rounded-xl border text-sm text-left transition-all", selectedSubject === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30")}>
                    <span>{s.icon}</span><span className="font-medium">{s.name}</span>
                  </button>
                ))}
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Mark Value</label>
                <div className="flex gap-2">
                  {["5", "10", "20"].map((m) => <Button key={m} variant={marks === m ? "default" : "outline"} onClick={() => setMarks(m)}>{m} Marks</Button>)}
                </div>
              </div>
              <Button variant="glow" className="w-full" onClick={start} loading={loading} disabled={!selectedSubject}>Start Practice</Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "review") {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold">Review Answers</h1>
          {questions.map((q, i) => (
            <Card key={i}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between"><h4 className="font-medium">{i + 1}. {q.question}</h4><Badge>{q.marks} marks</Badge></div>
                <div className="text-sm bg-secondary/50 p-3 rounded-lg"><span className="font-medium text-muted-foreground">Your Answer:</span><br />{q.userAnswer || "Not submitted"}</div>
                <div className="text-sm bg-green-500/5 border border-green-500/20 p-3 rounded-lg"><span className="font-medium text-green-400">Model Answer:</span><br />{q.modelAnswer}</div>
                {Object.keys(q.markingScheme).length > 0 && (
                  <div className="text-sm bg-primary/5 border border-primary/20 p-3 rounded-lg"><span className="font-medium text-primary">Marking Scheme:</span>
                    <ul className="mt-1 space-y-1">{Object.entries(q.markingScheme).map(([k, v]) => <li key={k}>• {k}: {v}</li>)}</ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          <div className="flex justify-center"><Button variant="glow" onClick={() => setPhase("select")}><RotateCcw className="w-4 h-4 mr-2" />New Session</Button></div>
        </div>
      </DashboardLayout>
    );
  }

  const q = questions[currentIndex];
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between"><Badge variant="secondary">{currentIndex + 1}/{questions.length}</Badge><Badge>{q.marks} marks</Badge></div>
        <Card>
          <CardContent className="p-8">
            <h3 className="text-lg font-semibold mb-6">{q.question}</h3>
            <Textarea placeholder="Write your detailed answer here..." value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} className="min-h-[250px] mb-4" />
            <Button onClick={submitAnswer} variant="glow" disabled={!userAnswer.trim()}>
              {currentIndex < questions.length - 1 ? <>Next Question <ArrowRight className="w-4 h-4 ml-2" /></> : <><Send className="w-4 h-4 mr-2" />Submit All</>}
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FileText, Send, CheckCircle2, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";
import { generateShortQuestionsAction, evaluateShortAnswerAction } from "@/actions/pollinations.actions";
import { awardXP, checkAndAwardAchievements } from "@/actions/gamification.actions";

type Phase = "select" | "playing" | "review";
interface QA { question: string; modelAnswer: string; marks: number; userAnswer?: string; evaluation?: any; }

export default function ShortQuestionPage() {
  const { profile } = useProfile();
  const [phase, setPhase] = useState<Phase>("select");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [questions, setQuestions] = useState<QA[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [totalXP, setTotalXP] = useState(0);

  useEffect(() => {
    if (!profile) return;
    getSupabaseClient().from("subjects").select("*").eq("user_id", profile.id).order("name").then(({ data }: { data: any }) => setSubjects(data || []));
  }, [profile]);

  async function startSession() {
    if (!selectedSubject || !profile) return;
    setLoading(true);
    const sub = subjects.find((s) => s.id === selectedSubject);
    const res = await generateShortQuestionsAction(selectedSubject, sub?.description || sub?.name || "general", 5);
    if (res.success && res.data) {
      setQuestions(res.data.map((q: any) => ({ question: q.question, modelAnswer: q.modelAnswer || q.model_answer, marks: q.marks || 5 })));
      setCurrentIndex(0);
      setTotalXP(0);
      setPhase("playing");
    }
    setLoading(false);
  }

  async function submitAnswer() {
    const q = questions[currentIndex];
    const res = await evaluateShortAnswerAction(q.question, userAnswer, q.modelAnswer, q.marks);
    const evaluation = res.success ? (res.data || { score: 0, feedback: "Evaluation failed", suggestions: [], modelAnswer: q.modelAnswer }) : { score: 0, feedback: "Evaluation failed", suggestions: [], modelAnswer: q.modelAnswer };
    const xp = evaluation?.score || 0;
    setTotalXP((prev) => prev + xp);
    setQuestions((prev) => prev.map((item, i) => i === currentIndex ? { ...item, userAnswer, evaluation } : item));
    if (profile) {
      await awardXP(profile.id, xp, `Short Q: ${q.question.slice(0, 50)}`);
      await checkAndAwardAchievements(profile.id);
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setUserAnswer("");
    } else {
      setPhase("review");
    }
  }

  if (phase === "select") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div><h1 className="text-2xl font-bold">Short Questions</h1><p className="text-muted-foreground mt-1">AI generates university-style short answer questions. Submit your answer for AI evaluation.</p></div>
          <Card>
            <CardHeader><CardTitle>Choose Subject</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {subjects.map((s) => (
                  <button key={s.id} onClick={() => setSelectedSubject(s.id)} className={cn("flex items-center gap-2 p-3 rounded-xl border text-sm text-left transition-all", selectedSubject === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30")}>
                    <span className="text-lg">{s.icon}</span><span className="font-medium">{s.name}</span>
                  </button>
                ))}
              </div>
              <Button variant="glow" className="w-full" onClick={startSession} loading={loading} disabled={!selectedSubject}>Start Session</Button>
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
          <h1 className="text-2xl font-bold">Session Complete</h1>
          <div className="grid gap-4">
            {questions.map((q, i) => (
              <Card key={i}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <h4 className="font-medium">{i + 1}. {q.question}</h4>
                    <Badge variant={q.evaluation?.score >= q.marks * 0.7 ? "success" : "destructive"}>{q.evaluation?.score || 0}/{q.marks}</Badge>
                  </div>
                  <div className="text-sm"><span className="text-muted-foreground">Your answer:</span> {q.userAnswer}</div>
                  <div className="text-sm text-green-400"><span className="text-muted-foreground text-green-400/70">Model answer:</span> {q.modelAnswer}</div>
                  {q.evaluation?.feedback && <div className="text-sm text-muted-foreground bg-secondary/50 p-3 rounded-lg">{q.evaluation.feedback}</div>}
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center"><Badge variant="xp" className="text-lg px-4 py-1">+{totalXP} XP Earned</Badge></div>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => setPhase("select")}><RotateCcw className="w-4 h-4 mr-2" />Try Again</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const q = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Badge variant="secondary">{currentIndex + 1}/{questions.length}</Badge>
          <Badge variant="xp">+{totalXP} XP</Badge>
        </div>
        <Progress value={progress} className="h-2" />
        <Card>
          <CardContent className="p-8">
            <div className="flex items-center gap-2 mb-1"><Badge variant="secondary">{q.marks} marks</Badge></div>
            <h3 className="text-lg font-semibold mb-6">{q.question}</h3>
            <Textarea placeholder="Type your answer here..." value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} className="min-h-[150px] mb-4" />
            <Button onClick={submitAnswer} variant="glow" disabled={!userAnswer.trim()}><Send className="w-4 h-4 mr-2" />Submit Answer</Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

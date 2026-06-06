"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FlaskConical, FileText, Clock, CheckCircle2, RotateCcw, ArrowRight, Download } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";
import { generateMockExamAction } from "@/actions/pollinations.actions";
import { createMockExam } from "@/actions/mock-exam.actions";
import { awardXP } from "@/actions/gamification.actions";
import { createExamAttempt } from "@/actions/mcq.actions";

type Phase = "select" | "taking" | "review";
type Section = { name: string; marks: number; questions: Array<{ question: string; options?: string[]; answer?: string; modelAnswer?: string; markingScheme?: Record<string, string>; marks: number }> };

export default function MockExamPage() {
  const { profile } = useProfile();
  const [phase, setPhase] = useState<Phase>("select");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [examTitle, setExamTitle] = useState("");
  const [sections, setSections] = useState<Section[]>([]);
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [reviewResults, setReviewResults] = useState<any[]>([]);

  useEffect(() => {
    if (!profile) return;
    getSupabaseClient().from("subjects").select("*").eq("user_id", profile.id).order("name").then(({ data }: { data: any }) => setSubjects(data || []));
  }, [profile]);

  useEffect(() => {
    if (phase !== "taking" || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    if (timeLeft === 0) handleFinish();
    return () => clearInterval(timer);
  }, [timeLeft, phase]);

  async function generateExam() {
    if (!selectedSubject || !profile) return;
    setLoading(true);
    const sub = subjects.find((s) => s.id === selectedSubject);
    const res = await generateMockExamAction(selectedSubject, sub?.description || sub?.name || "general", difficulty);
    if (res.success && res.data) {
      setExamTitle(res.data.title || "Mock Exam");
      setSections(res.data.sections || []);
      setTimeLeft((res.data.duration || 120) * 60);
      setAnswers({});
      setCurrentSection(0);
      setCurrentQuestion(0);
      setPhase("taking");
    }
    setLoading(false);
  }

  function handleFinish() {
    const results: any[] = [];
    let totalScore = 0;
    let totalMarks = 0;
    sections.forEach((section) => {
      section.questions.forEach((q, qi) => {
        const key = `${section.name}-${qi}`;
        const userAns = answers[key];
        const correct = userAns === q.answer;
        results.push({ question: q.question, userAnswer: userAns, correctAnswer: q.answer || q.modelAnswer, isCorrect: correct, marks: q.marks, section: section.name });
        totalMarks += q.marks;
        if (correct) totalScore += q.marks;
      });
    });
    setReviewResults(results);
    if (profile) {
      const pct = totalMarks > 0 ? (totalScore / totalMarks) * 100 : 0;
      createExamAttempt(profile.id, { answers, score: totalScore, total_marks: totalMarks, percentage: pct, xp_earned: Math.round(pct) });
      awardXP(profile.id, Math.round(pct), `Mock Exam: ${examTitle}`);
    }
    setPhase("review");
  }

  function getGlobalQuestionIndex(): number {
    let idx = 0;
    for (let s = 0; s < currentSection; s++) idx += sections[s].questions.length;
    return idx + currentQuestion;
  }

  function getTotalQuestions(): number {
    return sections.reduce((sum, s) => sum + s.questions.length, 0);
  }

  if (phase === "select") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div><h1 className="text-2xl font-bold">Mock Exam Generator</h1><p className="text-muted-foreground mt-1">Generate complete exam papers with MCQs, short and long questions.</p></div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {subjects.map((s) => (
                  <button key={s.id} onClick={() => setSelectedSubject(s.id)} className={cn("flex items-center gap-2 p-3 rounded-xl border text-sm text-left transition-all", selectedSubject === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30")}>
                    <span>{s.icon}</span><span className="font-medium">{s.name}</span>
                  </button>
                ))}
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Difficulty</label>
                <div className="flex gap-2">
                  {["EASY", "MEDIUM", "HARD"].map((d) => <Button key={d} variant={difficulty === d ? "default" : "outline"} onClick={() => setDifficulty(d)} className="capitalize">{d.toLowerCase()}</Button>)}
                </div>
              </div>
              <Button variant="glow" className="w-full" onClick={generateExam} loading={loading} disabled={!selectedSubject}>Generate Exam Paper</Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "review") {
    const totalCorrect = reviewResults.filter((r) => r.isCorrect).length;
    const totalMarks = reviewResults.reduce((s, r) => s + r.marks, 0);
    const earnedMarks = reviewResults.filter((r) => r.isCorrect).reduce((s, r) => s + r.marks, 0);
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <Card className="text-center p-8">
            <h2 className="text-2xl font-bold mb-2">{examTitle} — Results</h2>
            <div className="text-5xl font-bold gradient-text mb-2">{earnedMarks}/{totalMarks}</div>
            <p className="text-muted-foreground mb-4">{Math.round((earnedMarks / totalMarks) * 100)}% • {totalCorrect}/{reviewResults.length} questions correct</p>
            <Button variant="glow" onClick={() => setPhase("select")}><RotateCcw className="w-4 h-4 mr-2" />New Exam</Button>
          </Card>
          <div className="space-y-3">
            {reviewResults.map((r, i) => (
              <Card key={i} className={cn(r.isCorrect ? "border-green-500/30" : "border-destructive/30")}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-sm font-medium">{i + 1}. {r.question}</span>
                    <Badge variant={r.isCorrect ? "success" : "destructive"}>{r.isCorrect ? "✓" : "✗"}</Badge>
                  </div>
                  {r.userAnswer && <p className="text-sm text-muted-foreground">Your answer: {r.userAnswer}</p>}
                  {!r.isCorrect && r.correctAnswer && <p className="text-sm text-green-400">Correct: {r.correctAnswer}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Taking exam
  const globalIdx = getGlobalQuestionIndex();
  const total = getTotalQuestions();
  const allQs = sections.flatMap((s) => s.questions);
  const q = allQs[globalIdx];
  const progress = total > 0 ? ((globalIdx + 1) / total) * 100 : 0;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div><Badge variant="secondary">{globalIdx + 1}/{total}</Badge> <span className="text-sm text-muted-foreground ml-2">{sections[currentSection]?.name}</span></div>
          <div className="flex items-center gap-2"><Clock className="w-4 h-4" /><span className="font-mono font-bold">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}</span></div>
        </div>
        <Progress value={progress} className="h-2" />
        {q && (
          <Card>
            <CardContent className="p-8">
              <Badge variant="secondary" className="mb-3">{q.marks} marks</Badge>
              <h3 className="text-lg font-semibold mb-6">{q.question}</h3>
              {q.options ? (
                <div className="space-y-3">
                  {q.options.map((opt, i) => {
                    const key = `${sections[currentSection]?.name}-${currentQuestion}`;
                    return (
                      <button key={i} onClick={() => setAnswers((prev) => ({ ...prev, [key]: opt }))} className={cn("w-full p-4 rounded-xl border text-left text-sm transition-all", answers[key] === opt ? "border-primary bg-primary/10" : "border-border hover:border-primary/30")}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <Textarea placeholder="Write your answer..." value={answers[`${sections[currentSection]?.name}-${currentQuestion}`] || ""} onChange={(e) => setAnswers((prev) => ({ ...prev, [`${sections[currentSection]?.name}-${currentQuestion}`]: e.target.value }))} className="min-h-[120px]" />
              )}
              <div className="flex justify-between mt-6">
                <Button variant="outline" onClick={() => { if (currentQuestion > 0) { setCurrentQuestion((c) => c - 1); } else if (currentSection > 0) { setCurrentSection((s) => s - 1); setCurrentQuestion(sections[currentSection - 1].questions.length - 1); } }} disabled={globalIdx === 0}>Previous</Button>
                {globalIdx < total - 1 ? (
                  <Button variant="glow" onClick={() => { if (currentQuestion < sections[currentSection].questions.length - 1) { setCurrentQuestion((c) => c + 1); } else { setCurrentSection((s) => s + 1); setCurrentQuestion(0); } }}>Next <ArrowRight className="w-4 h-4 ml-2" /></Button>
                ) : (
                  <Button variant="glow" onClick={handleFinish}>Submit Exam</Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

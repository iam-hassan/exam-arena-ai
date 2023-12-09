"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Clock, CheckCircle2, XCircle, ArrowRight, Trophy, Zap, RotateCcw, ChevronRight } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";
import { awardXP, checkAndAwardAchievements } from "@/actions/gamification.actions";
import { createExamAttempt } from "@/actions/mcq.actions";
import { generateMCQsAction } from "@/actions/pollinations.actions";

type Phase = "select" | "playing" | "review";

interface Question {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty: string;
}

export default function ArenaPage() {
  const { profile } = useProfile();
  const [phase, setPhase] = useState<Phase>("select");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [questionCount, setQuestionCount] = useState(10);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!profile) return;
    const supabase = getSupabaseClient();
    supabase.from("subjects").select("*").eq("user_id", profile.id).order("name").then(({ data }: { data: any }) => setSubjects(data || []));
  }, [profile]);

  useEffect(() => {
    if (phase !== "playing" || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    if (timeLeft === 0 && phase === "playing") handleFinish();
    return () => clearInterval(timer);
  }, [timeLeft, phase]);

  async function startExam() {
    if (!selectedSubject || !profile) return;
    setLoading(true);
    const subject = subjects.find((s) => s.id === selectedSubject);
    const result = await generateMCQsAction(selectedSubject, subject?.description || subject?.name || "general", questionCount, difficulty);
    if (result.success && result.data) {
      setQuestions(result.data);
      setTimeLeft(questionCount * 60);
      setCurrentIndex(0);
      setAnswers({});
      setSelectedAnswer(null);
      setShowResult(false);
      setScore(0);
      setPhase("playing");
    }
    setLoading(false);
  }

  function handleAnswer(option: string) {
    if (showResult) return;
    setSelectedAnswer(option);
    setAnswers((prev) => ({ ...prev, [currentIndex]: option }));
    setShowResult(true);
  }

  function handleNext() {
    setShowResult(false);
    setSelectedAnswer(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      handleFinish();
    }
  }

  async function handleFinish() {
    const correct = Object.entries(answers).filter(([idx, ans]) => ans === questions[Number(idx)]?.answer).length;
    const total = questions.length;
    const pct = (correct / total) * 100;
    const xpEarned = correct * 10 + (pct >= 80 ? 20 : 0);
    setScore(correct);

    if (profile) {
      await createExamAttempt(profile.id, {
        answers, score: correct, total_marks: total, percentage: pct, xp_earned: xpEarned,
      });
      await awardXP(profile.id, xpEarned, `MCQ Arena: ${correct}/${total}`);
      await checkAndAwardAchievements(profile.id);
    }
    setPhase("review");
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  if (phase === "select") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div><h1 className="text-2xl font-bold">MCQ Arena</h1><p className="text-muted-foreground mt-1">Test your knowledge with AI-generated multiple choice questions.</p></div>
          <Card>
            <CardHeader><CardTitle>Configure Your Session</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <div className="grid grid-cols-2 gap-2">
                  {subjects.map((s) => (
                    <button key={s.id} onClick={() => setSelectedSubject(s.id)} className={cn("flex items-center gap-2 p-3 rounded-xl border text-sm text-left transition-all", selectedSubject === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30")}>
                      <span className="text-lg">{s.icon}</span>
                      <span className="font-medium">{s.name}</span>
                    </button>
                  ))}
                </div>
                {subjects.length === 0 && <p className="text-sm text-muted-foreground">No subjects. <a href="/upload" className="text-primary hover:underline">Upload materials first</a>.</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Questions</label>
                <div className="flex gap-2">
                  {[10, 25, 50].map((n) => (
                    <Button key={n} variant={questionCount === n ? "default" : "outline"} onClick={() => setQuestionCount(n)}>{n}</Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Difficulty</label>
                <div className="flex gap-2">
                  {["EASY", "MEDIUM", "HARD", "EXPERT"].map((d) => (
                    <Button key={d} variant={difficulty === d ? "default" : "outline"} onClick={() => setDifficulty(d)} className="capitalize">{d.toLowerCase()}</Button>
                  ))}
                </div>
              </div>
              <Button variant="glow" className="w-full" onClick={startExam} loading={loading} disabled={!selectedSubject}>
                <Target className="w-4 h-4 mr-2" />Start Arena
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "review") {
    const pct = questions.length ? Math.round((score / questions.length) * 100) : 0;
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="text-center p-8">
              <div className={cn("flex items-center justify-center w-20 h-20 rounded-full mx-auto mb-4", pct >= 80 ? "bg-green-500/10" : pct >= 50 ? "bg-yellow-500/10" : "bg-red-500/10")}>
                <Trophy className={cn("w-10 h-10", pct >= 80 ? "text-green-400" : pct >= 50 ? "text-yellow-400" : "text-red-400")} />
              </div>
              <h2 className="text-3xl font-bold mb-2">Arena Complete!</h2>
              <div className="text-5xl font-bold gradient-text mb-2">{score}/{questions.length}</div>
              <p className="text-muted-foreground mb-6">{pct}% accuracy</p>
              <Badge variant="xp" className="text-lg px-4 py-1 mb-6">+{score * 10 + (pct >= 80 ? 20 : 0)} XP Earned</Badge>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => { setPhase("select"); setCurrentIndex(0); setAnswers({}); }} variant="outline"><RotateCcw className="w-4 h-4 mr-2" />Try Again</Button>
                <Button onClick={() => setPhase("select")} variant="glow">New Session</Button>
              </div>
            </Card>
          </motion.div>
        </div>
      </DashboardLayout>
    );
  }

  // Playing phase
  const q = questions[currentIndex];
  const userAnswer = answers[currentIndex];
  const isCorrect = userAnswer === q?.answer;
  const progress = ((currentIndex + (showResult ? 1 : 0)) / questions.length) * 100;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Badge variant="secondary">{currentIndex + 1}/{questions.length}</Badge>
            <Badge variant={isCorrect && showResult ? "success" : !isCorrect && showResult ? "destructive" : "secondary"}>
              {showResult ? (isCorrect ? "✓ Correct" : "✗ Wrong") : ""}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className={cn("w-4 h-4", timeLeft < 60 ? "text-destructive" : "text-muted-foreground")} />
            <span className={cn("font-mono font-bold", timeLeft < 60 ? "text-destructive" : "")}>{formatTime(timeLeft)}</span>
          </div>
        </div>
        <Progress value={progress} className="h-2" />

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div key={currentIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            <Card>
              <CardContent className="p-8">
                <h3 className="text-lg font-semibold mb-6">{q?.question}</h3>
                <div className="space-y-3">
                  {q?.options?.map((option, i) => {
                    const letter = option.charAt(0) === "(" || option.charAt(1) === ")" ? "" : String.fromCharCode(65 + i) + ") ";
                    const isSelected = userAnswer === option || selectedAnswer === option;
                    const isAnswer = q.answer === option;
                    return (
                      <button
                        key={i}
                        onClick={() => handleAnswer(option)}
                        disabled={showResult}
                        className={cn(
                          "w-full p-4 rounded-xl border text-left transition-all text-sm",
                          showResult && isAnswer ? "border-green-500 bg-green-500/10" :
                          showResult && isSelected && !isAnswer ? "border-destructive bg-destructive/10" :
                          isSelected ? "border-primary bg-primary/10" :
                          "border-border hover:border-primary/50 hover:bg-secondary/50"
                        )}
                      >
                        <span className="font-medium">{letter}{option}</span>
                      </button>
                    );
                  })}
                </div>

                {showResult && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-4 rounded-xl bg-secondary/50">
                    <div className="flex items-center gap-2 mb-2">
                      {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-destructive" />}
                      <span className="font-medium">{isCorrect ? "Correct!" : "Wrong Answer"}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{q.explanation}</p>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {showResult && (
          <div className="flex justify-end">
            <Button onClick={handleNext} variant="glow">
              {currentIndex < questions.length - 1 ? <>Next <ArrowRight className="w-4 h-4 ml-2" /></> : "Finish"}
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

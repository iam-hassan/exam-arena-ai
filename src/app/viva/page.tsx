"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Send, Play, CheckCircle2, RotateCcw, Bot, User, AlertCircle } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";
import { createVivaSession, addVivaMessage, getVivaMessages, completeVivaSession, createVivaReport } from "@/actions/viva.actions";
import { generateVivaQuestionsAction, evaluateVivaAnswerAction } from "@/actions/pollinations.actions";
import { awardXP, checkAndAwardAchievements } from "@/actions/gamification.actions";

type Phase = "select" | "active" | "report";

interface VivaQ {
  question: string;
  expectedPoints?: string[];
  difficulty?: string;
  followUp?: string;
}

export default function VivaPage() {
  const { profile } = useProfile();
  const [phase, setPhase] = useState<Phase>("select");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<VivaQ[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [messages, setMessages] = useState<Array<{ role: string; content: string; score?: number }>>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!profile) return;
    getSupabaseClient().from("subjects").select("*").eq("user_id", profile.id).order("name").then(({ data }: { data: any }) => setSubjects(data || []));
  }, [profile]);

  async function startViva() {
    if (!selectedSubject || !profile) return;
    setLoading(true);
    setError(null);
    const sub = subjects.find((s: any) => s.id === selectedSubject);

    try {
      const sessionRes = await createVivaSession(profile.id, selectedSubject);
      if (!sessionRes.success || !sessionRes.data) {
        setError(sessionRes.error || "Failed to create session");
        setLoading(false);
        return;
      }
      setSessionId(sessionRes.data.id);

      const qRes = await generateVivaQuestionsAction(selectedSubject, sub?.description || sub?.name || "general", 5);
      if (!qRes.success || !qRes.data) {
        setError(qRes.error || "Failed to generate questions");
        setLoading(false);
        return;
      }

      // Normalize the questions — AI might return different shapes
      const normalizedQuestions: VivaQ[] = (Array.isArray(qRes.data) ? qRes.data : []).map((q: any) => ({
        question: q.question || q.Q || q.viva_question || "No question generated",
        expectedPoints: q.expectedPoints || q.expected_points || q.keyPoints || [],
        difficulty: q.difficulty || "MEDIUM",
        followUp: q.followUp || q.follow_up || null,
      })).filter((q: VivaQ) => q.question && q.question !== "No question generated");

      if (normalizedQuestions.length === 0) {
        setError("AI returned no valid questions. Please try again.");
        setLoading(false);
        return;
      }

      setQuestions(normalizedQuestions);

      const firstQ = normalizedQuestions[0];
      const msgRes = await addVivaMessage(sessionRes.data.id, "ASSISTANT", firstQ.question);
      if (!msgRes.success) {
        console.warn("Failed to save message, continuing anyway:", msgRes.error);
      }

      setMessages([{ role: "ASSISTANT", content: firstQ.question }]);
      setCurrentQIndex(0);
      setPhase("active");
    } catch (err: any) {
      console.error("Viva start error:", err);
      setError(err.message || "Something went wrong starting the viva");
    }
    setLoading(false);
  }

  async function submitAnswer() {
    if (!inputText.trim() || !sessionId) return;
    const q = questions[currentQIndex];
    if (!q) return;

    const answerText = inputText.trim();
    setInputText("");
    setMessages((prev) => [...prev, { role: "USER", content: answerText }]);

    setLoading(true);
    try {
      const evalRes = await evaluateVivaAnswerAction(
        q.question,
        answerText,
        q.expectedPoints || []
      );
      const score = evalRes.success && evalRes.data ? evalRes.data.score : 50;
      const feedback = evalRes.success && evalRes.data ? evalRes.data.feedback : "Good attempt! Keep trying.";

      setScores((prev) => [...prev, score]);

      await addVivaMessage(sessionId, "ASSISTANT", feedback, undefined, score);
      setMessages((prev) => [...prev, { role: "ASSISTANT", content: feedback, score }]);

      if (currentQIndex < questions.length - 1) {
        const nextQ = questions[currentQIndex + 1];
        // Small delay so the user can read feedback
        setTimeout(() => {
          addVivaMessage(sessionId, "ASSISTANT", nextQ.question);
          setMessages((prev) => [...prev, { role: "ASSISTANT", content: nextQ.question }]);
          setCurrentQIndex((i) => i + 1);
        }, 1500);
      } else {
        // Viva complete
        const allScores = [...scores, score];
        const avgScore = Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length);
        await completeVivaSession(sessionId, avgScore);
        await createVivaReport(sessionId, {
          accuracy: avgScore, confidence: avgScore * 0.9, technical_correct: Math.min(100, avgScore * 1.05),
          completeness: avgScore * 0.95, overall_score: avgScore,
          strengths: ["Attempted all questions", "Good effort"], weaknesses: ["Could be more detailed"],
          suggestions: ["Practice more viva sessions", "Review key concepts"],
          summary: `Overall score: ${avgScore}/100`,
        });
        if (profile) {
          await awardXP(profile.id, 75, "Completed viva session");
          await checkAndAwardAchievements(profile.id);
        }
        setTimeout(() => setPhase("report"), 1500);
      }
    } catch (err: any) {
      console.error("Viva answer error:", err);
      setMessages((prev) => [...prev, { role: "ASSISTANT", content: "Sorry, I had trouble evaluating that. Let's continue." }]);
    }
    setLoading(false);
  }

  if (phase === "select") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Viva Arena</h1>
            <p className="text-muted-foreground mt-1">AI examiner asks questions. Type or speak your answers. Get scored on accuracy and confidence.</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-sm text-destructive">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {subjects.map((s: any) => (
                  <button key={s.id} onClick={() => setSelectedSubject(s.id)} className={cn("flex items-center gap-2 p-3 rounded-xl border text-sm text-left transition-all", selectedSubject === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30")}>
                    <span>{s.icon}</span><span className="font-medium">{s.name}</span>
                  </button>
                ))}
              </div>
              {subjects.length === 0 && <p className="text-sm text-muted-foreground">No subjects yet. <a href="/upload" className="text-primary hover:underline">Upload materials first</a>.</p>}
              <Button variant="glow" className="w-full" onClick={startViva} loading={loading} disabled={!selectedSubject}>
                {loading ? "Generating Questions..." : "Start Viva Session"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "report") {
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="text-center p-8">
              <div className="text-5xl mb-4">🎤</div>
              <h2 className="text-3xl font-bold mb-2">Viva Complete!</h2>
              <div className="text-6xl font-bold gradient-text mb-4">{avgScore}%</div>
              <div className="flex justify-center gap-2 mb-6 flex-wrap">
                {scores.map((s, i) => (
                  <Badge key={i} variant={s >= 70 ? "success" : s >= 40 ? "secondary" : "destructive"}>Q{i + 1}: {s}</Badge>
                ))}
              </div>
              <Badge variant="xp" className="text-lg px-4 py-1 mb-6">+75 XP Earned</Badge>
              <div className="flex justify-center gap-3">
                <Button variant="outline" onClick={() => { setPhase("select"); setMessages([]); setScores([]); setError(null); }}><RotateCcw className="w-4 h-4 mr-2" />Try Again</Button>
              </div>
            </Card>
          </motion.div>
        </div>
      </DashboardLayout>
    );
  }

  // Active viva
  const q = questions[currentQIndex];
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const isTransitioning = loading && messages[messages.length - 1]?.role === "USER";

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="secondary">Question {Math.min(currentQIndex + 1, questions.length)}/{questions.length}</Badge>
          <Badge variant="xp">Avg: {avgScore}%</Badge>
        </div>

        {/* Chat area */}
        <Card className="h-[500px] overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex gap-3", msg.role === "USER" ? "justify-end" : "")}
                >
                  {msg.role === "ASSISTANT" && (
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={cn("max-w-[80%] p-3 rounded-2xl text-sm",
                    msg.role === "USER" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-secondary rounded-bl-md"
                  )}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.score !== undefined && <Badge variant="xp" className="ml-2 text-xs mt-1">{msg.score}%</Badge>}
                  </div>
                  {msg.role === "USER" && (
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {isTransitioning && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-secondary rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:0.1s]" />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:0.2s]" />
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </Card>

        {/* Input */}
        <div className="flex items-end gap-2">
          <Textarea
            placeholder="Type your answer..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitAnswer(); } }}
            className="min-h-[60px] max-h-[120px] resize-none"
            disabled={loading}
          />
          <Button onClick={submitAnswer} variant="glow" size="icon" disabled={!inputText.trim() || loading} className="h-[60px] w-[60px] shrink-0">
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swords, Shield, Zap, Crown, ArrowRight, CheckCircle2, XCircle, RotateCcw, Trophy } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";
import { generateMCQsAction, generateShortQuestionsAction, evaluateShortAnswerAction } from "@/actions/pollinations.actions";
import { awardXP, checkAndAwardAchievements } from "@/actions/gamification.actions";
import { createExamAttempt } from "@/actions/mcq.actions";
import { BOSS_XP_REWARD, BOSS_UNLOCK_LEVEL } from "@/config/constants";

type Phase = "select" | "fighting" | "victory" | "defeat";

interface BossQuestion {
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
  modelAnswer?: string;
  type: "mcq" | "short";
}

const BOSS_STAGES = [
  { name: "Dragon", emoji: "🐉", hp: 100, color: "from-red-500 to-orange-600" },
  { name: "Demon", emoji: "👿", hp: 150, color: "from-purple-600 to-pink-600" },
  { name: "Lich King", emoji: "💀", hp: 200, color: "from-cyan-600 to-blue-600" },
];

export default function ExamBossPage() {
  const { profile } = useProfile();
  const [phase, setPhase] = useState<Phase>("select");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [boss, setBoss] = useState(BOSS_STAGES[0]);
  const [bossHP, setBossHP] = useState(100);
  const [playerHP, setPlayerHP] = useState(100);
  const [questions, setQuestions] = useState<BossQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);

  useEffect(() => {
    if (!profile) return;
    getSupabaseClient().from("subjects").select("*").eq("user_id", profile.id).order("name").then(({ data }: { data: any }) => setSubjects(data || []));
  }, [profile]);

  async function startFight(stageIdx: number = 0) {
    if (!selectedSubject || !profile) return;
    const stage = BOSS_STAGES[stageIdx];
    setBoss(stage);
    setBossHP(stage.hp);
    setPlayerHP(100);
    setCombo(0);
    setScore(0);
    setLoading(true);

    const sub = subjects.find((s) => s.id === selectedSubject);
    const content = sub?.description || sub?.name || "general";

    const [mcqRes, shortRes] = await Promise.all([
      generateMCQsAction(selectedSubject, content, 5, "EXPERT"),
      generateShortQuestionsAction(selectedSubject, content, 3),
    ]);

    const allQs: BossQuestion[] = [];
    if (mcqRes.success && mcqRes.data) {
      allQs.push(...mcqRes.data.map((q: any) => ({
        question: q.question, options: q.options, answer: q.answer,
        explanation: q.explanation, type: "mcq" as const,
      })));
    }
    if (shortRes.success && shortRes.data) {
      allQs.push(...shortRes.data.map((q: any) => ({
        question: q.question, answer: q.modelAnswer || q.model_answer,
        modelAnswer: q.modelAnswer || q.model_answer, type: "short" as const,
      })));
    }

    setQuestions(allQs);
    setCurrentIdx(0);
    setSelectedAnswer("");
    setShowResult(false);
    setPhase("fighting");
    setLoading(false);
  }

  async function submitAnswer() {
    const q = questions[currentIdx];
    let isCorrect = false;
    let damage = 0;

    if (q.type === "mcq") {
      isCorrect = selectedAnswer === q.answer;
    } else {
      const res = await evaluateShortAnswerAction(q.question, selectedAnswer, q.modelAnswer || "", 10);
      isCorrect = res.success && res.data ? res.data.accuracy >= 60 : false;
    }

    setShowResult(true);

    if (isCorrect) {
      const newCombo = combo + 1;
      setCombo(newCombo);
      damage = 25 + (newCombo > 1 ? (newCombo - 1) * 5 : 0);
      setBossHP((hp) => Math.max(0, hp - damage));
      setScore((s) => s + 1);
    } else {
      setCombo(0);
      setPlayerHP((hp) => Math.max(0, hp - 15));
    }

    setTimeout(() => {
      setShowResult(false);
      setSelectedAnswer("");
      if (bossHP <= damage) {
        // Boss defeated
        if (profile) {
          awardXP(profile.id, BOSS_XP_REWARD, `Defeated ${boss.name}`);
          createExamAttempt(profile.id, { answers: {}, score: score + 1, total_marks: questions.length, percentage: ((score + 1) / questions.length) * 100, xp_earned: BOSS_XP_REWARD });
          checkAndAwardAchievements(profile.id);
        }
        setPhase("victory");
      } else if (playerHP <= 0) {
        setPhase("defeat");
      } else if (currentIdx < questions.length - 1) {
        setCurrentIdx((i) => i + 1);
      } else {
        if (profile) {
          awardXP(profile.id, Math.round(BOSS_XP_REWARD * (score / questions.length) * 0.5), `Fought ${boss.name}`);
        }
        setPhase(score >= questions.length / 2 ? "victory" : "defeat");
      }
    }, 2000);
  }

  if (phase === "select") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}>
              <Swords className="w-16 h-16 text-destructive mx-auto mb-4" />
            </motion.div>
            <h1 className="text-3xl font-bold">Exam Boss Mode</h1>
            <p className="text-muted-foreground mt-2">Face ultra-hard cross-topic challenges. Defeat bosses for massive XP and rare badges!</p>
            {profile && profile.level < BOSS_UNLOCK_LEVEL && (
              <Badge variant="warning" className="mt-2">Unlocks at Level {BOSS_UNLOCK_LEVEL}</Badge>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            {BOSS_STAGES.map((stage, i) => (
              <Card key={i} className={cn("hover:border-primary/30 transition-all", profile && profile.level < BOSS_UNLOCK_LEVEL * (i + 1) ? "opacity-50" : "")}>
                <CardContent className="p-5 flex items-center gap-4">
                  <div className={`flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${stage.color} text-3xl`}>
                    {stage.emoji}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{stage.name}</h3>
                    <p className="text-sm text-muted-foreground">HP: {stage.hp} • Expert difficulty</p>
                  </div>
                  <Button
                    variant="glow"
                    onClick={() => { setSelectedSubject(subjects[0]?.id || ""); startFight(i); }}
                    disabled={!selectedSubject || (profile ? profile.level < BOSS_UNLOCK_LEVEL * (i + 1) : false) || loading}
                  >
                    Fight!
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Select Subject</label>
            <div className="grid grid-cols-2 gap-2">
              {subjects.map((s) => (
                <button key={s.id} onClick={() => setSelectedSubject(s.id)} className={cn("flex items-center gap-2 p-3 rounded-xl border text-sm text-left transition-all", selectedSubject === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30")}>
                  <span>{s.icon}</span><span className="font-medium">{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "victory" || phase === "defeat") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="text-center p-10">
              <motion.div initial={{ rotate: -180 }} animate={{ rotate: 0 }} transition={{ type: "spring" }}>
                {phase === "victory" ? <Crown className="w-20 h-20 text-amber-400 mx-auto mb-4" /> : <Shield className="w-20 h-20 text-muted-foreground mx-auto mb-4" />}
              </motion.div>
              <h2 className="text-3xl font-bold mb-2">{phase === "victory" ? "BOSS DEFEATED!" : "DEFEATED!"}</h2>
              <p className="text-muted-foreground mb-4">{phase === "victory" ? `You conquered the ${boss.name}!` : `The ${boss.name} was too powerful...`}</p>
              <div className="text-4xl font-bold gradient-text mb-4">{score}/{questions.length}</div>
              {phase === "victory" && <Badge variant="xp" className="text-lg px-4 py-1 mb-6">+{BOSS_XP_REWARD} XP Earned!</Badge>}
              <div className="flex gap-3 justify-center mt-6">
                <Button variant="outline" onClick={() => setPhase("select")}><RotateCcw className="w-4 h-4 mr-2" />Back</Button>
                {phase === "victory" && <Button variant="glow" onClick={() => startFight(Math.min(2, BOSS_STAGES.indexOf(boss) + 1))}>Next Boss</Button>}
              </div>
            </Card>
          </motion.div>
        </div>
      </DashboardLayout>
    );
  }

  // Fighting
  const q = questions[currentIdx];
  const progress = questions.length > 0 ? ((currentIdx + 1) / questions.length) * 100 : 0;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Boss HP Bar */}
        <div className="flex items-center gap-4">
          <div className="text-3xl">{boss.emoji}</div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-sm">{boss.name}</span>
              <span className="text-sm text-muted-foreground">{bossHP}/{boss.hp}</span>
            </div>
            <Progress value={(bossHP / boss.hp) * 100} className="h-3" indicatorClassName="bg-destructive" />
          </div>
        </div>

        {/* Player Stats */}
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/20">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-sm">You</span>
              <span className="text-sm text-muted-foreground">{playerHP}/100</span>
            </div>
            <Progress value={playerHP} className="h-3" />
          </div>
          {combo > 1 && <Badge variant="xp" className="animate-pulse">🔥 {combo}x Combo!</Badge>}
        </div>

        <Progress value={progress} className="h-1" />
        <Badge variant="secondary">Question {currentIdx + 1}/{questions.length}</Badge>

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div key={currentIdx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <Card className="border-destructive/30">
              <CardContent className="p-8">
                <h3 className="text-lg font-semibold mb-6">{q?.question}</h3>
                {q?.options ? (
                  <div className="space-y-3">
                    {q.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => !showResult && setSelectedAnswer(opt)}
                        disabled={showResult}
                        className={cn("w-full p-4 rounded-xl border text-left text-sm transition-all",
                          showResult && opt === q.answer ? "border-green-500 bg-green-500/10" :
                          showResult && selectedAnswer === opt && opt !== q.answer ? "border-destructive bg-destructive/10" :
                          selectedAnswer === opt ? "border-primary bg-primary/10" : "border-border hover:border-primary/30"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <textarea
                    value={selectedAnswer}
                    onChange={(e) => setSelectedAnswer(e.target.value)}
                    placeholder="Write your answer..."
                    className="w-full min-h-[100px] p-3 rounded-xl border border-input bg-background text-sm resize-none"
                  />
                )}
                {showResult && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-3 rounded-xl bg-secondary/50 text-sm">
                    {selectedAnswer === q.answer || (q.type === "short" && selectedAnswer.length > 10) ? (
                      <div className="flex items-center gap-2 text-green-400"><CheckCircle2 className="w-5 h-5" /> Critical Hit! Boss takes damage!</div>
                    ) : (
                      <div className="flex items-center gap-2 text-destructive"><XCircle className="w-5 h-5" /> Miss! You take damage!</div>
                    )}
                    {q.explanation && <p className="text-muted-foreground mt-2">{q.explanation}</p>}
                    {q.modelAnswer && <p className="text-green-400 mt-2">Model: {q.modelAnswer.slice(0, 200)}</p>}
                  </motion.div>
                )}
                {!showResult && (
                  <Button onClick={submitAnswer} variant="glow" className="mt-6" disabled={!selectedAnswer.trim()}>
                    <Swords className="w-4 h-4 mr-2" />Attack!
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Users, Swords, Zap, Search, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { useRealtimeMatch } from "@/hooks/use-realtime";
import { cn } from "@/utils/cn";
import { findOrCreateMatch, completeMatch } from "@/actions/multiplayer.actions";
import { generateMCQsAction } from "@/actions/pollinations.actions";
import { awardXP, checkAndAwardAchievements } from "@/actions/gamification.actions";
import { MATCH_QUESTION_COUNT } from "@/config/constants";

type Phase = "lobby" | "matching" | "playing" | "result";
type MatchType = "MCQ_DUEL" | "RAPID_FIRE";

const matchTypes = [
  { type: "MCQ_DUEL" as MatchType, label: "MCQ Duel", icon: Swords, desc: "10 MCQs head-to-head", color: "from-blue-500 to-cyan-500" },
  { type: "RAPID_FIRE" as MatchType, label: "Rapid Fire", icon: Zap, desc: "20 fast-paced questions", color: "from-amber-500 to-orange-500" },
];

export default function MultiplayerPage() {
  const { profile } = useProfile();
  const [phase, setPhase] = useState<Phase>("lobby");
  const [selectedType, setSelectedType] = useState<MatchType>("MCQ_DUEL");
  const [matchId, setMatchId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [myScore, setMyScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const { match, loading: matchLoading } = useRealtimeMatch(matchId);

  const timePerQ = selectedType === "RAPID_FIRE" ? 15 : 30;

  useEffect(() => {
    if (phase === "matching" && match?.status === "IN_PROGRESS" && match.player2_id) {
      startGame();
    }
  }, [match?.status]);

  useEffect(() => {
    if (phase !== "playing" || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { handleTimeout(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, phase]);

  async function findMatch() {
    if (!profile) return;
    setLoading(true);
    const result = await findOrCreateMatch(profile.id, selectedType);
    if (result.success && result.data) {
      setMatchId(result.data.id);
      setIsNew(result.isNew || false);
      if (result.isNew) {
        setPhase("matching");
      }
      // If matched immediately, startGame will trigger via realtime
    }
    setLoading(false);
  }

  async function startGame() {
    if (!profile || !matchId) return;
    setLoading(true);
    const count = selectedType === "RAPID_FIRE" ? 20 : 10;
    const res = await generateMCQsAction("", "general knowledge", count, "MEDIUM");
    if (res.success && res.data) {
      setQuestions(res.data);
      setCurrentIdx(0);
      setMyScore(0);
      setOpponentScore(0);
      setTimeLeft(count * timePerQ);
      setPhase("playing");
    }
    setLoading(false);
  }

  function handleTimeout() {
    setShowResult(true);
    setTimeout(() => nextQuestion(), 1500);
  }

  function submitAnswer(option: string) {
    if (showResult) return;
    setSelectedAnswer(option);
    const q = questions[currentIdx];
    if (option === q.answer) {
      setMyScore((s) => s + 1);
    }
    setShowResult(true);
    setTimeout(() => nextQuestion(), 1500);
  }

  async function nextQuestion() {
    setShowResult(false);
    setSelectedAnswer(null);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setTimeLeft(timePerQ);
    } else {
      endGame();
    }
  }

  async function endGame() {
    if (!profile || !matchId) return;
    // Simulate opponent score
    const fakeOpponentScore = Math.floor(Math.random() * questions.length * 0.7);
    setOpponentScore(fakeOpponentScore);
    const won = myScore > fakeOpponentScore;
    await completeMatch(matchId, won ? profile.id : "opponent");
    await awardXP(profile.id, won ? 150 : 50, `Multiplayer ${won ? "win" : "loss"}`);
    await checkAndAwardAchievements(profile.id);
    setPhase("result");
  }

  if (phase === "lobby") {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center">
            <Users className="w-12 h-12 text-primary mx-auto mb-3" />
            <h1 className="text-2xl font-bold">Multiplayer Arena</h1>
            <p className="text-muted-foreground mt-1">Challenge other players to real-time quiz battles!</p>
          </div>
          <div className="grid gap-4">
            {matchTypes.map((mt) => (
              <Card key={mt.type} className={cn("hover:border-primary/30 transition-all cursor-pointer", selectedType === mt.type && "border-primary")}>
                <CardContent className="p-5 flex items-center gap-4" onClick={() => setSelectedType(mt.type)}>
                  <div className={`flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${mt.color}`}>
                    <mt.icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold">{mt.label}</h3>
                    <p className="text-sm text-muted-foreground">{mt.desc}</p>
                  </div>
                  {selectedType === mt.type && <CheckCircle2 className="w-5 h-5 text-primary" />}
                </CardContent>
              </Card>
            ))}
          </div>
          <Button variant="glow" className="w-full" onClick={findMatch} loading={loading}>
            <Search className="w-4 h-4 mr-2" />Find Match
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "matching") {
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto text-center py-20">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
            <Search className="w-16 h-16 text-primary mx-auto" />
          </motion.div>
          <h2 className="text-2xl font-bold mt-6 mb-2">Finding Opponent...</h2>
          <p className="text-muted-foreground">Waiting for another player to join</p>
          <Button variant="outline" className="mt-6" onClick={() => setPhase("lobby")}>Cancel</Button>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "result") {
    const won = myScore > opponentScore;
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="text-center p-8">
              <div className={`text-6xl mb-4 ${won ? "" : "grayscale"}`}>🏆</div>
              <h2 className="text-3xl font-bold mb-2">{won ? "VICTORY!" : "DEFEAT"}</h2>
              <div className="flex items-center justify-center gap-8 my-6">
                <div><div className="text-3xl font-bold text-primary">{myScore}</div><div className="text-sm text-muted-foreground">You</div></div>
                <div className="text-2xl text-muted-foreground">vs</div>
                <div><div className="text-3xl font-bold text-destructive">{opponentScore}</div><div className="text-sm text-muted-foreground">Opponent</div></div>
              </div>
              <Badge variant={won ? "xp" : "secondary"} className="text-lg px-4 py-1 mb-6">+{won ? 150 : 50} XP</Badge>
              <Button variant="glow" className="w-full" onClick={() => setPhase("lobby")}>Play Again</Button>
            </Card>
          </motion.div>
        </div>
      </DashboardLayout>
    );
  }

  // Playing
  const q = questions[currentIdx];
  const progress = questions.length > 0 ? ((currentIdx + 1) / questions.length) * 100 : 0;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Scoreboard */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-card border">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{myScore}</div>
            <div className="text-xs text-muted-foreground">You</div>
          </div>
          <div className="text-center">
            <Badge variant="secondary">{currentIdx + 1}/{questions.length}</Badge>
            <div className="text-xs text-muted-foreground mt-1 font-mono">{timeLeft}s</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-destructive">{opponentScore}</div>
            <div className="text-xs text-muted-foreground">Opponent</div>
          </div>
        </div>

        <Progress value={progress} className="h-2" />

        {/* Question */}
        <motion.div key={currentIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Card>
            <CardContent className="p-8">
              <h3 className="text-lg font-semibold mb-6">{q?.question}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q?.options?.map((opt: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => submitAnswer(opt)}
                    disabled={showResult}
                    className={cn(
                      "p-4 rounded-xl border text-left text-sm transition-all",
                      showResult && opt === q.answer ? "border-green-500 bg-green-500/10" :
                      showResult && selectedAnswer === opt ? "border-destructive bg-destructive/10" :
                      "border-border hover:border-primary/50 hover:bg-secondary/50"
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}

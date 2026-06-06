"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Zap, BookOpen, Target, Upload, Trophy, Flame, Star,
  TrendingUp, ArrowRight, Brain, Mic, Swords, Users,
  Plus, ChevronRight, Clock,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import {
  xpToNextLevel, getRankColor, getRankGradient,
  formatNumber, getDifficultyColor,
} from "@/utils/cn";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { profile, loading: profileLoading } = useProfile();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [stats, setStats] = useState({ uploads: 0, exams: 0, flashcards: 0, mcqs: 0 });

  useEffect(() => {
    if (!profile) return;
    const supabase = getSupabaseClient();

    async function loadData() {
      const [subjRes, attemptsRes, achieveRes, uploadCount, mcqCount, flashCount] = await Promise.all([
        supabase.from("subjects").select("*").eq("user_id", profile!.id).order("created_at", { ascending: false }).limit(6),
        supabase.from("exam_attempts").select("*").eq("user_id", profile!.id).order("completed_at", { ascending: false }).limit(5),
        supabase.from("user_achievements").select("*, achievements(*)").eq("user_id", profile!.id).order("unlocked_at", { ascending: false }).limit(5),
        supabase.from("uploads").select("id", { count: "exact", head: true }).eq("user_id", profile!.id),
        supabase.from("mcqs").select("id", { count: "exact", head: true }).eq("user_id", profile!.id),
        supabase.from("flashcards").select("id", { count: "exact", head: true }).eq("user_id", profile!.id),
      ]);
      setSubjects(subjRes.data || []);
      setRecentAttempts(attemptsRes.data || []);
      setAchievements(achieveRes.data || []);
      setStats({
        uploads: uploadCount.count || 0,
        exams: attemptsRes.data?.length || 0,
        flashcards: flashCount.count || 0,
        mcqs: mcqCount.count || 0,
      });
    }
    loadData();
  }, [profile]);

  if (profileLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  const levelInfo = profile ? xpToNextLevel(profile.xp) : { current: 0, needed: 100, progress: 0 };

  return (
    <DashboardLayout>
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 max-w-7xl mx-auto">
        {/* Welcome Header */}
        <motion.div variants={item} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome back, <span className="gradient-text">{profile?.name || "Student"}</span> 👋
            </h1>
            <p className="text-muted-foreground mt-1">Keep up the great work. Your exams won't know what hit them.</p>
          </div>
          <Link href="/upload">
            <Button variant="gradient" className="group">
              <Plus className="w-4 h-4 mr-2" />
              Upload Material
            </Button>
          </Link>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total XP", value: formatNumber(profile?.xp || 0), icon: Zap, color: "text-amber-400", bg: "from-amber-500/20 to-orange-500/20" },
            { label: "Current Level", value: profile?.level || 1, icon: Star, color: "text-purple-400", bg: "from-purple-500/20 to-violet-500/20" },
            { label: "Study Streak", value: `${profile?.streak || 0} days`, icon: Flame, color: "text-red-400", bg: "from-red-500/20 to-pink-500/20" },
            { label: "Rank", value: (profile?.user_rank || "BEGINNER").replace("_", " "), icon: Trophy, color: "text-green-400", bg: "from-green-500/20 to-emerald-500/20" },
          ].map((stat, i) => (
            <Card key={stat.label} className="relative overflow-hidden hover:border-primary/30 transition-all">
              <CardContent className="p-5">
                <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${stat.bg} rounded-bl-[60px] -mr-4 -mt-4`} />
                <div className={`flex items-center justify-center w-10 h-10 rounded-xl bg-secondary mb-3`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Level Progress */}
        <motion.div variants={item}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br ${getRankGradient(profile?.user_rank || "BEGINNER")}`}>
                    <span className="text-lg font-bold text-white">{profile?.level || 1}</span>
                  </div>
                  <div>
                    <div className="font-semibold">Level {profile?.level || 1}</div>
                    <div className={`text-sm ${getRankColor(profile?.user_rank || "BEGINNER")}`}>
                      {(profile?.user_rank || "BEGINNER").replace("_", " ")}
                    </div>
                  </div>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  {levelInfo.current}/{levelInfo.needed} XP to next level
                </div>
              </div>
              <Progress value={levelInfo.progress * 100} className="h-3" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "MCQ Arena", icon: Target, href: "/arena", color: "from-blue-500 to-cyan-500" },
            { label: "Viva Arena", icon: Mic, href: "/viva", color: "from-orange-500 to-red-500" },
            { label: "Exam Boss", icon: Swords, href: "/exam-boss", color: "from-red-500 to-pink-500" },
            { label: "Multiplayer", icon: Users, href: "/multiplayer", color: "from-indigo-500 to-purple-500" },
          ].map((action) => (
            <Link key={action.href} href={action.href}>
              <Card className="group hover:border-primary/30 transition-all cursor-pointer">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} group-hover:scale-110 transition-transform`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold">{action.label}</div>
                    <div className="text-xs text-muted-foreground">Start now</div>
                  </div>
                  <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Subjects */}
          <motion.div variants={item}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">My Subjects</CardTitle>
                <Link href="/study-hub">
                  <Button variant="ghost" size="sm">
                    View All <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {subjects.length === 0 ? (
                  <div className="text-center py-8">
                    <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">No subjects yet</p>
                    <Link href="/upload">
                      <Button variant="outline" size="sm" className="mt-3">
                        <Plus className="w-4 h-4 mr-1" /> Upload Material
                      </Button>
                    </Link>
                  </div>
                ) : (
                  subjects.map((subj) => (
                    <Link key={subj.id} href="/study-hub">
                      <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors group">
                        <div className="text-2xl">{subj.icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{subj.name}</div>
                          <div className="text-xs text-muted-foreground truncate">{subj.description || "No description"}</div>
                        </div>
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: subj.color }} />
                        <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div variants={item}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Recent Exams</CardTitle>
                <Link href="/arena">
                  <Button variant="ghost" size="sm">
                    Practice More <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentAttempts.length === 0 ? (
                  <div className="text-center py-8">
                    <Target className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">No exams taken yet</p>
                    <Link href="/arena">
                      <Button variant="outline" size="sm" className="mt-3">
                        Start First Exam
                      </Button>
                    </Link>
                  </div>
                ) : (
                  recentAttempts.map((attempt) => (
                    <div key={attempt.id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${attempt.percentage >= 80 ? "bg-green-500/10" : attempt.percentage >= 50 ? "bg-yellow-500/10" : "bg-red-500/10"}`}>
                        <span className={`text-sm font-bold ${attempt.percentage >= 80 ? "text-green-400" : attempt.percentage >= 50 ? "text-yellow-400" : "text-red-400"}`}>
                          {Math.round(attempt.percentage)}%
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">Score: {attempt.score}/{attempt.total_marks}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(attempt.completed_at).toLocaleDateString()}
                          <span className="ml-2 text-amber-400">+{attempt.xp_earned} XP</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Achievements */}
        <motion.div variants={item}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Achievements</CardTitle>
              <Link href="/achievements">
                <Button variant="ghost" size="sm">
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {achievements.length === 0 ? (
                <div className="text-center py-8">
                  <Trophy className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">No achievements yet. Start studying to earn badges!</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {achievements.map((ua) => (
                    <div key={ua.id} className="flex flex-col items-center p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors">
                      <span className="text-3xl mb-2">{ua.achievements?.icon}</span>
                      <div className="text-sm font-medium text-center">{ua.achievements?.name}</div>
                      <div className="text-xs text-amber-400 mt-1">+{ua.achievements?.xp_reward} XP</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}

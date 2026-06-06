"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Zap, BookOpen, Target, Mic, Users, Trophy, Bot,
  ArrowRight, Upload, Brain, Gamepad2, FileText,
  Sparkles, ChevronRight, Star, Flame, Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: Upload,
    title: "Smart Upload",
    description: "Upload PDFs, PPTs, DOCX, and study notes. AI transforms them into study materials instantly.",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Brain,
    title: "AI Study Hub",
    description: "Get summaries, flashcards, key concepts, formula sheets, and mind maps — all AI-generated.",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: Target,
    title: "MCQ Arena",
    description: "Practice with timed MCQ sessions. Track accuracy, earn XP, and master your weak topics.",
    color: "from-green-500 to-emerald-500",
  },
  {
    icon: Mic,
    title: "Viva Arena",
    description: "AI examiner asks spoken questions. Answer via microphone. Get scored on accuracy and confidence.",
    color: "from-orange-500 to-red-500",
  },
  {
    icon: Gamepad2,
    title: "Exam Boss Mode",
    description: "Face ultra-hard cross-topic challenges. Defeat bosses for massive XP and rare badges.",
    color: "from-red-500 to-pink-500",
  },
  {
    icon: Users,
    title: "Multiplayer Duels",
    description: "Challenge friends to MCQ duels, viva battles, and rapid-fire rounds in real-time.",
    color: "from-indigo-500 to-purple-500",
  },
  {
    icon: Trophy,
    title: "Leaderboards",
    description: "Climb global rankings. Compete weekly, monthly, and all-time for the top spot.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Bot,
    title: "AI Companion",
    description: "Your personal AI coach remembers your progress and gives tailored study recommendations.",
    color: "from-teal-500 to-cyan-500",
  },
];

const stats = [
  { label: "AI Models", value: "5+", icon: Sparkles },
  { label: "Question Types", value: "8", icon: FileText },
  { label: "Languages", value: "∞", icon: Globe },
  { label: "Study Modes", value: "12+", icon: Shield },
];

function Globe(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text">Exam Arena AI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">Log In</Button>
            </Link>
            <Link href="/auth/signup">
              <Button size="sm" variant="gradient">
                Get Started Free
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[128px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-primary/5 to-purple-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="secondary" className="mb-6 px-4 py-1.5">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-primary" />
              Powered by Pollinations AI
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6"
          >
            Master Exams with{" "}
            <span className="gradient-text">AI-Powered</span>{" "}
            Preparation
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Upload your study materials. AI transforms them into flashcards, MCQs, viva questions, and mock exams.
            Earn XP, defeat exam bosses, and compete with friends.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/auth/signup">
              <Button size="xl" variant="gradient" className="group">
                Start Learning Free
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="xl" variant="outline">
                I Have an Account
              </Button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-2xl mx-auto"
          >
            {stats.map((stat, i) => (
              <div key={stat.label} className="text-center">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-secondary mx-auto mb-2">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to <span className="gradient-text">Ace Your Exams</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              From upload to mastery — a complete AI-powered learning ecosystem.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group relative p-6 rounded-2xl border border-border bg-card/50 hover:bg-card hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gamification Section */}
      <section className="py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Learning has never been <span className="gradient-text">this fun</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-12">
              Gamified learning that keeps you coming back. Earn XP, unlock achievements, and climb the ranks.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: "🔥", label: "Study Streaks", desc: "Daily consistency" },
              { icon: "⚡", label: "Earn XP", desc: "Level up fast" },
              { icon: "🏆", label: "Achievements", desc: "Unlock badges" },
              { icon: "👑", label: "Rank Up", desc: "Become Grandmaster" },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl border border-border bg-card/50 hover:bg-card transition-all"
              >
                <div className="text-4xl mb-3">{item.icon}</div>
                <div className="font-semibold">{item.label}</div>
                <div className="text-xs text-muted-foreground">{item.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-10 rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-card to-purple-500/10"
          >
            <h2 className="text-3xl font-bold mb-4">Ready to ace your exams?</h2>
            <p className="text-muted-foreground mb-8">Join thousands of students already using Exam Arena AI.</p>
            <Link href="/auth/signup">
              <Button size="xl" variant="gradient" className="group">
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Exam Arena AI</span>
          </div>
          <p className="text-xs text-muted-foreground">Powered by Pollinations AI</p>
        </div>
      </footer>
    </div>
  );
}

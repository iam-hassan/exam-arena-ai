"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, User, Sparkles, Target, BookOpen, Clock, ArrowRight } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";
import { generateCompanionAdviceAction, generateMCQsAction } from "@/actions/pollinations.actions";
import { getCompanionMemory } from "@/actions/ai-companion.actions";

interface Message {
  role: "assistant" | "user";
  content: string;
  actionItems?: string[];
  focusAreas?: string[];
}

export default function CompanionPage() {
  const { profile } = useProfile();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [memory, setMemory] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!profile) return;
    async function init() {
      const memRes = await getCompanionMemory(profile!.id);
      if (memRes.success && memRes.data) setMemory(memRes.data);

      const adviceRes = await generateCompanionAdviceAction(profile!.id);
      if (adviceRes.success && adviceRes.data) {
        setMessages([{
          role: "assistant",
          content: adviceRes.data.message,
          actionItems: adviceRes.data.actionItems,
          focusAreas: adviceRes.data.focusAreas,
        }]);
      }
    }
    init();
  }, [profile]);

  async function sendMessage() {
    if (!input.trim() || !profile) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      // Use Pollinations text generation for companion responses
      const { generateText } = await import("@/services/pollinations/text");
      const context = memory.slice(0, 10).map((m) => `${m.type}: ${JSON.stringify(m.content)}`).join("\n");
      const recentScores = messages.slice(-5).map((m) => `${m.role}: ${m.content.slice(0, 100)}`).join("\n");

      const response = await generateText(
        `You are a warm, encouraging AI study companion named "Exam Buddy". You know this student well.

Student Profile:
- Name: ${profile.name}
- Level: ${profile.level}, Rank: ${profile.user_rank}
- XP: ${profile.xp}, Streak: ${profile.streak} days

Recent memory/context:
${context || "No prior context"}

Recent conversation:
${recentScores}

Student asks: "${userMsg}"

Respond as a caring, knowledgeable study coach. Be specific and actionable. If they ask for practice, generate MCQs. If they ask about weak topics, reference their history. Keep responses conversational but helpful (under 300 words).`,
        { systemPrompt: "You are Exam Buddy, an AI study companion. Be warm, specific, and actionable." }
      );

      setMessages((prev) => [...prev, { role: "assistant", content: response }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "I'm having trouble connecting right now. Try again in a moment!" }]);
    }
    setLoading(false);
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-120px)]">
        {/* Header */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Bot className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold">AI Exam Companion</h1>
          </div>
          <p className="text-xs text-muted-foreground">Your personal AI study coach — remembers your progress and gives tailored advice</p>
        </div>

        {/* Chat */}
        <Card className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "")}>
                  {msg.role === "assistant" && (
                    <div className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={cn("max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                    msg.role === "user" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-secondary rounded-bl-md"
                  )}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.actionItems && msg.actionItems.length > 0 && (
                      <div className="mt-3 space-y-1">
                        <div className="text-xs font-semibold text-primary flex items-center gap-1"><Target className="w-3 h-3" />Action Items:</div>
                        {msg.actionItems.map((item, j) => (
                          <div key={j} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {msg.focusAreas && msg.focusAreas.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {msg.focusAreas.map((area, j) => (
                          <Badge key={j} variant="secondary" className="text-[10px]">{area}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="flex items-center justify-center w-9 h-9 rounded-full bg-secondary shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shrink-0">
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
        <div className="flex items-end gap-2 mt-3">
          <Textarea
            placeholder="Ask your AI companion anything... (e.g., 'What should I study today?')"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            className="min-h-[50px] max-h-[100px] resize-none"
          />
          <Button onClick={sendMessage} variant="glow" size="icon" disabled={!input.trim() || loading} className="h-[50px] w-[50px] shrink-0">
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}

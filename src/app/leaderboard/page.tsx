"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Medal, Crown, Star, Flame, TrendingUp } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRealtimeLeaderboard } from "@/hooks/use-realtime";
import { useProfile } from "@/hooks/use-profile";
import { cn, getInitials, getRankGradient, getRankColor, formatNumber } from "@/utils/cn";

const periods = [
  { value: "ALL_TIME", label: "All Time" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "WEEKLY", label: "Weekly" },
];

const medalEmojis = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const { profile } = useProfile();
  const [period, setPeriod] = useState("ALL_TIME");
  const { data: leaderboard, loading } = useRealtimeLeaderboard(period);

  const myRank = leaderboard.findIndex((l) => l.user_id === profile?.id) + 1;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <Trophy className="w-12 h-12 text-amber-400 mx-auto mb-3" />
          <h1 className="text-2xl font-bold">Leaderboard</h1>
          <p className="text-muted-foreground mt-1">Climb the ranks and compete with students worldwide.</p>
        </div>

        {/* My Rank Card */}
        {profile && (
          <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-purple-500/5">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${getRankGradient(profile.user_rank)}`}>
                <span className="text-xl font-bold text-white">{myRank || "—"}</span>
              </div>
              <div className="flex-1">
                <div className="font-semibold">{profile.name || "You"}</div>
                <div className="text-sm text-muted-foreground">{formatNumber(profile.xp)} XP • Level {profile.level}</div>
              </div>
              <Badge variant="xp" className="text-sm">{profile.user_rank.replace("_", " ")}</Badge>
            </CardContent>
          </Card>
        )}

        {/* Period Tabs */}
        <div className="flex justify-center">
          <Tabs value={period} onValueChange={setPeriod}>
            <TabsList>
              {periods.map((p) => (
                <TabsTrigger key={p.value} value={p.value}>{p.label}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Leaderboard List */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-12 text-center text-muted-foreground">Loading leaderboard...</div>
            ) : leaderboard.length === 0 ? (
              <div className="p-12 text-center">
                <Trophy className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No entries yet. Be the first!</p>
              </div>
            ) : (
              <div className="divide-y">
                {leaderboard.map((entry, i) => {
                  const user = entry.profiles;
                  const isMe = user?.id === profile?.id;
                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className={cn(
                        "flex items-center gap-4 px-5 py-3 transition-colors",
                        isMe && "bg-primary/5",
                        i < 3 && "bg-amber-500/5"
                      )}
                    >
                      <div className="w-8 text-center">
                        {i < 3 ? (
                          <span className="text-xl">{medalEmojis[i]}</span>
                        ) : (
                          <span className="text-sm font-bold text-muted-foreground">{i + 1}</span>
                        )}
                      </div>
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user?.avatar_url || undefined} />
                        <AvatarFallback className={`bg-gradient-to-br ${getRankGradient(user?.user_rank || "BEGINNER")} text-white text-xs`}>
                          {getInitials(user?.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{user?.name || "Anonymous"}</div>
                        <div className="text-xs text-muted-foreground">Level {entry.level}</div>
                      </div>
                      <Badge variant={i === 0 ? "xp" : "secondary"} className="shrink-0">
                        {formatNumber(entry.xp)} XP
                      </Badge>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

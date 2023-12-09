"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Lock } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";

export default function AchievementsPage() {
  const { profile } = useProfile();
  const [allAchievements, setAllAchievements] = useState<any[]>([]);
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const supabase = getSupabaseClient();
    async function load() {
      const [achRes, userAchRes] = await Promise.all([
        supabase.from("achievements").select("*").order("category"),
        supabase.from("user_achievements").select("achievement_id").eq("user_id", profile!.id),
      ]);
      setAllAchievements(achRes.data || []);
      setUnlocked(new Set(userAchRes.data?.map((ua: any) => ua.achievement_id) || []));
      setLoading(false);
    }
    load();
  }, [profile]);

  const categories = ["UPLOAD", "EXAM", "STREAK", "VIVA", "MULTIPLAYER", "SPECIAL"];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <Trophy className="w-12 h-12 text-amber-400 mx-auto mb-3" />
          <h1 className="text-2xl font-bold">Achievements</h1>
          <p className="text-muted-foreground mt-1">
            {unlocked.size} / {allAchievements.length} unlocked
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-muted-foreground">Loading...</div>
        ) : (
          categories.map((cat) => {
            const catAchievements = allAchievements.filter((a) => a.category === cat);
            if (catAchievements.length === 0) return null;
            return (
              <div key={cat}>
                <h2 className="text-lg font-bold mb-3 capitalize">
                  {cat.toLowerCase().replace(/_/g, " ")}s
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {catAchievements.map((ach) => {
                    const isUnlocked = unlocked.has(ach.id);
                    return (
                      <motion.div
                        key={ach.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <Card
                          className={cn(
                            "transition-all",
                            isUnlocked
                              ? "border-amber-500/30 bg-amber-500/5"
                              : "opacity-60"
                          )}
                        >
                          <CardContent className="p-4 flex items-center gap-3">
                            <div
                              className={cn(
                                "flex items-center justify-center w-12 h-12 rounded-xl text-2xl shrink-0",
                                isUnlocked
                                  ? "bg-amber-500/10"
                                  : "bg-secondary grayscale"
                              )}
                            >
                              {isUnlocked ? ach.icon : <Lock className="w-5 h-5 text-muted-foreground" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm">{ach.name}</div>
                              <div className="text-xs text-muted-foreground line-clamp-1">
                                {ach.description}
                              </div>
                              <div className="text-xs text-amber-400 mt-1">
                                +{ach.xp_reward} XP
                              </div>
                            </div>
                            {isUnlocked && (
                              <Badge variant="success" className="text-[10px] shrink-0">
                                ✓
                              </Badge>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </DashboardLayout>
  );
}

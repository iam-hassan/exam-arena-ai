"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, Check, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/utils/cn";

const typeColors: Record<string, string> = {
  ACHIEVEMENT: "bg-amber-500/10 text-amber-400",
  XP_GAIN: "bg-green-500/10 text-green-400",
  LEVEL_UP: "bg-purple-500/10 text-purple-400",
  MATCH_RESULT: "bg-blue-500/10 text-blue-400",
  STREAK: "bg-red-500/10 text-red-400",
  REMINDER: "bg-cyan-500/10 text-cyan-400",
  SYSTEM: "bg-gray-500/10 text-gray-400",
};

const typeEmojis: Record<string, string> = {
  ACHIEVEMENT: "🏆",
  XP_GAIN: "⚡",
  LEVEL_UP: "📈",
  MATCH_RESULT: "⚔️",
  STREAK: "🔥",
  REMINDER: "⏰",
  SYSTEM: "📢",
};

export default function NotificationsPage() {
  const { profile } = useProfile();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const supabase = getSupabaseClient();
    async function load() {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", profile!.id)
        .order("created_at", { ascending: false })
        .limit(50);
      setNotifications(data || []);
      setLoading(false);
    }
    load();
  }, [profile]);

  async function markRead(id: string) {
    const supabase = getSupabaseClient();
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  async function markAllRead() {
    if (!profile) return;
    const supabase = getSupabaseClient();
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", profile.id)
      .eq("read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Notifications</h1>
            <p className="text-muted-foreground mt-1">Stay updated on your progress and achievements.</p>
          </div>
          {notifications.some((n) => !n.read) && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <Check className="w-4 h-4 mr-1" /> Mark all read
            </Button>
          )}
        </div>

        {loading ? (
          <div className="p-12 text-center text-muted-foreground">Loading...</div>
        ) : notifications.length === 0 ? (
          <Card className="p-12 text-center">
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No notifications yet</h3>
            <p className="text-muted-foreground">
              Start studying to earn achievements and level up!
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card
                  className={cn(
                    "hover:border-primary/20 transition-all cursor-pointer",
                    !n.read && "border-primary/30 bg-primary/5"
                  )}
                  onClick={() => !n.read && markRead(n.id)}
                >
                  <CardContent className="p-4 flex items-start gap-3">
                    <div
                      className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-xl shrink-0",
                        typeColors[n.type] || typeColors.SYSTEM
                      )}
                    >
                      <span className="text-lg">
                        {typeEmojis[n.type] || "📢"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{n.title}</span>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                        {n.message}
                      </p>
                      <div className="text-xs text-muted-foreground/60 mt-1">
                        {new Date(n.created_at).toLocaleString()}
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="text-[10px] shrink-0 capitalize"
                    >
                      {n.type?.toLowerCase().replace(/_/g, " ")}
                    </Badge>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

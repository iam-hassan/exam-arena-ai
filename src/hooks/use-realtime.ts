"use client";

import { useEffect, useState, useCallback } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

export function useRealtimeLeaderboard(period: string = "ALL_TIME") {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseClient();

    async function fetchData() {
      const { data: lbData } = await supabase
        .from("leaderboards")
        .select("*, profiles!inner(id, name, avatar_url, user_rank)")
        .eq("period", period)
        .order("xp", { ascending: false })
        .limit(50);
      setData(lbData || []);
      setLoading(false);
    }

    fetchData();

    const channel = supabase
      .channel(`leaderboard-${period}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "leaderboards" }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [period]);

  return { data, loading };
}

export function useRealtimeMatch(matchId: string | null) {
  const [match, setMatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!matchId) { setLoading(false); return; }

    const supabase = getSupabaseClient();

    async function fetchData() {
      const { data } = await supabase
        .from("multiplayer_matches")
        .select("*, profiles!multiplayer_matches_player1_id_fkey(id, name, avatar_url), profiles!multiplayer_matches_player2_id_fkey(id, name, avatar_url)")
        .eq("id", matchId)
        .single();
      setMatch(data);
      setLoading(false);
    }

    fetchData();

    const channel = supabase
      .channel(`match-${matchId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "multiplayer_matches", filter: `id=eq.${matchId}` }, (payload: any) => {
        setMatch(payload.new);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [matchId]);

  return { match, loading };
}

export function useRealtimeNotifications(userId: string | null) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userId) return;

    const supabase = getSupabaseClient();

    async function fetchNotifications() {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20);
      setNotifications(data || []);
      setUnreadCount(data?.filter((n: any) => !n.read).length || 0);
    }

    fetchNotifications();

    const channel = supabase
      .channel(`notifications-${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` }, (payload: any) => {
        setNotifications((prev) => [payload.new, ...prev]);
        setUnreadCount((prev) => prev + 1);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return { notifications, unreadCount };
}

export function useRealtimeProfile(userId: string | null) {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (!userId) return;

    const supabase = getSupabaseClient();

    async function fetchProfile() {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      setProfile(data);
    }

    fetchProfile();

    const channel = supabase
      .channel(`profile-${userId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles", filter: `id=eq.${userId}` }, (payload: any) => {
        setProfile(payload.new);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return profile;
}

export function useChannel(
  channelName: string,
  onBroadcast: (event: string, payload: any) => void
): RealtimeChannel | null {
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    const ch = supabase.channel(channelName);

    ch.on("broadcast", { event: "*" }, ({ event, payload }: { event: string; payload: any }) => {
      onBroadcast(event, payload);
    });

    ch.subscribe();
    setChannel(ch);

    return () => {
      supabase.removeChannel(ch);
    };
  }, [channelName]);

  return channel;
}

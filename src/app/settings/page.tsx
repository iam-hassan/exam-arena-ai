"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Save, Camera, Shield, Bell, Palette, Moon, Sun, Monitor } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useProfile } from "@/hooks/use-profile";
import { updateProfile } from "@/actions/profile.actions";
import { useTheme } from "@/components/layout/theme-provider";
import { cn, getRankGradient, getRankColor } from "@/utils/cn";

export default function SettingsPage() {
  const { profile, refetch } = useProfile();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setBio(profile.bio || "");
    }
  }, [profile]);

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    await updateProfile(profile.id, { name, bio });
    await refetch();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your profile and preferences.</p>
        </div>

        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><User className="w-5 h-5" />Profile</CardTitle>
            <CardDescription>Your public profile information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <div className={`flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${getRankGradient(profile?.user_rank || "BEGINNER")}`}>
                <span className="text-2xl font-bold text-white">{(profile?.name || "U").charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <div className="font-semibold">{profile?.name}</div>
                <div className={`text-sm ${getRankColor(profile?.user_rank || "BEGINNER")}`}>{(profile?.user_rank || "BEGINNER").replace("_", " ")}</div>
                <Badge variant="xp" className="mt-1">Level {profile?.level}</Badge>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell us about yourself..." className="min-h-[80px]" />
            </div>
            <Button onClick={handleSave} variant="glow" loading={saving}>
              {saved ? "Saved!" : <><Save className="w-4 h-4 mr-2" />Save Changes</>}
            </Button>
          </CardContent>
        </Card>

        {/* Theme */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Palette className="w-5 h-5" />Appearance</CardTitle>
            <CardDescription>Customize the look of the app</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
                { value: "system", label: "System", icon: Monitor },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setTheme(option.value as any)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all",
                    theme === option.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/30"
                  )}
                >
                  <option.icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{option.label}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Account Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Account Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">{profile?.email}</span></div>
              <div><span className="text-muted-foreground">Role:</span> <span className="font-medium capitalize">{(profile?.role || "student").toLowerCase()}</span></div>
              <div><span className="text-muted-foreground">Joined:</span> <span className="font-medium">{profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : "—"}</span></div>
              <div><span className="text-muted-foreground">Total XP:</span> <span className="font-medium">{profile?.xp?.toLocaleString()}</span></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

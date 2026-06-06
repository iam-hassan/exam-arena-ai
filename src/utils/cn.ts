import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function xpToNextLevel(currentXp: number): { current: number; needed: number; progress: number } {
  const level = Math.floor(Math.sqrt(currentXp / 100));
  const currentLevelXp = level * level * 100;
  const nextLevelXp = (level + 1) * (level + 1) * 100;
  const progress = (currentXp - currentLevelXp) / (nextLevelXp - currentLevelXp);
  return {
    current: currentXp - currentLevelXp,
    needed: nextLevelXp - currentLevelXp,
    progress: Math.min(progress, 1),
  };
}

export function getRankFromXp(xp: number): string {
  if (xp >= 100000) return "GRANDMASTER";
  if (xp >= 50000) return "LEGEND";
  if (xp >= 20000) return "MASTER";
  if (xp >= 8000) return "EXPERT";
  if (xp >= 2000) return "SCHOLAR";
  return "BEGINNER";
}

export function getLevelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

export function getRankColor(rank: string): string {
  const colors: Record<string, string> = {
    BEGINNER: "text-gray-400",
    SCHOLAR: "text-green-400",
    EXPERT: "text-blue-400",
    MASTER: "text-purple-400",
    LEGEND: "text-amber-400",
    GRANDMASTER: "text-red-400",
  };
  return colors[rank] || "text-gray-400";
}

export function getRankGradient(rank: string): string {
  const gradients: Record<string, string> = {
    BEGINNER: "from-gray-500 to-gray-600",
    SCHOLAR: "from-green-500 to-emerald-600",
    EXPERT: "from-blue-500 to-cyan-600",
    MASTER: "from-purple-500 to-violet-600",
    LEGEND: "from-amber-500 to-orange-600",
    GRANDMASTER: "from-red-500 to-pink-600",
  };
  return gradients[rank] || "from-gray-500 to-gray-600";
}

export function getDifficultyColor(difficulty: string): string {
  const colors: Record<string, string> = {
    EASY: "text-green-400 bg-green-400/10",
    MEDIUM: "text-yellow-400 bg-yellow-400/10",
    HARD: "text-orange-400 bg-orange-400/10",
    EXPERT: "text-red-400 bg-red-400/10",
  };
  return colors[difficulty] || "text-gray-400 bg-gray-400/10";
}

export function getFileTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    PDF: "📄",
    DOCX: "📝",
    PPTX: "📊",
    TXT: "📃",
  };
  return icons[type] || "📁";
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

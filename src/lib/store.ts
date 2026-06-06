"use client";

import { create } from "zustand";

interface AppState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  activeSubject: string | null;
  setActiveSubject: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  theme: "dark",
  setTheme: (theme) => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
    set({ theme });
  },
  activeSubject: null,
  setActiveSubject: (id) => set({ activeSubject: id }),
}));

interface VivaState {
  isRecording: boolean;
  isSpeaking: boolean;
  currentQuestion: string | null;
  sessionId: string | null;
  setIsRecording: (v: boolean) => void;
  setIsSpeaking: (v: boolean) => void;
  setCurrentQuestion: (q: string | null) => void;
  setSessionId: (id: string | null) => void;
}

export const useVivaStore = create<VivaState>((set) => ({
  isRecording: false,
  isSpeaking: false,
  currentQuestion: null,
  sessionId: null,
  setIsRecording: (v) => set({ isRecording: v }),
  setIsSpeaking: (v) => set({ isSpeaking: v }),
  setCurrentQuestion: (q) => set({ currentQuestion: q }),
  setSessionId: (id) => set({ sessionId: id }),
}));

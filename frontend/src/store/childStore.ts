import { create } from "zustand";
import type { ChildProfile, Session, Lesson, AdaptiveRecommendation, ChildInsight } from "@/types";

interface ChildState {
  profiles: ChildProfile[];
  currentSession: Session | null;
  todayLesson: Lesson | null;
  recommendation: AdaptiveRecommendation | null;
  insight: ChildInsight | null;
  sessionHistory: Session[];

  setProfiles: (profiles: ChildProfile[]) => void;
  addProfile: (profile: ChildProfile) => void;
  updateProfile: (id: string, updates: Partial<ChildProfile>) => void;
  setCurrentSession: (session: Session | null) => void;
  setTodayLesson: (lesson: Lesson) => void;
  setRecommendation: (rec: AdaptiveRecommendation) => void;
  setInsight: (insight: ChildInsight) => void;
  addXp: (childId: string, xp: number) => void;
}

export const useChildStore = create<ChildState>((set) => ({
  profiles: [],
  currentSession: null,
  todayLesson: null,
  recommendation: null,
  insight: null,
  sessionHistory: [],

  setProfiles: (profiles) => set({ profiles }),
  addProfile: (profile) => set((s) => ({ profiles: [...s.profiles, profile] })),
  updateProfile: (id, updates) =>
    set((s) => ({
      profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  setCurrentSession: (session) => set({ currentSession: session }),
  setTodayLesson: (lesson) => set({ todayLesson: lesson }),
  setRecommendation: (recommendation) => set({ recommendation }),
  setInsight: (insight) => set({ insight }),
  addXp: (childId, xp) =>
    set((s) => ({
      profiles: s.profiles.map((p) => {
        if (p.id !== childId) return p;
        const newXp = p.xp + xp;
        const newLevel = Math.floor(newXp / 200) + 1;
        return { ...p, xp: newXp, level: newLevel };
      }),
    })),
}));

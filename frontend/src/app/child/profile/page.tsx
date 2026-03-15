"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Settings, LogOut, Star, Flame, Zap, Trophy, Clock, BarChart2 } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Avatar } from "@/components/shared/AvatarPicker";
import { XpBar } from "@/components/shared/XpBar";
import { SkillTree } from "@/components/shared/SkillTree";
import type { SkillNode } from "@/types";

const MOCK_SKILLS: SkillNode[] = [
  { id: "s1", subject: "mathematiques", name: "Opérations de base", description: "Addition et soustraction", masteryLevel: 95, unlocked: true, prerequisites: [], children: ["s2"], color: "#9b59b6", icon: "➕" },
  { id: "s2", subject: "mathematiques", name: "Multiplication", description: "Tables de multiplication", masteryLevel: 80, unlocked: true, prerequisites: ["s1"], children: ["s3"], color: "#8e44ad", icon: "✖️" },
  { id: "s3", subject: "mathematiques", name: "Fractions", description: "Fractions simples", masteryLevel: 45, unlocked: true, prerequisites: ["s2"], children: [], color: "#6c3483", icon: "½" },
  { id: "s4", subject: "francais", name: "Lecture", description: "Compréhension de textes", masteryLevel: 90, unlocked: true, prerequisites: [], children: ["s5"], color: "#e91e63", icon: "📖" },
  { id: "s5", subject: "francais", name: "Grammaire", description: "Structure des phrases", masteryLevel: 70, unlocked: true, prerequisites: ["s4"], children: [], color: "#c2185b", icon: "📝" },
  { id: "s6", subject: "anglais", name: "Vocabulaire", description: "Les mots essentiels", masteryLevel: 85, unlocked: true, prerequisites: [], children: [], color: "#ff9800", icon: "🇬🇧" },
  { id: "s7", subject: "logique", name: "Raisonnement", description: "Déduction et logique", masteryLevel: 0, unlocked: false, prerequisites: [], children: [], color: "#ff5722", icon: "🧩" },
];

export default function ChildProfilePage() {
  const router = useRouter();
  const { logout } = useAuthStore();

  const child = {
    name: "Lucas", avatar: "🦁", age: 9, gradeLevel: "CE2",
    xp: 420, level: 3, streakDays: 7,
    totalSessions: 24, totalTimeMinutes: 380,
    badges: [
      { id: "b1", name: "Premier pas", icon: "🌟", description: "Première leçon", color: "#ffd700", category: "progress" as const },
      { id: "b2", name: "Semaine parfaite", icon: "🔥", description: "7 jours de suite", color: "#ff4500", category: "streak" as const },
      { id: "b3", name: "Génie des maths", icon: "🧮", description: "Score parfait", color: "#9b59b6", category: "mastery" as const },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
          <Link href="/child/dashboard" className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-all">
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <h1 className="font-black text-gray-900 text-lg">Mon Profil</h1>
          <button onClick={() => { logout(); router.push("/"); }}
            className="w-9 h-9 bg-red-50 hover:bg-red-100 rounded-xl flex items-center justify-center transition-all">
            <LogOut className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 py-8 space-y-7 page-enter">
        {/* Profile card */}
        <div className="bg-white rounded-3xl p-7 shadow-sm border border-gray-100 text-center">
          <Avatar avatar={child.avatar} size={80} />
          <h2 className="text-2xl font-black text-gray-900 mt-4 mb-1">{child.name}</h2>
          <p className="text-gray-500 font-semibold">{child.gradeLevel} · {child.age} ans</p>
          <div className="mt-5 max-w-xs mx-auto">
            <XpBar xp={child.xp} level={child.level} />
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: <Flame className="w-5 h-5 text-orange-500" />, value: child.streakDays, label: "Jours de suite", bg: "bg-orange-50" },
            { icon: <BarChart2 className="w-5 h-5 text-blue-500" />, value: child.totalSessions, label: "Sessions", bg: "bg-blue-50" },
            { icon: <Clock className="w-5 h-5 text-purple-500" />, value: `${Math.floor(child.totalTimeMinutes / 60)}h`, label: "Temps total", bg: "bg-purple-50" },
            { icon: <Zap className="w-5 h-5 text-yellow-500" />, value: `${child.xp} XP`, label: "Points", bg: "bg-yellow-50" },
          ].map((s, i) => (
            <div key={i} className={`${s.bg} rounded-2xl p-4 text-center border border-white`}>
              <div className="flex justify-center mb-2">{s.icon}</div>
              <p className="text-xl font-black text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 font-semibold">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Badges */}
        <div className="bg-white rounded-3xl p-7 shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-900 text-xl mb-5 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" /> Mes badges ({child.badges.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {child.badges.map((b) => (
              <div key={b.id} className="flex flex-col items-center p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all">
                <div className="text-4xl mb-2">{b.icon}</div>
                <p className="font-black text-gray-900 text-sm text-center">{b.name}</p>
                <p className="text-xs text-gray-500 text-center mt-1">{b.description}</p>
              </div>
            ))}
            {[...Array(3)].map((_, i) => (
              <div key={`locked-${i}`} className="flex flex-col items-center p-4 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 opacity-50">
                <div className="text-4xl mb-2">🔒</div>
                <p className="font-bold text-gray-400 text-sm text-center">À débloquer</p>
              </div>
            ))}
          </div>
        </div>

        {/* Skill tree */}
        <div className="bg-white rounded-3xl p-7 shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-900 text-xl mb-5 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" /> Mes compétences
          </h3>
          <SkillTree skills={MOCK_SKILLS} readOnly />
        </div>
      </main>
    </div>
  );
}

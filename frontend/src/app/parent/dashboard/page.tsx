"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { Avatar } from "@/components/shared/AvatarPicker";
import { XpBar } from "@/components/shared/XpBar";
import { SkillTree } from "@/components/shared/SkillTree";
import { SubjectBadge } from "@/components/shared/SubjectBadge";
import type { ChildProfile, SkillNode } from "@/types";
import {
  Users, Plus, Flame, Trophy, Clock, TrendingUp, BookOpen,
  Star, Settings, LogOut, BarChart2, Brain, Sparkles, ChevronRight, Target,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from "recharts";

// ── Mock data ─────────────────────────────────────────────────────────────────
const MOCK_CHILDREN: ChildProfile[] = [
  {
    id: "child-1",
    parentId: "parent-1",
    name: "Lucas",
    avatar: "🦁",
    age: 9,
    gradeLevel: "CE2",
    ageGroup: "primaire",
    xp: 420,
    level: 3,
    streakDays: 7,
    lastActive: new Date().toISOString(),
    totalSessions: 24,
    totalTimeMinutes: 380,
    badges: [
      { id: "b1", name: "Premier pas", description: "", icon: "🌟", color: "#ffd700", category: "progress", earnedAt: "" },
      { id: "b2", name: "Semaine parfaite", description: "", icon: "🔥", color: "#ff4500", category: "streak", earnedAt: "" },
    ],
    skills: [],
  },
  {
    id: "child-2",
    parentId: "parent-1",
    name: "Chloé",
    avatar: "🦋",
    age: 13,
    gradeLevel: "5eme",
    ageGroup: "college",
    xp: 1240,
    level: 7,
    streakDays: 3,
    lastActive: new Date(Date.now() - 86400000).toISOString(),
    totalSessions: 56,
    totalTimeMinutes: 1120,
    badges: [
      { id: "b3", name: "Génie des maths", description: "", icon: "🧮", color: "#9b59b6", category: "mastery", earnedAt: "" },
      { id: "b4", name: "Lectrice", description: "", icon: "📚", color: "#27ae60", category: "mastery", earnedAt: "" },
      { id: "b5", name: "10 jours", description: "", icon: "⚡", color: "#e74c3c", category: "streak", earnedAt: "" },
    ],
    skills: [],
  },
];

const MOCK_SKILLS: SkillNode[] = [
  { id: "s1", subject: "mathematiques", name: "Addition & Soustraction", description: "Opérations de base", masteryLevel: 95, unlocked: true, prerequisites: [], children: ["s2"], color: "#9b59b6", icon: "➕" },
  { id: "s2", subject: "mathematiques", name: "Multiplication", description: "Tables et opérations", masteryLevel: 80, unlocked: true, prerequisites: ["s1"], children: ["s3"], color: "#8e44ad", icon: "✖️" },
  { id: "s3", subject: "mathematiques", name: "Division", description: "Partage et quotients", masteryLevel: 65, unlocked: true, prerequisites: ["s2"], children: ["s4"], color: "#7d3c98", icon: "➗" },
  { id: "s4", subject: "mathematiques", name: "Fractions", description: "Fractions simples", masteryLevel: 45, unlocked: true, prerequisites: ["s3"], children: [], color: "#6c3483", icon: "½" },
  { id: "s5", subject: "francais", name: "Lecture", description: "Compréhension de textes", masteryLevel: 90, unlocked: true, prerequisites: [], children: ["s6"], color: "#e91e63", icon: "📖" },
  { id: "s6", subject: "francais", name: "Grammaire", description: "Règles grammaticales", masteryLevel: 70, unlocked: true, prerequisites: ["s5"], children: ["s7"], color: "#c2185b", icon: "📝" },
  { id: "s7", subject: "francais", name: "Conjugaison", description: "Temps et modes verbaux", masteryLevel: 55, unlocked: true, prerequisites: ["s6"], children: [], color: "#ad1457", icon: "⏰" },
  { id: "s8", subject: "sciences", name: "Le vivant", description: "Les êtres vivants", masteryLevel: 75, unlocked: true, prerequisites: [], children: ["s9"], color: "#00bcd4", icon: "🌿" },
  { id: "s9", subject: "sciences", name: "L'eau et la matière", description: "États et transformations", masteryLevel: 40, unlocked: true, prerequisites: ["s8"], children: [], color: "#0097a7", icon: "💧" },
  { id: "s10", subject: "anglais", name: "Vocabulaire de base", description: "Les mots essentiels", masteryLevel: 85, unlocked: true, prerequisites: [], children: ["s11"], color: "#ff9800", icon: "🇬🇧" },
  { id: "s11", subject: "anglais", name: "Phrases simples", description: "Construction de phrases", masteryLevel: 50, unlocked: true, prerequisites: ["s10"], children: [], color: "#f57c00", icon: "💬" },
  { id: "s12", subject: "logique", name: "Raisonnement", description: "Déduction et logique", masteryLevel: 30, unlocked: false, prerequisites: [], children: [], color: "#ff5722", icon: "🧩" },
];

const SESSION_HISTORY = [
  { day: "Lun", sessions: 2, score: 78 },
  { day: "Mar", sessions: 1, score: 85 },
  { day: "Mer", sessions: 3, score: 92 },
  { day: "Jeu", sessions: 2, score: 70 },
  { day: "Ven", sessions: 1, score: 88 },
  { day: "Sam", sessions: 0, score: 0 },
  { day: "Dim", sessions: 2, score: 95 },
];

const RADAR_DATA = [
  { subject: "Maths", A: 75 },
  { subject: "Français", A: 72 },
  { subject: "Sciences", A: 58 },
  { subject: "Anglais", A: 68 },
  { subject: "Histoire", A: 50 },
  { subject: "Logique", A: 35 },
];

const AI_TIPS = [
  { icon: "🧮", tip: "Lucas montre une excellente progression en maths. Envisagez des jeux de multiplication pour renforcer ses acquis.", category: "Mathématiques" },
  { icon: "📚", tip: "Encouragez la lecture en famille le soir — 15 min par jour renforcent la compréhension écrite.", category: "Français" },
  { icon: "🧩", tip: "La logique est un domaine non commencé. Des jeux comme les Lego ou les puzzles aident beaucoup !", category: "Logique" },
];

type Tab = "overview" | "skills" | "history" | "insights";

export default function ParentDashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [selectedChild, setSelectedChild] = useState<ChildProfile>(MOCK_CHILDREN[0]);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [showAddChild, setShowAddChild] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const daysAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return "Hier";
    return `Il y a ${days} jours`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* ── Sidebar (Desktop) ── */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 lg:flex lg:flex-col bg-white border-r border-gray-200 shadow-sm z-30">
        {/* Logo */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black text-gray-900">EduAdaptive</span>
          </div>
        </div>

        {/* Parent info */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center text-2xl">
              👨‍👩‍👧
            </div>
            <div>
              <p className="font-black text-gray-900">{user?.name ?? "Parent"}</p>
              <p className="text-sm text-gray-500">Compte famille</p>
            </div>
          </div>
        </div>

        {/* Children list */}
        <div className="p-4 flex-1 overflow-y-auto">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest px-2 mb-3">Mes enfants</p>
          <div className="space-y-2">
            {MOCK_CHILDREN.map((child) => (
              <button key={child.id} onClick={() => setSelectedChild(child)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left ${
                  selectedChild.id === child.id ? "bg-indigo-50 border-2 border-indigo-200" : "hover:bg-gray-50 border-2 border-transparent"
                }`}>
                <Avatar avatar={child.avatar} size={40} />
                <div className="flex-1 min-w-0">
                  <p className="font-black text-gray-900 text-sm">{child.name}</p>
                  <p className="text-xs text-gray-500">{child.gradeLevel} · Niv. {child.level}</p>
                </div>
                {child.streakDays >= 5 && <Flame className="w-4 h-4 text-orange-500 shrink-0" />}
              </button>
            ))}
          </div>

          <button onClick={() => setShowAddChild(true)}
            className="mt-3 w-full flex items-center gap-2 p-3 rounded-2xl border-2 border-dashed border-gray-300 hover:border-indigo-300 hover:bg-indigo-50 transition-all text-gray-500 hover:text-indigo-600 font-bold text-sm">
            <Plus className="w-4 h-4" /> Ajouter un enfant
          </button>
        </div>

        {/* Bottom nav */}
        <div className="p-4 border-t border-gray-100 space-y-1">
          <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 text-gray-600 font-semibold text-sm transition-all">
            <Settings className="w-4 h-4" /> Paramètres
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 text-gray-500 hover:text-red-600 font-semibold text-sm transition-all">
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="lg:pl-72">
        {/* Mobile header */}
        <header className="lg:hidden bg-white border-b border-gray-200 px-5 py-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span className="font-black text-gray-900">EduAdaptive</span>
            </div>
            <button onClick={handleLogout} className="text-sm text-gray-500 font-semibold">Déco.</button>
          </div>
        </header>

        <main className="p-6 max-w-6xl mx-auto space-y-7 page-enter">
          {/* ── Selected child hero ── */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-7 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <Avatar avatar={selectedChild.avatar} size={72} />
              <div className="flex-1">
                <h1 className="text-3xl font-black mb-1">{selectedChild.name}</h1>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="bg-white/20 rounded-xl px-3 py-1.5 text-sm font-bold">
                    📚 {selectedChild.gradeLevel}
                  </span>
                  <span className="bg-white/20 rounded-xl px-3 py-1.5 text-sm font-bold">
                    🎂 {selectedChild.age} ans
                  </span>
                  <span className="bg-white/20 rounded-xl px-3 py-1.5 text-sm font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-300" /> {selectedChild.streakDays} jours de suite
                  </span>
                </div>
                <XpBar xp={selectedChild.xp} level={selectedChild.level} />
              </div>
              <div className="text-right">
                <p className="text-white/70 text-sm">Dernière connexion</p>
                <p className="font-bold text-lg">{daysAgo(selectedChild.lastActive)}</p>
              </div>
            </div>
          </div>

          {/* ── Quick stats ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Sessions totales", value: selectedChild.totalSessions, icon: <BookOpen className="w-5 h-5" />, color: "from-blue-500 to-cyan-600", sub: "sessions" },
              { label: "Temps d'apprentissage", value: `${Math.floor(selectedChild.totalTimeMinutes / 60)}h${selectedChild.totalTimeMinutes % 60}m`, icon: <Clock className="w-5 h-5" />, color: "from-violet-500 to-purple-600", sub: "au total" },
              { label: "Badges obtenus", value: selectedChild.badges.length, icon: <Trophy className="w-5 h-5" />, color: "from-yellow-500 to-orange-600", sub: "badges" },
              { label: "XP totaux", value: selectedChild.xp, icon: <Star className="w-5 h-5" />, color: "from-pink-500 to-rose-600", sub: "points" },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white mb-3 shadow-md`}>
                  {stat.icon}
                </div>
                <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500 font-semibold">{stat.sub}</p>
              </div>
            ))}
          </div>

          {/* ── Tabs ── */}
          <div className="flex gap-2 bg-white rounded-2xl p-1.5 shadow-sm border border-gray-100 w-fit">
            {([
              { id: "overview", label: "Vue d'ensemble", icon: <BarChart2 className="w-4 h-4" /> },
              { id: "skills", label: "Compétences", icon: <Target className="w-4 h-4" /> },
              { id: "history", label: "Historique", icon: <TrendingUp className="w-4 h-4" /> },
              { id: "insights", label: "Conseils IA", icon: <Brain className="w-4 h-4" /> },
            ] as const).map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                  activeTab === tab.id ? "bg-indigo-600 text-white shadow-md" : "text-gray-600 hover:bg-gray-50"
                }`}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* ── Overview Tab ── */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 page-enter">
              {/* Weekly sessions */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-black text-gray-900 mb-5 flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-indigo-600" /> Sessions de la semaine
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={SESSION_HISTORY}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
                    <Bar dataKey="sessions" fill="#6366f1" radius={[6, 6, 0, 0]} name="Sessions" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Score evolution */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-black text-gray-900 mb-5 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" /> Évolution des scores
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={SESSION_HISTORY}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
                    <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={3} dot={{ fill: "#10b981", strokeWidth: 2, r: 5 }} name="Score %" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Radar */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-black text-gray-900 mb-5 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" /> Profil de compétences
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={RADAR_DATA}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fontWeight: 700 }} />
                    <Radar name="Maîtrise" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Badges */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-black text-gray-900 mb-5 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" /> Badges récents
                </h3>
                <div className="space-y-3">
                  {selectedChild.badges.map((b) => (
                    <div key={b.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="text-3xl">{b.icon}</div>
                      <div>
                        <p className="font-black text-gray-900 text-sm">{b.name}</p>
                        <p className="text-xs text-gray-500">{b.description || "Badge spécial"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Skills Tab ── */}
          {activeTab === "skills" && (
            <div className="bg-white rounded-3xl p-7 shadow-sm border border-gray-100 page-enter">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
                  <Target className="w-6 h-6 text-indigo-600" /> Arbre de compétences de {selectedChild.name}
                </h3>
                <div className="flex gap-2 text-xs font-bold">
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-500" /> Maîtrisé (≥80%)</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-yellow-400" /> Avancé</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-blue-400" /> En cours</span>
                </div>
              </div>
              <SkillTree skills={MOCK_SKILLS} readOnly />
            </div>
          )}

          {/* ── History Tab ── */}
          {activeTab === "history" && (
            <div className="bg-white rounded-3xl p-7 shadow-sm border border-gray-100 page-enter">
              <h3 className="font-black text-xl text-gray-900 mb-6">Historique des sessions</h3>
              <div className="space-y-3">
                {[
                  { date: "Aujourd'hui", subject: "mathematiques", title: "Les fractions", score: 80, duration: 15, xp: 40 },
                  { date: "Hier", subject: "francais", title: "La phrase : sujet, verbe, complément", score: 90, duration: 12, xp: 54 },
                  { date: "Il y a 2 jours", subject: "sciences", title: "Les animaux et leur milieu", score: 75, duration: 18, xp: 41 },
                  { date: "Il y a 3 jours", subject: "anglais", title: "My Family", score: 95, duration: 10, xp: 38 },
                  { date: "Il y a 4 jours", subject: "mathematiques", title: "La multiplication", score: 88, duration: 20, xp: 53 },
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all">
                    <div className="w-2 h-12 rounded-full bg-gradient-to-b from-indigo-500 to-purple-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <SubjectBadge subject={s.subject as never} size="sm" />
                        <span className="text-xs text-gray-400">{s.date}</span>
                      </div>
                      <p className="font-bold text-gray-900 text-sm truncate">{s.title}</p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <p className="font-black text-gray-900">{s.score}%</p>
                        <p className="text-xs text-gray-400">{s.duration} min</p>
                      </div>
                      <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-2.5 py-1.5 text-center">
                        <p className="text-xs font-black text-yellow-700">+{s.xp}</p>
                        <p className="text-[10px] text-yellow-600">XP</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Insights Tab ── */}
          {activeTab === "insights" && (
            <div className="space-y-5 page-enter">
              <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-3xl p-7 text-white">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">🤖</div>
                  <div>
                    <h3 className="text-xl font-black">Analyse IA de {selectedChild.name}</h3>
                    <p className="text-white/70 text-sm">Générée aujourd'hui · Basée sur {selectedChild.totalSessions} sessions</p>
                  </div>
                </div>
                <p className="text-white/90 leading-relaxed">
                  {selectedChild.name} progresse très bien en mathématiques et en français. Son engagement est régulier avec {selectedChild.streakDays} jours consécutifs.
                  La logique et les sciences sont des domaines à renforcer. Ses scores moyens sont en progression constante (+12% ce mois).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {AI_TIPS.map((tip, i) => (
                  <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                    <div className="text-3xl mb-3">{tip.icon}</div>
                    <div className="text-xs font-bold text-indigo-600 mb-2 uppercase tracking-wide">{tip.category}</div>
                    <p className="text-gray-700 font-medium leading-relaxed text-sm">{tip.tip}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-3xl p-7 shadow-sm border border-gray-100">
                <h3 className="font-black text-gray-900 mb-5 flex items-center gap-2">
                  <ChevronRight className="w-5 h-5 text-indigo-600" /> Prochaines étapes recommandées
                </h3>
                <div className="space-y-3">
                  {[
                    { emoji: "🎯", text: "Réviser les fractions avec 3 sessions supplémentaires cette semaine", priority: "Haute" },
                    { emoji: "🧩", text: "Introduire un premier exercice de logique (niveau très facile)", priority: "Moyenne" },
                    { emoji: "🔬", text: "Explorer les sciences avec un projet pratique sur l'eau", priority: "Moyenne" },
                    { emoji: "📖", text: "Lire 10 minutes par soir pour renforcer le vocabulaire", priority: "Faible" },
                  ].map((r, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 bg-gray-50 rounded-2xl">
                      <span className="text-2xl">{r.emoji}</span>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 text-sm">{r.text}</p>
                      </div>
                      <span className={`text-xs font-black px-2.5 py-1 rounded-full shrink-0 ${
                        r.priority === "Haute" ? "bg-red-100 text-red-700" :
                        r.priority === "Moyenne" ? "bg-yellow-100 text-yellow-700" :
                        "bg-green-100 text-green-700"
                      }`}>{r.priority}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── Add Child Modal ── */}
      {showAddChild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAddChild(false)} />
          <div className="relative z-10 bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full bounce-in">
            <h3 className="text-2xl font-black mb-6 text-gray-900">Ajouter un enfant</h3>
            <div className="space-y-4">
              <input placeholder="Prénom de l'enfant" className="w-full px-4 py-3 border-2 border-gray-200 focus:border-indigo-400 rounded-xl outline-none font-medium" />
              <input type="number" placeholder="Âge" min={3} max={18} className="w-full px-4 py-3 border-2 border-gray-200 focus:border-indigo-400 rounded-xl outline-none font-medium" />
              <select className="w-full px-4 py-3 border-2 border-gray-200 focus:border-indigo-400 rounded-xl outline-none font-medium text-gray-700">
                <option value="">Niveau scolaire</option>
                {["PS","MS","GS","CP","CE1","CE2","CM1","CM2","6eme","5eme","4eme","3eme","2nde","1ere","Terminale"].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAddChild(false)} className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-all">
                Annuler
              </button>
              <button onClick={() => setShowAddChild(false)} className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-black hover:opacity-90 transition-all">
                Ajouter ✨
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

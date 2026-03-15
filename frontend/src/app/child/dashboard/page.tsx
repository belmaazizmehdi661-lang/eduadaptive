"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useChildStore } from "@/store/childStore";
import { lessonsApi, progressApi, adaptiveApi } from "@/lib/api";
import { XpBar } from "@/components/shared/XpBar";
import { Avatar } from "@/components/shared/AvatarPicker";
import { SubjectBadge } from "@/components/shared/SubjectBadge";
import { RewardModal } from "@/components/shared/RewardModal";
import type { Lesson, Reward } from "@/types";
import { Flame, Trophy, Star, Play, Zap, BookOpen, Target, Award } from "lucide-react";

// Mock data for demo when API isn't running
const MOCK_CHILD = {
  id: "child-1",
  name: "Lucas",
  avatar: "🦁",
  age: 9,
  gradeLevel: "CE2" as const,
  ageGroup: "primaire" as const,
  xp: 420,
  level: 3,
  streakDays: 7,
  lastActive: new Date().toISOString(),
  totalSessions: 24,
  totalTimeMinutes: 380,
  parentId: "parent-1",
  badges: [
    { id: "b1", name: "Premier pas", description: "Première leçon complétée", icon: "🌟", color: "#ffd700", category: "progress" as const, earnedAt: new Date().toISOString() },
    { id: "b2", name: "Semaine parfaite", description: "7 jours consécutifs", icon: "🔥", color: "#ff4500", category: "streak" as const, earnedAt: new Date().toISOString() },
    { id: "b3", name: "Génie des maths", description: "Score parfait en maths", icon: "🧮", color: "#9b59b6", category: "mastery" as const, earnedAt: new Date().toISOString() },
  ],
  skills: [],
};

const MOCK_LESSONS: Lesson[] = [
  {
    id: "l1", title: "Les fractions — c'est quoi ?", subject: "mathematiques",
    gradeLevel: ["CE2"], ageGroup: "primaire", duration: 15,
    thumbnail: "", description: "Découvre les fractions à travers des pizzas et des gâteaux !",
    objectives: ["Comprendre qu'une fraction représente une partie d'un tout"],
    difficulty: "facile", xpReward: 50, activities: [],
    videoUrl: "https://www.youtube.com/embed/Ygdm5DSZV80",
  },
  {
    id: "l2", title: "La phrase : sujet, verbe, complément", subject: "francais",
    gradeLevel: ["CE2"], ageGroup: "primaire", duration: 12,
    thumbnail: "", description: "Apprends à identifier les éléments d'une phrase !",
    objectives: ["Identifier le sujet et le verbe dans une phrase"],
    difficulty: "moyen", xpReward: 60, activities: [],
  },
  {
    id: "l3", title: "Les animaux et leur milieu de vie", subject: "sciences",
    gradeLevel: ["CE2"], ageGroup: "primaire", duration: 18,
    thumbnail: "", description: "Explore les différents habitats des animaux sauvages.",
    objectives: ["Reconnaître les milieux de vie adaptés à chaque animal"],
    difficulty: "facile", xpReward: 55, activities: [],
  },
  {
    id: "l4", title: "My Family — Ma famille en anglais", subject: "anglais",
    gradeLevel: ["CE2"], ageGroup: "primaire", duration: 10,
    thumbnail: "", description: "Apprends à présenter ta famille en anglais !",
    objectives: ["Nommer les membres de la famille en anglais"],
    difficulty: "tres_facile", xpReward: 40, activities: [],
  },
];

const SUBJECT_GRADIENT: Record<string, string> = {
  mathematiques: "from-purple-500 to-indigo-600",
  francais: "from-pink-500 to-rose-600",
  sciences: "from-cyan-500 to-blue-600",
  anglais: "from-amber-500 to-orange-600",
  histoire_geo: "from-green-500 to-teal-600",
  eveil: "from-violet-500 to-purple-600",
  logique: "from-orange-500 to-red-600",
  arts: "from-yellow-500 to-amber-600",
};

export default function ChildDashboardPage() {
  const router = useRouter();
  const { user, activeChild } = useAuthStore();
  const { setTodayLesson } = useChildStore();
  const [child] = useState(MOCK_CHILD);
  const [lessons] = useState(MOCK_LESSONS);
  const [reward, setReward] = useState<Reward | null>(null);
  const [timeOfDay, setTimeOfDay] = useState("");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setTimeOfDay("Bonjour");
    else if (hour < 18) setTimeOfDay("Bon après-midi");
    else setTimeOfDay("Bonsoir");
  }, []);

  const startLesson = (lesson: Lesson) => {
    setTodayLesson(lesson);
    router.push(`/child/lesson/${lesson.id}`);
  };

  const DIFFICULTY_LABEL: Record<string, string> = {
    tres_facile: "Très facile", facile: "Facile", moyen: "Moyen", difficile: "Difficile", tres_difficile: "Très difficile",
  };

  const DIFFICULTY_COLOR: Record<string, string> = {
    tres_facile: "bg-emerald-100 text-emerald-700",
    facile: "bg-green-100 text-green-700",
    moyen: "bg-yellow-100 text-yellow-700",
    difficile: "bg-orange-100 text-orange-700",
    tres_difficile: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <RewardModal reward={reward} onClose={() => setReward(null)} />

      {/* ── Header ── */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar avatar={child.avatar} size={44} />
            <div>
              <p className="text-xs text-gray-500 font-semibold">{timeOfDay} 👋</p>
              <h2 className="font-black text-lg text-gray-900">{child.name}</h2>
            </div>
          </div>

          <div className="hidden sm:block flex-1 mx-8 max-w-xs">
            <XpBar xp={child.xp} level={child.level} />
          </div>

          <div className="flex items-center gap-3">
            {/* Streak */}
            <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-200 rounded-xl px-3 py-2">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-black text-orange-700">{child.streakDays}</span>
            </div>
            {/* Trophy */}
            <div className="flex items-center gap-1.5 bg-yellow-50 border border-yellow-200 rounded-xl px-3 py-2">
              <Trophy className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-black text-yellow-700">{child.badges.length}</span>
            </div>
            <Link href="/child/profile" className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-all">
              <Star className="w-4 h-4 text-gray-500" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8 space-y-8 page-enter">
        {/* ── Welcome Hero ── */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-7 text-white relative overflow-hidden">
          <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[80px] opacity-20 select-none pointer-events-none">
            🚀
          </div>
          <div className="relative z-10">
            <p className="text-lg font-semibold text-white/80 mb-1">Prêt(e) pour l'aventure ?</p>
            <h1 className="text-3xl font-black mb-4">
              C'est parti, {child.name} ! 🌟
            </h1>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 bg-white/20 rounded-xl px-4 py-2 backdrop-blur-sm">
                <Target className="w-4 h-4" />
                <span className="font-bold text-sm">{child.totalSessions} sessions</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 rounded-xl px-4 py-2 backdrop-blur-sm">
                <Zap className="w-4 h-4 text-yellow-300" />
                <span className="font-bold text-sm">{child.xp} XP total</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 rounded-xl px-4 py-2 backdrop-blur-sm">
                <BookOpen className="w-4 h-4" />
                <span className="font-bold text-sm">{Math.floor(child.totalTimeMinutes / 60)}h appris</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Today's Recommended Lesson ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
              <span className="text-2xl">⭐</span> Leçon du jour
            </h2>
          </div>
          <div onClick={() => startLesson(lessons[0])}
            className="cursor-pointer bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-6 text-white hover:shadow-2xl transition-all hover:scale-[1.01] relative overflow-hidden group">
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all rounded-3xl" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex-1">
                <SubjectBadge subject={lessons[0].subject} size="sm" />
                <h3 className="text-2xl font-black mt-3 mb-2">{lessons[0].title}</h3>
                <p className="text-white/80 mb-4 max-w-lg">{lessons[0].description}</p>
                <div className="flex flex-wrap gap-3">
                  <span className="bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5 font-bold text-sm flex items-center gap-1.5">
                    ⏱ {lessons[0].duration} min
                  </span>
                  <span className="bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5 font-bold text-sm flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-yellow-300" /> +{lessons[0].xpReward} XP
                  </span>
                </div>
              </div>
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center ml-4 group-hover:scale-110 transition-all flex-shrink-0">
                <Play className="w-10 h-10 text-white fill-white" />
              </div>
            </div>
          </div>
        </div>

        {/* ── Lesson Grid ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
              <span>📚</span> Toutes les leçons
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lessons.slice(1).map((lesson) => (
              <div key={lesson.id} onClick={() => startLesson(lesson)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 cursor-pointer hover:shadow-xl transition-all hover:-translate-y-1 group">
                <div className={`h-28 bg-gradient-to-br ${SUBJECT_GRADIENT[lesson.subject] || "from-gray-400 to-gray-500"} flex items-center justify-center relative`}>
                  <div className="text-5xl opacity-90">
                    {{ mathematiques: "🔢", francais: "📝", sciences: "🔬", anglais: "🇬🇧", histoire_geo: "🌍", eveil: "🌱", logique: "🧩", arts: "🎨" }[lesson.subject] || "📖"}
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${DIFFICULTY_COLOR[lesson.difficulty]}`}>
                      {DIFFICULTY_LABEL[lesson.difficulty]}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all" />
                </div>
                <div className="p-4">
                  <SubjectBadge subject={lesson.subject} size="sm" />
                  <h3 className="font-black text-gray-900 mt-2 mb-1 leading-tight">{lesson.title}</h3>
                  <p className="text-sm text-gray-500 mb-3 line-clamp-2">{lesson.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-semibold">⏱ {lesson.duration} min</span>
                    <span className="text-xs font-bold text-purple-600 flex items-center gap-1">
                      <Zap className="w-3 h-3" /> +{lesson.xpReward} XP
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Badges Section ── */}
        <div>
          <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2 mb-4">
            <Award className="w-6 h-6 text-yellow-500" /> Mes badges
          </h2>
          <div className="flex flex-wrap gap-3">
            {child.badges.map((badge) => (
              <div key={badge.id} className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <div className="text-3xl">{badge.icon}</div>
                <div>
                  <p className="font-black text-gray-900 text-sm">{badge.name}</p>
                  <p className="text-xs text-gray-500">{badge.description}</p>
                </div>
              </div>
            ))}
            <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3 border-2 border-dashed border-gray-200 opacity-60">
              <div className="text-3xl">🔒</div>
              <div>
                <p className="font-black text-gray-500 text-sm">Badge mystère</p>
                <p className="text-xs text-gray-400">Continue à apprendre !</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

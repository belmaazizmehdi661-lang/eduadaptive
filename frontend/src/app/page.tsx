"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { Sparkles, BookOpen, Trophy, Users, Star, Zap } from "lucide-react";

export default function LandingPage() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (user?.role === "parent") router.push("/parent/dashboard");
    else if (user?.role === "child") router.push("/child/dashboard");
  }, [user, router]);

  return (
    <div className="min-h-screen overflow-hidden">
      {/* ── Hero Section ── */}
      <header className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full opacity-20 animate-float"
              style={{
                width: `${Math.random() * 60 + 20}px`,
                height: `${Math.random() * 60 + 20}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: ["#ffd700", "#ff69b4", "#87ceeb", "#90ee90"][i % 4],
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${Math.random() * 3 + 2}s`,
              }}
            />
          ))}
        </div>

        <nav className="relative z-10 max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-2xl font-black tracking-tight">EduAdaptive</span>
          </div>
          <div className="flex gap-3">
            <Link href="/auth/login" className="px-5 py-2.5 bg-white/20 hover:bg-white/30 rounded-xl font-bold transition-all text-sm backdrop-blur-sm">
              Se connecter
            </Link>
            <Link href="/auth/register" className="px-5 py-2.5 bg-white hover:bg-yellow-50 text-purple-700 rounded-xl font-black transition-all text-sm shadow-lg">
              Commencer gratuitement ✨
            </Link>
          </div>
        </nav>

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-bold mb-8">
            <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
            Application éducative IA n°1 pour les enfants
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            Apprendre devient<br />
            <span className="text-yellow-300">une aventure</span> 🚀
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-10 leading-relaxed">
            Un professeur particulier IA qui s'adapte au rythme, à l'âge et au niveau
            de chaque enfant — de la maternelle à la terminale.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register" className="px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-gray-900 rounded-2xl font-black text-lg shadow-xl transition-all hover:scale-105">
              🎮 Commencer l'aventure
            </Link>
            <Link href="/auth/login" className="px-8 py-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-2xl font-bold text-lg transition-all">
              J'ai déjà un compte →
            </Link>
          </div>
        </div>
      </header>

      {/* ── Features Grid ── */}
      <section className="max-w-7xl mx-auto px-6 -mt-16 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: "🧠",
              color: "from-blue-500 to-cyan-500",
              title: "IA Adaptative",
              desc: "Le contenu s'ajuste en temps réel selon les performances, l'âge et le rythme de chaque enfant.",
            },
            {
              icon: "🌳",
              color: "from-green-500 to-teal-500",
              title: "Arbre de Compétences",
              desc: "Visualisez la progression avec un arbre dynamique qui révèle les forces et axes d'amélioration.",
            },
            {
              icon: "🏆",
              color: "from-yellow-500 to-orange-500",
              title: "Système de Récompenses",
              desc: "Badges, trophées et niveaux pour maintenir la motivation et célébrer chaque victoire.",
            },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all hover:-translate-y-1">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-3xl mb-5 shadow-lg`}>
                {f.icon}
              </div>
              <h3 className="text-xl font-black mb-3 text-gray-900">{f.title}</h3>
              <p className="text-gray-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4 text-gray-900">Comment ça fonctionne ?</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              Trois étapes simples pour démarrer l'aventure éducative
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-purple-300 to-pink-300" />
            {[
              { step: "1", emoji: "👨‍👩‍👧", title: "Créez les profils", desc: "Le parent crée son compte et ajoute ses enfants avec leur âge et niveau scolaire." },
              { step: "2", emoji: "🤖", title: "L'IA personnalise", desc: "Notre algorithme adaptatif choisit les leçons, activités et difficultés idéales." },
              { step: "3", emoji: "📈", title: "Suivez la progression", desc: "Consultez l'arbre de compétences et les recommandations personnalisées en temps réel." },
            ].map((s) => (
              <div key={s.step} className="text-center relative">
                <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-xl border-4 border-white z-10 relative">
                  {s.emoji}
                </div>
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center font-black text-sm border-2 border-white shadow">
                  {s.step}
                </div>
                <h3 className="text-xl font-black mb-3 text-gray-900">{s.title}</h3>
                <p className="text-gray-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats Banner ── */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 py-16 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "500+", label: "Leçons interactives", icon: <BookOpen className="w-8 h-8" /> },
              { value: "12", label: "Niveaux scolaires", icon: <Zap className="w-8 h-8" /> },
              { value: "8", label: "Matières couvertes", icon: <Star className="w-8 h-8" /> },
              { value: "100+", label: "Badges à débloquer", icon: <Trophy className="w-8 h-8" /> },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-center mb-3 opacity-80">{s.icon}</div>
                <div className="text-4xl font-black mb-2">{s.value}</div>
                <div className="text-white/80 font-semibold">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 text-center">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-6xl mb-6">🎓</div>
          <h2 className="text-4xl font-black mb-6 text-gray-900">
            Prêt à commencer l'aventure ?
          </h2>
          <p className="text-xl text-gray-500 mb-10">
            Rejoignez des milliers de familles qui font confiance à EduAdaptive pour l'épanouissement de leurs enfants.
          </p>
          <Link href="/auth/register" className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-black text-xl shadow-2xl hover:scale-105 transition-all">
            <Users className="w-6 h-6" />
            Créer mon compte famille gratuit
          </Link>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-10 text-center">
        <p className="font-semibold">© 2025 EduAdaptive — Apprendre avec plaisir 🌟</p>
      </footer>
    </div>
  );
}

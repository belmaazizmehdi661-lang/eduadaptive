"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Zap, Clock, CheckCircle, XCircle, Lightbulb, Star, ChevronRight } from "lucide-react";
import { useChildStore } from "@/store/childStore";
import { SubjectBadge } from "@/components/shared/SubjectBadge";
import { RewardModal } from "@/components/shared/RewardModal";
import type { Reward, QuizQuestion } from "@/types";

// ── Demo quiz questions for adaptive engine demo ──────────────────────────────
const DEMO_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    text: "Quelle fraction représente la moitié d'une pizza ?",
    options: ["1/4", "1/2", "2/3", "3/4"],
    correctIndex: 1,
    explanation: "La moitié signifie diviser en 2 parties égales. Donc 1/2 représente une moitié.",
    hint: "Si tu coupes une pizza en 2 parts égales, chaque part est…",
    image: "",
  },
  {
    id: "q2",
    text: "Dans la fraction 3/4, quel est le numérateur ?",
    options: ["4", "7", "3", "1"],
    correctIndex: 2,
    explanation: "Le numérateur est le chiffre EN HAUT de la fraction. Ici c'est 3.",
    hint: "Le numérateur est le nombre au-dessus de la barre.",
  },
  {
    id: "q3",
    text: "Laquelle de ces fractions est la plus grande ?",
    options: ["1/4", "1/2", "1/8", "1/3"],
    correctIndex: 1,
    explanation: "Plus le dénominateur est petit, plus chaque part est grande. 1/2 est la plus grande ici.",
    hint: "Imagine couper un gâteau en 2, 3, 4 ou 8 parts...",
  },
  {
    id: "q4",
    text: "Quel dessin représente 2/3 d'une figure ?",
    options: ["2 parties sur 3 coloriées", "3 parties sur 2 coloriées", "2 parties sur 2 coloriées", "1 partie sur 3 coloriée"],
    correctIndex: 0,
    explanation: "2/3 signifie 2 parties coloriées sur 3 parties au total.",
    hint: "Le dénominateur dit combien de parties au total.",
  },
  {
    id: "q5",
    text: "Jules mange 3/8 d'une tarte et Sophie en mange 2/8. Combien ont-ils mangé ensemble ?",
    options: ["5/8", "5/16", "6/8", "1/8"],
    correctIndex: 0,
    explanation: "Quand les dénominateurs sont identiques, on additionne les numérateurs: 3+2 = 5. Donc 5/8.",
    hint: "Même dénominateur → on additionne seulement les numérateurs.",
  },
];

type Phase = "video" | "quiz" | "result";

export default function LessonPage() {
  const router = useRouter();
  const params = useParams();
  const { todayLesson, addXp } = useChildStore();
  const [phase, setPhase] = useState<Phase>("video");
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [reward, setReward] = useState<Reward | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  // Adaptive difficulty: if user scores poorly, questions get easier hints
  const performanceRate = answers.length > 0 ? answers.filter(Boolean).length / answers.length : 1;

  const currentQuestion = DEMO_QUESTIONS[currentQ];

  // Timer for each question
  useEffect(() => {
    if (phase !== "quiz" || showExplanation) return;
    if (timeLeft <= 0) {
      handleAnswer(-1); // time out = wrong
      return;
    }
    const t = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, phase, showExplanation]);

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const isCorrect = idx === currentQuestion.correctIndex;
    setAnswers((prev) => [...prev, isCorrect]);
    if (isCorrect) setScore((s) => s + 1);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentQ + 1 >= DEMO_QUESTIONS.length) {
      finishQuiz();
    } else {
      setCurrentQ((q) => q + 1);
      setSelected(null);
      setShowExplanation(false);
      setShowHint(false);
      setTimeLeft(30);
    }
  };

  const finishQuiz = () => {
    const pct = (score / DEMO_QUESTIONS.length) * 100;
    const xpEarned = Math.round((pct / 100) * (todayLesson?.xpReward ?? 50));
    addXp("child-1", xpEarned);
    // Trigger reward
    setReward({ type: "xp", data: { xp: xpEarned } });
    setPhase("result");
  };

  const progressPct = ((currentQ + (selected !== null ? 1 : 0)) / DEMO_QUESTIONS.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <RewardModal reward={reward} onClose={() => setReward(null)} />

      {/* ── Sticky Navbar ── */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-5 py-3 flex items-center gap-4">
          <button onClick={() => router.back()} className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-all">
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="font-black text-gray-900 text-sm sm:text-base line-clamp-1">
              {todayLesson?.title ?? "Leçon interactive"}
            </h1>
            {phase === "quiz" && (
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                    style={{ width: `${progressPct}%` }} />
                </div>
                <span className="text-xs font-bold text-gray-500 shrink-0">
                  {currentQ + 1}/{DEMO_QUESTIONS.length}
                </span>
              </div>
            )}
          </div>
          {todayLesson && <SubjectBadge subject={todayLesson.subject} size="sm" />}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-8 page-enter">

        {/* ══════════ VIDEO PHASE ══════════ */}
        {phase === "video" && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 rounded-full px-4 py-2 text-sm font-bold mb-4">
                🎬 Regarde la vidéo-leçon
              </div>
              <h2 className="text-3xl font-black text-gray-900 mb-2">
                {todayLesson?.title ?? "Les Fractions — c'est quoi ?"}
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto">
                {todayLesson?.description ?? "Découvre les fractions à travers des exemples amusants !"}
              </p>
            </div>

            {/* Video player */}
            <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-2xl aspect-video relative">
              <iframe
                src="https://www.youtube.com/embed/Ygdm5DSZV80?rel=0&modestbranding=1"
                title="Leçon vidéo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
                onLoad={() => setVideoReady(true)}
              />
            </div>

            {/* Lesson objectives */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-black text-gray-900 mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" /> Objectifs de la leçon
              </h3>
              <ul className="space-y-2">
                {(todayLesson?.objectives ?? ["Comprendre ce qu'est une fraction", "Identifier numérateur et dénominateur", "Comparer des fractions simples"]).map((o, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-gray-700">
                    <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                    <span className="font-medium">{o}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button onClick={() => { setPhase("quiz"); setTimeLeft(30); }}
              className="w-full py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-black text-xl shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3">
              <Zap className="w-6 h-6 text-yellow-300" />
              Je suis prêt(e) ! Commencer le quiz →
            </button>
          </div>
        )}

        {/* ══════════ QUIZ PHASE ══════════ */}
        {phase === "quiz" && (
          <div className="space-y-6">
            {/* Timer + score bar */}
            <div className="flex items-center justify-between bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2">
                <Clock className={`w-5 h-5 ${timeLeft <= 10 ? "text-red-500" : "text-gray-400"}`} />
                <span className={`font-black text-2xl ${timeLeft <= 10 ? "text-red-500" : "text-gray-700"}`}>{timeLeft}s</span>
              </div>
              <div className="flex items-center gap-1.5">
                {DEMO_QUESTIONS.map((_, i) => (
                  <div key={i} className={`w-3 h-3 rounded-full transition-all ${
                    i < answers.length ? (answers[i] ? "bg-emerald-500" : "bg-red-400") : i === currentQ ? "bg-purple-500 scale-125" : "bg-gray-200"
                  }`} />
                ))}
              </div>
              <div className="flex items-center gap-1.5 bg-yellow-50 rounded-xl px-3 py-1.5">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="font-black text-yellow-700">{score}/{DEMO_QUESTIONS.length}</span>
              </div>
            </div>

            {/* Question card */}
            <div className="bg-white rounded-3xl p-7 shadow-lg border border-gray-100">
              <div className="text-sm font-bold text-purple-600 mb-3">Question {currentQ + 1}</div>
              <h2 className="text-2xl font-black text-gray-900 mb-6 leading-snug">
                {currentQuestion.text}
              </h2>

              {/* Adaptive hint (shown if performance is low or user asks) */}
              {(showHint || performanceRate < 0.5) && currentQuestion.hint && !showExplanation && (
                <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-3">
                  <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-amber-800 font-medium text-sm">{currentQuestion.hint}</p>
                </div>
              )}

              {/* Answer options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  let style = "border-gray-200 hover:border-purple-300 hover:bg-purple-50 text-gray-800";
                  if (selected !== null) {
                    if (idx === currentQuestion.correctIndex) style = "border-emerald-500 bg-emerald-50 text-emerald-800";
                    else if (idx === selected && selected !== currentQuestion.correctIndex) style = "border-red-400 bg-red-50 text-red-800";
                    else style = "border-gray-200 bg-gray-50 text-gray-400";
                  }

                  return (
                    <button key={idx} onClick={() => handleAnswer(idx)} disabled={selected !== null}
                      className={`w-full text-left p-4 rounded-2xl border-2 font-bold transition-all text-base flex items-center gap-3 ${style}`}>
                      <span className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center text-sm font-black flex-shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      {opt}
                      {selected !== null && idx === currentQuestion.correctIndex && (
                        <CheckCircle className="w-5 h-5 text-emerald-500 ml-auto shrink-0" />
                      )}
                      {selected === idx && selected !== currentQuestion.correctIndex && (
                        <XCircle className="w-5 h-5 text-red-400 ml-auto shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Hint button (if not already visible) */}
              {!showHint && !showExplanation && performanceRate >= 0.5 && currentQuestion.hint && (
                <button onClick={() => setShowHint(true)} className="mt-4 text-sm text-amber-600 font-bold flex items-center gap-1.5 hover:underline">
                  <Lightbulb className="w-4 h-4" /> Voir un indice
                </button>
              )}

              {/* Explanation after answer */}
              {showExplanation && (
                <div className={`mt-5 p-5 rounded-2xl border-2 ${
                  answers[answers.length - 1] ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {answers[answers.length - 1]
                      ? <><CheckCircle className="w-5 h-5 text-emerald-600" /><span className="font-black text-emerald-700">Bravo, c'est correct ! 🎉</span></>
                      : <><XCircle className="w-5 h-5 text-red-500" /><span className="font-black text-red-700">Pas tout à fait… 😊</span></>
                    }
                  </div>
                  <p className="text-gray-700 font-medium text-sm">{currentQuestion.explanation}</p>
                </div>
              )}
            </div>

            {showExplanation && (
              <button onClick={nextQuestion}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-black text-lg shadow-lg hover:scale-[1.01] transition-all flex items-center justify-center gap-2">
                {currentQ + 1 >= DEMO_QUESTIONS.length ? "Voir mon résultat 🏆" : "Question suivante"}
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* ══════════ RESULT PHASE ══════════ */}
        {phase === "result" && (
          <div className="text-center space-y-6 page-enter">
            <div className={`rounded-3xl p-10 text-white ${
              score / DEMO_QUESTIONS.length >= 0.8 ? "bg-gradient-to-br from-emerald-500 to-teal-600"
              : score / DEMO_QUESTIONS.length >= 0.5 ? "bg-gradient-to-br from-blue-500 to-indigo-600"
              : "bg-gradient-to-br from-orange-500 to-red-600"
            }`}>
              <div className="text-7xl mb-4">
                {score / DEMO_QUESTIONS.length >= 0.8 ? "🏆" : score / DEMO_QUESTIONS.length >= 0.5 ? "👍" : "💪"}
              </div>
              <h2 className="text-3xl font-black mb-3">
                {score / DEMO_QUESTIONS.length >= 0.8 ? "Excellent !" : score / DEMO_QUESTIONS.length >= 0.5 ? "Bon travail !" : "Continue, tu progresses !"}
              </h2>
              <div className="text-6xl font-black mb-2">
                {score}/{DEMO_QUESTIONS.length}
              </div>
              <p className="text-white/80 text-xl">
                {Math.round((score / DEMO_QUESTIONS.length) * 100)}% de bonnes réponses
              </p>
              <div className="flex justify-center gap-4 mt-6">
                <div className="bg-white/20 rounded-2xl px-6 py-4">
                  <div className="text-3xl font-black">{Math.round((score / DEMO_QUESTIONS.length) * (todayLesson?.xpReward ?? 50))}</div>
                  <div className="text-sm text-white/80">XP gagnés</div>
                </div>
              </div>
            </div>

            {/* Adaptive AI insight */}
            <div className="bg-white rounded-3xl p-7 shadow-lg border border-gray-100 text-left">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-xl">
                  🤖
                </div>
                <h3 className="font-black text-gray-900 text-lg">Conseil de ton assistant IA</h3>
              </div>
              <p className="text-gray-700 text-base leading-relaxed">
                {score / DEMO_QUESTIONS.length >= 0.8
                  ? "Félicitations ! Tu maîtrises très bien les fractions simples. Je te prépare des exercices sur les fractions équivalentes pour demain !"
                  : score / DEMO_QUESTIONS.length >= 0.5
                  ? "Bien joué ! Quelques questions étaient difficiles, mais tu progresses. Revoyons les fractions avec une leçon illustrée demain."
                  : "Pas de souci ! Les fractions, c'est parfois difficile au début. Je vais adapter les prochaines activités pour t'aider à progresser à ton rythme."}
              </p>
            </div>

            <div className="flex gap-4">
              <button onClick={() => { setPhase("quiz"); setCurrentQ(0); setSelected(null); setScore(0); setAnswers([]); setTimeLeft(30); setShowExplanation(false); }}
                className="flex-1 py-4 bg-white border-2 border-purple-200 text-purple-700 rounded-2xl font-black hover:bg-purple-50 transition-all">
                🔄 Recommencer
              </button>
              <button onClick={() => router.push("/child/dashboard")}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-black hover:opacity-90 transition-all">
                🏠 Tableau de bord
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

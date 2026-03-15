"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Check } from "lucide-react";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<"parent" | "child">("parent");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { setError("Le mot de passe doit contenir au moins 8 caractères."); return; }
    setLoading(true);
    try {
      const res = await authApi.register({ email, password, name, role });
      const { user, token } = res.data;
      setUser(user, token);
      router.push(role === "parent" ? "/parent/dashboard" : "/child/dashboard");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || "Inscription échouée. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center shadow-xl mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-gray-900">Rejoindre EduAdaptive 🎉</h1>
          <p className="text-gray-500 mt-1">Créez votre compte gratuitement</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all
                  ${step >= s ? "bg-purple-600 border-purple-600 text-white" : "border-gray-300 text-gray-400"}`}>
                  {step > s ? <Check className="w-4 h-4" /> : s}
                </div>
                {s < 2 && <div className={`flex-1 h-1 rounded-full transition-all ${step > s ? "bg-purple-600" : "bg-gray-200"}`} />}
              </div>
            ))}
          </div>

          {error && (
            <div className="mb-5 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
              ⚠️ {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-xl font-black mb-5 text-gray-900">Je suis un(e)…</h2>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { value: "parent", emoji: "👨‍👩‍👧", label: "Parent", desc: "Je gère les profils de mes enfants" },
                  { value: "child", emoji: "🧒", label: "Enfant", desc: "Je veux apprendre et m'amuser" },
                ].map((r) => (
                  <button key={r.value} onClick={() => setRole(r.value as "parent" | "child")}
                    className={`p-5 rounded-2xl border-2 text-center transition-all ${
                      role === r.value ? "border-purple-500 bg-purple-50 text-purple-700" : "border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}>
                    <div className="text-4xl mb-2">{r.emoji}</div>
                    <div className="font-black text-lg">{r.label}</div>
                    <div className="text-xs mt-1 text-gray-500">{r.desc}</div>
                  </button>
                ))}
              </div>
              <button onClick={() => setStep(2)}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-black text-lg shadow-lg hover:opacity-90 transition-all">
                Continuer →
              </button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleRegister}>
              <h2 className="text-xl font-black mb-5 text-gray-900">Vos informations</h2>

              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">Prénom / Pseudo</label>
                <input value={name} onChange={(e) => setName(e.target.value)} required
                  placeholder={role === "parent" ? "Marie Dupont" : "SuperChampion42"}
                  className="w-full px-4 py-3 border-2 border-gray-200 focus:border-purple-500 rounded-xl outline-none transition-all text-gray-900" />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">Adresse e-mail</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  placeholder="vous@exemple.com"
                  className="w-full px-4 py-3 border-2 border-gray-200 focus:border-purple-500 rounded-xl outline-none transition-all text-gray-900" />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">Mot de passe</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                  placeholder="8 caractères minimum"
                  className="w-full px-4 py-3 border-2 border-gray-200 focus:border-purple-500 rounded-xl outline-none transition-all text-gray-900" />
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-black text-lg shadow-lg hover:opacity-90 transition-all disabled:opacity-60">
                {loading ? "Création…" : "🚀 Créer mon compte"}
              </button>

              <button type="button" onClick={() => setStep(1)} className="w-full mt-3 py-2.5 text-gray-500 hover:text-gray-700 font-semibold text-sm">
                ← Retour
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-gray-500 mt-6">
          Déjà un compte ?{" "}
          <Link href="/auth/login" className="text-purple-600 font-bold hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}

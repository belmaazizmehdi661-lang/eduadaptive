"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Eye, EyeOff, LogIn } from "lucide-react";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      const { user, token } = res.data;
      setUser(user, token);
      router.push(user.role === "parent" ? "/parent/dashboard" : "/child/dashboard");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || "Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  // Demo quick-login
  const demoLogin = async (role: "parent" | "child") => {
    setEmail(role === "parent" ? "parent@demo.com" : "child@demo.com");
    setPassword("demo1234");
    setLoading(true);
    try {
      const res = await authApi.login(
        role === "parent" ? "parent@demo.com" : "child@demo.com",
        "demo1234"
      );
      const { user, token } = res.data;
      setUser(user, token);
      router.push(role === "parent" ? "/parent/dashboard" : "/child/dashboard");
    } catch {
      setError("Démo indisponible — le serveur backend est peut-être éteint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center shadow-xl mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-gray-900">Bon retour ! 👋</h1>
          <p className="text-gray-500 mt-1">Connectez-vous à EduAdaptive</p>
        </div>

        {/* Demo Buttons */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button onClick={() => demoLogin("parent")} className="py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2">
            👨‍👩‍👧 Demo Parent
          </button>
          <button onClick={() => demoLogin("child")} className="py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2">
            🧒 Demo Enfant
          </button>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-sm text-gray-400 font-medium">ou connectez-vous</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          {error && (
            <div className="mb-5 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
              ⚠️ {error}
            </div>
          )}

          <div className="mb-5">
            <label className="block text-sm font-bold text-gray-700 mb-2">Adresse e-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="vous@exemple.com"
              className="w-full px-4 py-3 border-2 border-gray-200 focus:border-purple-500 rounded-xl outline-none transition-all text-gray-900"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-2">Mot de passe</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 border-2 border-gray-200 focus:border-purple-500 rounded-xl outline-none transition-all text-gray-900 pr-12"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-black text-lg shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? "Connexion…" : (<><LogIn className="w-5 h-5" /> Se connecter</>)}
          </button>
        </form>

        <p className="text-center text-gray-500 mt-6">
          Pas encore de compte ?{" "}
          <Link href="/auth/register" className="text-purple-600 font-bold hover:underline">
            S'inscrire gratuitement
          </Link>
        </p>
      </div>
    </div>
  );
}

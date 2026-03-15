"use client";
import { useEffect, useState } from "react";
import type { Reward } from "@/types";
import { X, Trophy, Zap, Star } from "lucide-react";

interface Props {
  reward: Reward | null;
  onClose: () => void;
}

export function RewardModal({ reward, onClose }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (reward) {
      setShow(true);
      const t = setTimeout(onClose, 4000);
      return () => clearTimeout(t);
    }
  }, [reward, onClose]);

  if (!reward || !show) return null;

  const content = (() => {
    switch (reward.type) {
      case "badge": {
        const badge = reward.data as { icon: string; name: string; description: string };
        return {
          emoji: badge.icon,
          title: "Nouveau badge débloqué ! 🏆",
          subtitle: badge.name,
          desc: badge.description,
          bg: "from-yellow-400 to-orange-500",
        };
      }
      case "xp": {
        const { xp } = reward.data as { xp: number };
        return {
          emoji: "⚡",
          title: "XP gagnés !",
          subtitle: `+${xp} points d'expérience`,
          desc: "Continue comme ça, tu es incroyable !",
          bg: "from-blue-400 to-purple-500",
        };
      }
      case "level_up": {
        const { newLevel } = reward.data as { newLevel: number };
        return {
          emoji: "🎊",
          title: "Niveau supérieur !",
          subtitle: `Tu es maintenant niveau ${newLevel} !`,
          desc: "De nouvelles aventures t'attendent !",
          bg: "from-pink-400 to-purple-500",
        };
      }
      default:
        return { emoji: "🌟", title: "Récompense !", subtitle: "", desc: "", bg: "from-purple-400 to-indigo-500" };
    }
  })();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Card */}
      <div className={`relative z-10 bounce-in bg-gradient-to-br ${content.bg} rounded-3xl p-8 text-white text-center shadow-2xl max-w-sm w-full`}>
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all">
          <X className="w-4 h-4" />
        </button>

        {/* Stars burst */}
        <div className="flex justify-center gap-2 mb-4">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-5 h-5 fill-yellow-300 text-yellow-300 star-glow" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>

        <div className="text-7xl mb-4 animate-bounce-slow">{content.emoji}</div>
        <h3 className="text-2xl font-black mb-2">{content.title}</h3>
        <div className="text-xl font-bold mb-2 text-white/90">{content.subtitle}</div>
        <p className="text-white/80 text-sm">{content.desc}</p>

        <div className="mt-6 flex justify-center gap-3">
          <div className="flex items-center gap-1.5 bg-white/20 rounded-xl px-4 py-2">
            <Trophy className="w-4 h-4" />
            <span className="font-bold text-sm">Bravo !</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/20 rounded-xl px-4 py-2">
            <Zap className="w-4 h-4" />
            <span className="font-bold text-sm">Continue !</span>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";
import { Zap } from "lucide-react";

interface Props {
  xp: number;
  level: number;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

const XP_PER_LEVEL = 200;

export function XpBar({ xp, level, showLabel = true, size = "md" }: Props) {
  const currentLevelXp = (level - 1) * XP_PER_LEVEL;
  const nextLevelXp = level * XP_PER_LEVEL;
  const progress = ((xp - currentLevelXp) / XP_PER_LEVEL) * 100;

  const heights = { sm: "h-2", md: "h-3", lg: "h-4" };
  const textSizes = { sm: "text-xs", md: "text-sm", lg: "text-base" };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center shadow-sm">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className={`font-black text-gray-700 ${textSizes[size]}`}>Niveau {level}</span>
          </div>
          <span className={`font-bold text-gray-400 ${textSizes[size]}`}>
            {xp - currentLevelXp} / {XP_PER_LEVEL} XP
          </span>
        </div>
      )}
      <div className={`w-full ${heights[size]} bg-gray-200 rounded-full overflow-hidden`}>
        <div
          className="xp-bar-fill h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
}

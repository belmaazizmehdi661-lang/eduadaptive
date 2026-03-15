"use client";
import { useState } from "react";
import type { SkillNode, Subject } from "@/types";
import { Lock, Star, TrendingUp } from "lucide-react";
import { SUBJECT_CONFIG } from "./SubjectBadge";

interface Props {
  skills: SkillNode[];
  onSelectSkill?: (skill: SkillNode) => void;
  readOnly?: boolean;
}

const SUBJECT_FILTERS: Subject[] = [
  "mathematiques", "francais", "sciences", "histoire_geo",
  "anglais", "eveil", "logique", "arts",
];

export function SkillTree({ skills, onSelectSkill, readOnly = false }: Props) {
  const [selectedSubject, setSelectedSubject] = useState<Subject | "all">("all");
  const [hoveredSkill, setHoveredSkill] = useState<SkillNode | null>(null);

  const filtered = selectedSubject === "all" ? skills : skills.filter((s) => s.subject === selectedSubject);

  const getMasteryColor = (level: number) => {
    if (level >= 80) return "from-emerald-400 to-green-500";
    if (level >= 60) return "from-yellow-400 to-amber-500";
    if (level >= 40) return "from-blue-400 to-cyan-500";
    if (level > 0)   return "from-purple-400 to-indigo-500";
    return "from-gray-300 to-gray-400";
  };

  const getMasteryLabel = (level: number) => {
    if (level >= 80) return "Maîtrisé";
    if (level >= 60) return "Avancé";
    if (level >= 40) return "En cours";
    if (level > 0)   return "Débuté";
    return "Non commencé";
  };

  return (
    <div className="space-y-6">
      {/* Subject Filter */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setSelectedSubject("all")}
          className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
            selectedSubject === "all" ? "bg-gray-900 text-white shadow" : "bg-gray-100 hover:bg-gray-200 text-gray-600"
          }`}>
          Toutes les matières
        </button>
        {SUBJECT_FILTERS.map((s) => {
          const cfg = SUBJECT_CONFIG[s];
          return (
            <button key={s} onClick={() => setSelectedSubject(s)}
              className={`px-3 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-1.5 ${
                selectedSubject === s ? `${cfg.bg} ${cfg.text} shadow` : "bg-gray-100 hover:bg-gray-200 text-gray-600"
              }`}>
              {cfg.emoji} {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Tree Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((skill) => (
          <div key={skill.id}
            onMouseEnter={() => setHoveredSkill(skill)}
            onMouseLeave={() => setHoveredSkill(null)}
            onClick={() => !readOnly && skill.unlocked && onSelectSkill?.(skill)}
            className={`relative bg-white rounded-2xl p-5 border-2 transition-all cursor-default shadow-sm
              ${skill.unlocked && !readOnly ? "cursor-pointer hover:shadow-lg hover:-translate-y-0.5" : ""}
              ${!skill.unlocked ? "skill-node-locked border-gray-100" : "border-gray-200 hover:border-purple-200"}
              ${skill.masteryLevel >= 80 ? "skill-node-mastered border-emerald-200" : ""}
            `}>

            {/* Lock overlay */}
            {!skill.unlocked && (
              <div className="absolute top-3 right-3">
                <Lock className="w-4 h-4 text-gray-400" />
              </div>
            )}

            {/* Stars for mastery */}
            {skill.masteryLevel >= 80 && (
              <div className="absolute top-2 right-2">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400 star-glow" />
              </div>
            )}

            {/* Icon & title */}
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getMasteryColor(skill.masteryLevel)} flex items-center justify-center text-2xl mb-3 shadow-md`}>
              {skill.icon}
            </div>
            <h4 className="font-black text-gray-900 text-sm mb-1 leading-tight">{skill.name}</h4>
            <p className="text-xs text-gray-500 mb-3 line-clamp-2">{skill.description}</p>

            {/* Progress bar */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-xs font-bold text-gray-500">{getMasteryLabel(skill.masteryLevel)}</span>
                <span className="text-xs font-black text-gray-700">{skill.masteryLevel}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full bg-gradient-to-r ${getMasteryColor(skill.masteryLevel)} transition-all duration-700`}
                  style={{ width: `${skill.masteryLevel}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Skill Detail Tooltip */}
      {hoveredSkill && hoveredSkill.unlocked && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white rounded-2xl p-5 shadow-2xl max-w-sm w-full mx-4 bounce-in">
          <div className="flex items-center gap-3 mb-3">
            <div className="text-3xl">{hoveredSkill.icon}</div>
            <div>
              <h4 className="font-black text-lg">{hoveredSkill.name}</h4>
              <p className="text-gray-300 text-sm">{hoveredSkill.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-400 font-bold">Maîtrise : {hoveredSkill.masteryLevel}%</span>
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">🔍</div>
          <p className="font-semibold">Aucune compétence dans cette matière pour l'instant.</p>
        </div>
      )}
    </div>
  );
}

import type { Subject } from "@/types";

const SUBJECT_CONFIG: Record<Subject, { label: string; emoji: string; bg: string; text: string }> = {
  mathematiques: { label: "Maths", emoji: "🔢", bg: "bg-purple-100", text: "text-purple-700" },
  francais:      { label: "Français", emoji: "📝", bg: "bg-pink-100",   text: "text-pink-700" },
  sciences:      { label: "Sciences", emoji: "🔬", bg: "bg-cyan-100",   text: "text-cyan-700" },
  histoire_geo:  { label: "Histoire-Géo", emoji: "🌍", bg: "bg-green-100", text: "text-green-700" },
  anglais:       { label: "Anglais", emoji: "🇬🇧", bg: "bg-blue-100",  text: "text-blue-700" },
  eveil:         { label: "Éveil", emoji: "🌱", bg: "bg-lime-100",     text: "text-lime-700" },
  logique:       { label: "Logique", emoji: "🧩", bg: "bg-orange-100", text: "text-orange-700" },
  arts:          { label: "Arts", emoji: "🎨", bg: "bg-amber-100",     text: "text-amber-700" },
};

interface Props {
  subject: Subject;
  size?: "sm" | "md" | "lg";
}

export function SubjectBadge({ subject, size = "md" }: Props) {
  const cfg = SUBJECT_CONFIG[subject];
  const pad = size === "sm" ? "px-2 py-0.5 text-xs" : size === "lg" ? "px-4 py-2 text-base" : "px-3 py-1 text-sm";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-bold ${cfg.bg} ${cfg.text} ${pad}`}>
      <span>{cfg.emoji}</span>
      {cfg.label}
    </span>
  );
}

export { SUBJECT_CONFIG };

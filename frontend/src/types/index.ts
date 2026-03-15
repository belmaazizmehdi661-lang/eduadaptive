// ─── User & Auth ────────────────────────────────────────────────────────────

export type UserRole = "parent" | "child";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface Parent extends User {
  role: "parent";
  children: ChildProfile[];
}

// ─── Child Profile ───────────────────────────────────────────────────────────

export type AgeGroup = "maternelle" | "primaire" | "college" | "lycee";
export type GradeLevel =
  | "PS" | "MS" | "GS"               // Maternelle (3-6)
  | "CP" | "CE1" | "CE2" | "CM1" | "CM2"  // Primaire (6-11)
  | "6eme" | "5eme" | "4eme" | "3eme"  // Collège (11-15)
  | "2nde" | "1ere" | "Terminale";   // Lycée (15-18)

export interface ChildProfile {
  id: string;
  parentId: string;
  name: string;
  avatar: string;
  age: number;
  gradeLevel: GradeLevel;
  ageGroup: AgeGroup;
  xp: number;
  level: number;
  streakDays: number;
  lastActive: string;
  totalSessions: number;
  totalTimeMinutes: number;
  badges: Badge[];
  skills: SkillNode[];
}

// ─── Learning Content ────────────────────────────────────────────────────────

export type Subject =
  | "mathematiques"
  | "francais"
  | "sciences"
  | "histoire_geo"
  | "anglais"
  | "eveil"
  | "logique"
  | "arts";

export type ActivityType = "video" | "quiz" | "exercise" | "story" | "game" | "project";
export type DifficultyLevel = "tres_facile" | "facile" | "moyen" | "difficile" | "tres_difficile";

export interface Lesson {
  id: string;
  title: string;
  subject: Subject;
  gradeLevel: GradeLevel[];
  ageGroup: AgeGroup;
  duration: number; // minutes
  videoUrl?: string;
  thumbnail: string;
  description: string;
  objectives: string[];
  difficulty: DifficultyLevel;
  xpReward: number;
  activities: Activity[];
}

export interface Activity {
  id: string;
  lessonId: string;
  type: ActivityType;
  title: string;
  description: string;
  content: QuizContent | ExerciseContent | GameContent | StoryContent;
  difficulty: DifficultyLevel;
  xpReward: number;
  timeLimit?: number; // seconds
}

export interface QuizContent {
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  text: string;
  image?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint?: string;
}

export interface ExerciseContent {
  instructions: string;
  problems: ExerciseProblem[];
}

export interface ExerciseProblem {
  id: string;
  text: string;
  answer: string | number;
  tolerance?: number;
  hint?: string;
}

export interface GameContent {
  gameType: "memory" | "matching" | "puzzle" | "typing" | "counting";
  config: Record<string, unknown>;
}

export interface StoryContent {
  pages: StoryPage[];
  questions?: QuizQuestion[];
}

export interface StoryPage {
  text: string;
  image: string;
  audio?: string;
}

// ─── Progress & Sessions ─────────────────────────────────────────────────────

export interface Session {
  id: string;
  childId: string;
  lessonId: string;
  startedAt: string;
  completedAt?: string;
  durationMinutes: number;
  activitiesCompleted: number;
  activitiesTotal: number;
  score: number; // 0–100
  xpEarned: number;
  attentionSpan: number; // 0–100 derived metric
  adaptiveLevel: DifficultyLevel;
}

export interface SkillNode {
  id: string;
  subject: Subject;
  name: string;
  description: string;
  masteryLevel: number; // 0–100
  unlocked: boolean;
  prerequisites: string[]; // skill ids
  children: string[]; // child skill ids
  color: string;
  icon: string;
}

// ─── Rewards ──────────────────────────────────────────────────────────────────

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earnedAt?: string;
  category: "progress" | "streak" | "mastery" | "special" | "social";
}

export interface Reward {
  type: "badge" | "xp" | "level_up" | "trophy";
  data: Badge | { xp: number } | { newLevel: number };
}

// ─── AI / Adaptation ─────────────────────────────────────────────────────────

export interface AdaptiveRecommendation {
  nextLesson: Lesson;
  difficulty: DifficultyLevel;
  reason: string;
  parentTip: string;
  alternativeActivities: Activity[];
}

export interface LearningStyle {
  visual: number;       // 0–100
  auditory: number;
  kinesthetic: number;
  reading: number;
}

export interface ChildInsight {
  strongSubjects: Subject[];
  weakSubjects: Subject[];
  recommendedFocus: Subject;
  learningStyle: LearningStyle;
  attentionProfile: "short" | "medium" | "long";
  parentRecommendations: string[];
  weeklyGoal: string;
}

// ─── API Response wrappers ────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

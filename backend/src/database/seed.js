/**
 * Seed the database with demo data
 * Run: node src/database/seed.js
 */
const db = require("./db");
const bcrypt = require("bcryptjs");
const { v4: uuid } = require("uuid");

console.log("🌱 Seeding database...");

// ── Clear existing data ───────────────────────────────────────────────────────
db.exec(`
  DELETE FROM adaptive_events;
  DELETE FROM child_badges;
  DELETE FROM child_skills;
  DELETE FROM sessions;
  DELETE FROM activities;
  DELETE FROM lessons;
  DELETE FROM children;
  DELETE FROM users;
  DELETE FROM badges;
  DELETE FROM skills;
`);

// ── Users ─────────────────────────────────────────────────────────────────────
const parentId = "parent-demo-1";
const childId1 = "child-demo-1";
const childId2 = "child-demo-2";

const insertUser = db.prepare(`
  INSERT INTO users (id, email, password, name, role)
  VALUES (@id, @email, @password, @name, @role)
`);

const parentPwd = bcrypt.hashSync("demo1234", 10);
insertUser.run({ id: parentId, email: "parent@demo.com", password: parentPwd, name: "Marie Dupont", role: "parent" });

const childPwd = bcrypt.hashSync("demo1234", 10);
insertUser.run({ id: "child-user-1", email: "child@demo.com", password: childPwd, name: "Lucas", role: "child" });

// ── Children ──────────────────────────────────────────────────────────────────
const insertChild = db.prepare(`
  INSERT INTO children (id, parent_id, name, avatar, age, grade_level, age_group, xp, level, streak_days, total_sessions, total_time_minutes)
  VALUES (@id, @parentId, @name, @avatar, @age, @gradeLevel, @ageGroup, @xp, @level, @streakDays, @totalSessions, @totalTimeMinutes)
`);

insertChild.run({ id: childId1, parentId, name: "Lucas", avatar: "🦁", age: 9, gradeLevel: "CE2", ageGroup: "primaire", xp: 420, level: 3, streakDays: 7, totalSessions: 24, totalTimeMinutes: 380 });
insertChild.run({ id: childId2, parentId, name: "Chloé", avatar: "🦋", age: 13, gradeLevel: "5eme", ageGroup: "college", xp: 1240, level: 7, streakDays: 3, totalSessions: 56, totalTimeMinutes: 1120 });

// ── Lessons ───────────────────────────────────────────────────────────────────
const insertLesson = db.prepare(`
  INSERT INTO lessons (id, title, subject, grade_levels, age_group, duration, video_url, description, objectives, difficulty, xp_reward)
  VALUES (@id, @title, @subject, @gradeLevels, @ageGroup, @duration, @videoUrl, @description, @objectives, @difficulty, @xpReward)
`);

const lessons = [
  { id: "lesson-1", title: "Les fractions — c'est quoi ?", subject: "mathematiques", gradeLevels: JSON.stringify(["CE2","CM1"]), ageGroup: "primaire", duration: 15, videoUrl: "https://www.youtube.com/embed/Ygdm5DSZV80", description: "Découvre les fractions à travers des pizzas et des gâteaux !", objectives: JSON.stringify(["Comprendre qu'une fraction représente une partie d'un tout","Identifier numérateur et dénominateur","Comparer des fractions simples"]), difficulty: "facile", xpReward: 50 },
  { id: "lesson-2", title: "La phrase : sujet, verbe, complément", subject: "francais", gradeLevels: JSON.stringify(["CE2","CM1"]), ageGroup: "primaire", duration: 12, videoUrl: null, description: "Apprends à identifier les éléments d'une phrase !", objectives: JSON.stringify(["Identifier le sujet et le verbe","Reconnaître le complément d'objet"]), difficulty: "moyen", xpReward: 60 },
  { id: "lesson-3", title: "Les animaux et leur milieu de vie", subject: "sciences", gradeLevels: JSON.stringify(["CE2"]), ageGroup: "primaire", duration: 18, videoUrl: null, description: "Explore les différents habitats des animaux sauvages.", objectives: JSON.stringify(["Reconnaître les milieux de vie adaptés à chaque animal"]), difficulty: "facile", xpReward: 55 },
  { id: "lesson-4", title: "My Family — Ma famille en anglais", subject: "anglais", gradeLevels: JSON.stringify(["CE2","CM1","CM2"]), ageGroup: "primaire", duration: 10, videoUrl: null, description: "Apprends à présenter ta famille en anglais !", objectives: JSON.stringify(["Nommer les membres de la famille en anglais","Former des phrases simples"]), difficulty: "tres_facile", xpReward: 40 },
  { id: "lesson-5", title: "Les équations du premier degré", subject: "mathematiques", gradeLevels: JSON.stringify(["5eme","4eme"]), ageGroup: "college", duration: 25, videoUrl: null, description: "Résoudre une équation de type ax + b = c.", objectives: JSON.stringify(["Comprendre ce qu'est une inconnue","Résoudre une équation simple"]), difficulty: "moyen", xpReward: 80 },
  { id: "lesson-6", title: "La Révolution Française", subject: "histoire_geo", gradeLevels: JSON.stringify(["4eme","3eme"]), ageGroup: "college", duration: 20, videoUrl: null, description: "Comprendre les causes et conséquences de 1789.", objectives: JSON.stringify(["Situer 1789 dans le temps","Identifier les causes de la Révolution"]), difficulty: "moyen", xpReward: 70 },
];

for (const l of lessons) insertLesson.run(l);

// ── Quiz Activities ───────────────────────────────────────────────────────────
const insertActivity = db.prepare(`
  INSERT INTO activities (id, lesson_id, type, title, description, content, difficulty, xp_reward)
  VALUES (@id, @lessonId, @type, @title, @description, @content, @difficulty, @xpReward)
`);

const fractionQuiz = {
  questions: [
    { id: "q1", text: "Quelle fraction représente la moitié d'une pizza ?", options: ["1/4","1/2","2/3","3/4"], correctIndex: 1, explanation: "La moitié signifie diviser en 2 parties égales. 1/2.", hint: "Si tu coupes en 2 parts égales, chaque part est…" },
    { id: "q2", text: "Dans la fraction 3/4, quel est le numérateur ?", options: ["4","7","3","1"], correctIndex: 2, explanation: "Le numérateur est le chiffre EN HAUT de la fraction.", hint: "Regarde le chiffre au-dessus de la barre." },
    { id: "q3", text: "Laquelle de ces fractions est la plus grande ?", options: ["1/4","1/2","1/8","1/3"], correctIndex: 1, explanation: "Plus le dénominateur est petit, plus chaque part est grande.", hint: "Imagine couper un gâteau en 2, 3, 4 ou 8 parts..." },
    { id: "q4", text: "Jules mange 3/8 d'une tarte. Sophie en mange 2/8. Combien ont-ils mangé ?", options: ["5/8","5/16","6/8","1/8"], correctIndex: 0, explanation: "Même dénominateur → on additionne les numérateurs: 3+2=5/8.", hint: "Même dénominateur = on additionne seulement les numérateurs." },
  ],
};

insertActivity.run({ id: "act-1", lessonId: "lesson-1", type: "quiz", title: "Quiz sur les fractions", description: "Teste tes connaissances !", content: JSON.stringify(fractionQuiz), difficulty: "facile", xpReward: 30 });

// ── Skills ────────────────────────────────────────────────────────────────────
const insertSkill = db.prepare(`INSERT INTO skills (id, subject, name, description, icon, color, prerequisites) VALUES (@id, @subject, @name, @description, @icon, @color, @prerequisites)`);

const skills = [
  { id: "skill-1", subject: "mathematiques", name: "Opérations de base", description: "Addition, soustraction", icon: "➕", color: "#9b59b6", prerequisites: "[]" },
  { id: "skill-2", subject: "mathematiques", name: "Multiplication", description: "Tables et produits", icon: "✖️", color: "#8e44ad", prerequisites: '["skill-1"]' },
  { id: "skill-3", subject: "mathematiques", name: "Division", description: "Partage et quotients", icon: "➗", color: "#7d3c98", prerequisites: '["skill-2"]' },
  { id: "skill-4", subject: "mathematiques", name: "Fractions", description: "Fractions simples", icon: "½", color: "#6c3483", prerequisites: '["skill-3"]' },
  { id: "skill-5", subject: "francais", name: "Lecture", description: "Compréhension de textes", icon: "📖", color: "#e91e63", prerequisites: "[]" },
  { id: "skill-6", subject: "francais", name: "Grammaire", description: "Structure des phrases", icon: "📝", color: "#c2185b", prerequisites: '["skill-5"]' },
  { id: "skill-7", subject: "sciences", name: "Le vivant", description: "Êtres vivants et milieux", icon: "🌿", color: "#00bcd4", prerequisites: "[]" },
  { id: "skill-8", subject: "anglais", name: "Vocabulaire", description: "Mots essentiels", icon: "🇬🇧", color: "#ff9800", prerequisites: "[]" },
];
for (const s of skills) insertSkill.run(s);

// Child skills progress
const insertChildSkill = db.prepare(`INSERT OR REPLACE INTO child_skills (child_id, skill_id, mastery_level, unlocked) VALUES (?, ?, ?, ?)`);
insertChildSkill.run(childId1, "skill-1", 95, 1);
insertChildSkill.run(childId1, "skill-2", 80, 1);
insertChildSkill.run(childId1, "skill-3", 65, 1);
insertChildSkill.run(childId1, "skill-4", 45, 1);
insertChildSkill.run(childId1, "skill-5", 90, 1);
insertChildSkill.run(childId1, "skill-6", 70, 1);
insertChildSkill.run(childId1, "skill-7", 75, 1);
insertChildSkill.run(childId1, "skill-8", 85, 1);

// ── Badges ────────────────────────────────────────────────────────────────────
const insertBadge = db.prepare(`INSERT INTO badges (id, name, description, icon, color, category, condition) VALUES (@id, @name, @description, @icon, @color, @category, @condition)`);
const badges = [
  { id: "badge-1", name: "Premier pas", description: "Première leçon complétée", icon: "🌟", color: "#ffd700", category: "progress", condition: '{"sessions":1}' },
  { id: "badge-2", name: "Semaine parfaite", description: "7 jours consécutifs", icon: "🔥", color: "#ff4500", category: "streak", condition: '{"streak":7}' },
  { id: "badge-3", name: "Génie des maths", description: "Score parfait en maths", icon: "🧮", color: "#9b59b6", category: "mastery", condition: '{"subject":"mathematiques","score":100}' },
  { id: "badge-4", name: "Lecteur vorace", description: "10 leçons de français", icon: "📚", color: "#27ae60", category: "mastery", condition: '{"subject":"francais","lessons":10}' },
  { id: "badge-5", name: "Explorateur", description: "Essayer 5 matières différentes", icon: "🌍", color: "#3498db", category: "special", condition: '{"subjects":5}' },
];
for (const b of badges) insertBadge.run(b);

// Assign badges to child
const insertChildBadge = db.prepare(`INSERT OR IGNORE INTO child_badges (child_id, badge_id) VALUES (?, ?)`);
insertChildBadge.run(childId1, "badge-1");
insertChildBadge.run(childId1, "badge-2");
insertChildBadge.run(childId2, "badge-3");
insertChildBadge.run(childId2, "badge-4");
insertChildBadge.run(childId2, "badge-5");

// ── Sessions ──────────────────────────────────────────────────────────────────
const insertSession = db.prepare(`
  INSERT INTO sessions (id, child_id, lesson_id, started_at, completed_at, duration_minutes, activities_completed, activities_total, score, xp_earned, attention_span)
  VALUES (@id, @childId, @lessonId, @startedAt, @completedAt, @duration, @completed, @total, @score, @xp, @attention)
`);

const now = new Date();
for (let i = 0; i < 5; i++) {
  const d = new Date(now.getTime() - i * 86400000);
  insertSession.run({
    id: uuid(),
    childId: childId1,
    lessonId: lessons[i % lessons.length].id,
    startedAt: d.toISOString(),
    completedAt: new Date(d.getTime() + 15 * 60000).toISOString(),
    duration: 15,
    completed: 1,
    total: 1,
    score: 70 + Math.floor(Math.random() * 30),
    xp: 30 + Math.floor(Math.random() * 30),
    attention: 75 + Math.floor(Math.random() * 25),
  });
}

console.log("✅ Database seeded successfully!");
console.log("   parent@demo.com / demo1234");
console.log("   child@demo.com  / demo1234");
